"""Shared Blender helpers for the Black Clover 3D Shorts (Blender 5.x, Cycles CPU).

Run each short's scene script with plain Python (the `bpy` module), e.g.
    python3 short1_scene.py --out /path/to/frames
"""
import math
import random
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Vector

FPS = 30


# ---------------------------------------------------------------- scene setup
def reset(frames, res=(720, 1280), samples=16):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2
    s.cycles.glossy_bounces = 2
    s.cycles.transmission_bounces = 4
    s.cycles.volume_bounces = 0
    s.render.resolution_x, s.render.resolution_y = res
    s.render.fps = FPS
    s.frame_start, s.frame_end = 0, frames - 1
    s.render.image_settings.file_format = "PNG"
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = "AgX - Punchy"
    except TypeError:
        pass
    return s


def out_dir(default):
    if "--out" in sys.argv:
        return sys.argv[sys.argv.index("--out") + 1]
    return default


def frame_range_arg(s):
    """--frames A B limits rendering to a sub-range (for parallel renders)."""
    if "--frames" in sys.argv:
        i = sys.argv.index("--frames")
        s.frame_start, s.frame_end = int(sys.argv[i + 1]), int(sys.argv[i + 2])


def render(s, path):
    s.render.filepath = path.rstrip("/") + "/"
    bpy.ops.render.render(animation=True)


def world(color=(0.01, 0.01, 0.015), strength=1.0):
    w = bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    nt = w.node_tree
    bg = nt.nodes.get("Background") or nt.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    return w


