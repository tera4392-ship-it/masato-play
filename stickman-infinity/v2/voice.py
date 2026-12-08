"""Character voices with Kokoro TTS (offline, Apache-2.0 model).

Model files are not in the repo: download kokoro-v1.0.onnx and voices-v1.0.bin
from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0) into
$KOKORO_DIR (default /home/user/tts). Lines are cached as WAV by hash.
"""
import hashlib
import os

import numpy as np

SR = 48000
KDIR = os.environ.get("KOKORO_DIR", "/home/user/tts")
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out", "voice_cache")

# who -> (voice, speed, pitch factor)
VOICES = {
    "N": ("am_puck", 1.05, 1.0),        # Sora narrating
    "SORA": ("am_puck", 1.05, 1.0),
    "KEN": ("am_echo", 1.12, 1.04),
    "MOM": ("af_sarah", 1.0, 1.0),
    "MIO": ("af_sky", 1.0, 1.16),       # child: pitched up
    "BULLY": ("am_fenrir", 1.1, 0.97),
    "TEACHER": ("bm_george", 1.05, 1.0),
    "ANCHOR": ("bf_emma", 1.1, 1.0),
    "VOICE": ("am_onyx", 1.12, 1.0),
}
_k = None


def _kokoro():
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(os.path.join(KDIR, "kokoro-v1.0.onnx"), os.path.join(KDIR, "voices-v1.0.bin"))
    return _k


def _resample(x, ratio):
    """ratio > 1 shortens (raises pitch when played at the same rate)."""
    n = int(len(x) / ratio)
    return np.interp(np.arange(n) * ratio, np.arange(len(x)), x)


def line(who, text):
    """Return mono float array at 48 kHz for this character's line (cached)."""
    voice, speed, pitch = VOICES[who]
    key = hashlib.sha1(f"{voice}|{speed}|{pitch}|{text}".encode()).hexdigest()[:16]
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, key + ".npy")
    if os.path.exists(path):
        return np.load(path)
    a, sr = _kokoro().create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
    a = np.asarray(a, dtype=np.float64)
    a = _resample(a, sr * pitch / SR)
    nz = np.nonzero(np.abs(a) > 0.01)[0]       # trim silence
    if len(nz):
        a = a[max(0, nz[0] - 400): nz[-1] + 2400]
    a = a / max(1e-6, np.abs(a).max()) * 0.9
    np.save(path, a)
    return a