def sky_world(top=(0.25, 0.35, 0.6), horizon=(0.9, 0.6, 0.4), strength=1.0):
    w = bpy.data.worlds.new("Sky")
    bpy.context.scene.world = w
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*horizon, 1)
    ramp.color_ramp.elements[1].position = 0.45
    ramp.color_ramp.elements[1].color = (*top, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = strength
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


# ------------------------------------------------------------------ materials
def _clear(mat):
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return nt, out


def mat_pbr(name, color, rough=0.5, metal=0.0, emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    nt, out = _clear(m)
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = emit_strength
    nt.links.new(p.outputs[0], out.inputs[0])
    return m


def mat_emit(name, color, strength=5.0):
    m = bpy.data.materials.new(name)
    nt, out = _clear(m)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = strength
    nt.links.new(e.outputs[0], out.inputs[0])
    return m


def mat_emit_fade(name, color, strength=5.0, alpha=1.0):
    """Emission mixed with transparency; the mix factor is keyframable via
    m["fade"] node: nodes['Mix'].inputs[0]."""
    m = bpy.data.materials.new(name)
    nt, out = _clear(m)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = strength
    t = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.name = "Mix"
    mix.inputs[0].default_value = alpha
    nt.links.new(t.outputs[0], mix.inputs[1])
    nt.links.new(e.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


def mat_toon(name, lit, shade, light_dir=(-0.5, -0.7, 0.6), rim=None, rim_strength=2.0):
    """Cel shading for Cycles: N.L through a constant ramp, output as emission
    (flat anime look that ignores scene lights)."""
    m = bpy.data.materials.new(name)
    nt, out = _clear(m)
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    ld = Vector(light_dir).normalized()
    dot.inputs[1].default_value = ld
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*shade, 1)
    ramp.color_ramp.elements[1].position = 0.12
    ramp.color_ramp.elements[1].color = (*lit, 1)
    nt.links.new(dot.outputs["Value"], ramp.inputs[0])
    col = ramp.outputs[0]
    if rim:
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs[0].default_value = 0.25
        r2 = nt.nodes.new("ShaderNodeValToRGB")
        r2.color_ramp.interpolation = "CONSTANT"
        r2.color_ramp.elements[1].position = 0.6
        nt.links.new(lw.outputs["Facing"], r2.inputs[0])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["B"].default_value = (*[c * rim_strength for c in rim], 1)
        nt.links.new(r2.outputs[0], mix.inputs["Factor"])
        nt.links.new(col, mix.inputs["A"])
        col = mix.outputs["Result"]
    e = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(col, e.inputs[0])
    nt.links.new(e.outputs[0], out.inputs[0])
    return m


def mat_outline(name="Outline", color=(0, 0, 0)):
    """Inverted-hull outline material (use with add_outline)."""
    m = bpy.data.materials.new(name)
    nt, out = _clear(m)
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    t = nt.nodes.new("ShaderNodeBsdfTransparent")
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = (*color, 1)
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mix.inputs[0])
    # flipped hull: faces turned away from the camera report Backfacing=1 and
    # are made transparent, leaving only the silhouette rim behind the mesh
    nt.links.new(e.outputs[0], mix.inputs[1])
    nt.links.new(t.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


_OUTLINE = None


def add_outline(obj, thickness=0.02):
    global _OUTLINE
    if _OUTLINE is None:
        _OUTLINE = mat_outline()
    obj.data.materials.append(_OUTLINE)
    mod = obj.modifiers.new("Outline", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = len(obj.data.materials) - 1
    return mod


# --------------------------------------------------------------------- meshes
def link(obj, coll=None):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj


def mesh_obj(name, bm, mat=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    if mat:
        o.data.materials.append(mat)
    return link(o)


def cube(name, size=(1, 1, 1), loc=(0, 0, 0), mat=None, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    o = mesh_obj(name, bm, mat)
    o.location = loc
    if bevel:
        b = o.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
    return o


def sphere(name, r=1.0, loc=(0, 0, 0), mat=None, seg=32, rings=16, scale=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    o = mesh_obj(name, bm, mat, smooth=True)
    o.location = loc
    o.scale = scale
    return o


def cylinder(name, r=1.0, depth=1.0, loc=(0, 0, 0), mat=None, seg=32, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r,
                          radius2=r if r2 is None else r2, depth=depth)
    o = mesh_obj(name, bm, mat, smooth=True)
    o.location = loc
    return o


def plane(name, w, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts:
        v.co.x *= w
        v.co.y *= h
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        for lp in f.loops:
            lp[uv].uv = (lp.vert.co.x / w + 0.5, lp.vert.co.y / h + 0.5)
    o = mesh_obj(name, bm, mat)
    o.location, o.rotation_euler = loc, rot
    return o


def crescent(name, radius=1.0, width=0.25, arc=140, seg=48, mat=None):
    """Flat crescent (slash) in the XZ plane, facing -Y, tapered ends."""
    bm = bmesh.new()
    outer, inner = [], []
    a0 = math.radians(-arc / 2)
    for i in range(seg + 1):
        t = i / seg
        a = a0 + t * math.radians(arc)
        w = width * math.sin(math.pi * t) ** 0.7
        outer.append(bm.verts.new((math.sin(a) * radius, 0, math.cos(a) * radius)))
        ri = radius - w
        # inner edge is offset toward the arc center, giving a thick middle
        inner.append(bm.verts.new((math.sin(a) * ri, 0, math.cos(a) * ri - w * 0.4)))
    for i in range(seg):
        bm.faces.new((outer[i], outer[i + 1], inner[i + 1], inner[i]))
    return mesh_obj(name, bm, mat)


def bolt_points(start, end, jag=0.15, depth=5, rnd=random):
    pts = [Vector(start), Vector(end)]
    for d in range(depth):
        new = [pts[0]]
        amp = jag * (0.55 ** d) * (Vector(end) - Vector(start)).length
        for a, b in zip(pts, pts[1:]):
            mid = (a + b) / 2 + Vector((rnd.uniform(-amp, amp), rnd.uniform(-amp, amp),
                                        rnd.uniform(-amp, amp)))
            new += [mid, b]
        pts = new
    return pts


def bolt(name, start, end, mat, thick=0.01, jag=0.15, rnd=random, plane_y=None):
    pts = bolt_points(start, end, jag, rnd=rnd)
    if plane_y is not None:
        for p in pts:
            p.y = plane_y
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = thick
    cu.bevel_resolution = 1
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
        sp.points[i].radius = 1.0 - 0.8 * i / len(pts)
    o = bpy.data.objects.new(name, cu)
    o.data.materials.append(mat)
    return link(o)


# ----------------------------------------------------------------- animation
def key(obj, path, frame, value=None, interp=None):
    if value is not None:
        setattr(obj, path, value)
    obj.keyframe_insert(path, frame=frame)
    if interp:
        set_interp(obj, interp)


def set_interp(idblock, interp="LINEAR"):
    ad = idblock.animation_data
    if not ad or not ad.action:
        return
    for fc in fcurves(ad.action):
        for kp in fc.keyframe_points:
            kp.interpolation = interp


def fcurves(action):
    """Blender 5 layered actions: collect every F-curve of an action."""
    if hasattr(action, "fcurves") and not hasattr(action, "layers"):
        return list(action.fcurves)
    out = []
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                out.extend(bag.fcurves)
    return out


def visible(obj, frames_on):
    """Show obj only on the given set of frames (render + viewport)."""
    lo, hi = min(frames_on) - 1, max(frames_on) + 1
    for f in range(max(lo, 0), hi + 1):
        obj.hide_render = f not in frames_on
        obj.keyframe_insert("hide_render", frame=f)
    set_interp(obj, "CONSTANT")


def show_between(obj, f0, f1):
    obj.hide_render = True
    obj.keyframe_insert("hide_render", frame=0)
    if f0 > 0:
        obj.keyframe_insert("hide_render", frame=f0 - 1)
    obj.hide_render = False
    obj.keyframe_insert("hide_render", frame=f0)
    obj.keyframe_insert("hide_render", frame=f1)
    obj.hide_render = True
    obj.keyframe_insert("hide_render", frame=f1 + 1)
    set_interp(obj, "CONSTANT")


def camera(name="Cam", lens=35.0):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = "VERTICAL"
    cd.sensor_height = 24.0
    cd.clip_start = 0.01
    o = link(bpy.data.objects.new(name, cd))
    bpy.context.scene.camera = o
    return o


def look_at(obj, target, roll=0.0):
    d = Vector(target) - obj.location
    q = d.to_track_quat("-Z", "Y")
    e = q.to_euler()
    if roll:
        e.rotate_axis("Z", math.radians(roll))
    obj.rotation_euler = e


def shake_offsets(n, events, seed=1):
    """Per-frame (dx, dz, droll_deg) camera shake from a list of
    (frame, amplitude, decay_frames, roll_deg) events + smooth value noise."""
    rnd = random.Random(seed)
    out = []
    phase = [rnd.random() * 100 for _ in range(3)]
    for f in range(n):
        amp = 0.0
        ramp = 0.0
        for ef, a, dec, r in events:
            if f >= ef:
                k = math.exp(-(f - ef) / max(dec, 1e-3))
                amp += a * k
                ramp += r * k
        jitter = [math.sin(f * 1.9 + phase[0]) * 0.6 + math.sin(f * 4.3 + phase[1]) * 0.4,
                  math.sin(f * 2.3 + phase[1]) * 0.6 + math.cos(f * 5.1 + phase[2]) * 0.4,
                  math.sin(f * 3.1 + phase[2])]
        out.append((jitter[0] * amp, jitter[1] * amp, jitter[2] * ramp))
    return out


def light(name, kind="AREA", energy=100, color=(1, 1, 1), loc=(0, 0, 0), size=1.0,
          target=None):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color
    if kind == "AREA":
        ld.size = size
    elif kind in ("POINT", "SPOT"):
        ld.shadow_soft_size = size
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    if target:
        look_at(o, target)
    return o


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t
