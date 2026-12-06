"""Short 1 — Dimension Slash breaks the phone screen (12 s, 360 frames).

Renders two passes:
  main/  : desk + phone + shatter + 3D slash + mug split + reassembly loop
  peek/  : the stand-in captain's face peeking through the torn image
    python3 short1_scene.py --out FRAMES_DIR --tex 2D_FRAMES_DIR [--pass main|peek]
"""
import math
import os
import random
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bc  # noqa: E402

N = 360
SW, SH = 0.68, 1.45               # screen size (m, exaggerated hero phone)
SCREEN_Y = -0.031                 # screen surface (phone faces -Y)
PHONE_Z = 0.95                    # phone centre height
IMPACT = Vector((0.08, SCREEN_Y, PHONE_Z + 0.12))
F_SLASH, F_SLOW0, F_SLOW1, F_FREEZE = 120, 140, 200, 210
F_BACK0, F_BACK1 = 330, 357
PURPLE = (0.48, 0.17, 1.0)


def screen_material(tex_dir, name="Screen", glass=True):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(os.path.join(tex_dir, "0001.png"))
    img.source = "SEQUENCE"
    tex.image = img
    tex.image_user.frame_duration = N
    tex.image_user.frame_start = 0
    tex.image_user.frame_offset = 0
    tex.image_user.use_auto_refresh = True
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[1].default_value = 1.6
    nt.links.new(tex.outputs[0], em.inputs[0])
    if glass:
        gl = nt.nodes.new("ShaderNodeBsdfGlossy")
        gl.inputs["Roughness"].default_value = 0.03
        fr = nt.nodes.new("ShaderNodeLayerWeight")
        fr.inputs[0].default_value = 0.15
        add = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(fr.outputs["Fresnel"], add.inputs[0])
        nt.links.new(em.outputs[0], add.inputs[1])
        nt.links.new(gl.outputs[0], add.inputs[2])
        nt.links.new(add.outputs[0], out.inputs[0])
    else:
        nt.links.new(em.outputs[0], out.inputs[0])
    return m


# ---------------------------------------------------------------- fracture
def clip(poly, xmin, xmax, zmin, zmax):
    def edge(pts, inside, inter):
        res = []
        for i, p in enumerate(pts):
            q = pts[i - 1]
            if inside(p):
                if not inside(q):
                    res.append(inter(q, p))
                res.append(p)
            elif inside(q):
                res.append(inter(q, p))
        return res

    def ix(x):
        return lambda a, b: (x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]))

    def iz(z):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z)

    for ins, inter in ((lambda p: p[0] >= xmin, ix(xmin)), (lambda p: p[0] <= xmax, ix(xmax)),
                       (lambda p: p[1] >= zmin, iz(zmin)), (lambda p: p[1] <= zmax, iz(zmax))):
        poly = edge(poly, ins, inter)
        if not poly:
            return []
    return poly


def shards(mat):
    rnd = random.Random(7)
    cx, cz = IMPACT.x, IMPACT.z - PHONE_Z
    angles = sorted(rnd.uniform(0, 2 * math.pi) for _ in range(15))
    radii = [0.0, 0.07, 0.17, 0.32, 0.52, 0.8, 1.3]
    jr = {(i, j): radii[j] * rnd.uniform(0.85, 1.15) for i in range(len(angles))
          for j in range(len(radii))}
    out = []
    for i, a0 in enumerate(angles):
        i2 = (i + 1) % len(angles)
        a1 = angles[i2] + (2 * math.pi if i2 == 0 else 0)
        for j in range(len(radii) - 1):
            def P(a, k, ii):
                r = jr[(ii, k)]
                return (cx + math.cos(a) * r, cz + math.sin(a) * r)
            poly = [P(a0, j, i), P(a0, j + 1, i), P(a1, j + 1, i2), P(a1, j, i2)]
            if j == 0:
                poly = [poly[0], poly[1], poly[2]]
            poly = clip(poly, -SW / 2, SW / 2, -SH / 2, SH / 2)
            if len(poly) < 3:
                continue
            c = Vector((sum(p[0] for p in poly) / len(poly), 0, sum(p[1] for p in poly) / len(poly)))
            bm = bmesh.new()
            uv = bm.loops.layers.uv.new()
            top = [bm.verts.new((p[0] - c.x, 0, p[1] - c.z)) for p in poly]
            bot = [bm.verts.new((p[0] - c.x, 0.004, p[1] - c.z)) for p in poly]
            f = bm.faces.new(list(reversed(top)))
            bm.faces.new(bot)
            for k in range(len(poly)):
                bm.faces.new((top[k], top[k - 1], bot[k - 1], bot[k]))
            for face in bm.faces:
                for lp in face.loops:
                    lp[uv].uv = ((lp.vert.co.x + c.x) / SW + 0.5, (lp.vert.co.z + c.z) / SH + 0.5)
            o = bc.mesh_obj(f"shard{i}_{j}", bm, mat)
            o.location = (c.x, SCREEN_Y - 0.004, c.z + PHONE_Z)
            dist = math.hypot(c.x - cx, c.z - cz)
            out.append((o, dist))
    return out


def slow_time(f):
    """Effective seconds since the slash, with the 0.25x slow-motion window."""
    t = 0.0
    for k in range(F_SLASH, f):
        t += 0.25 if F_SLOW0 <= k < F_SLOW1 else 1.0
    return t / bc.FPS


def animate_shards(items):
    rnd = random.Random(3)
    for o, dist in items:
        p0 = o.location.copy()
        r0 = o.rotation_euler.copy()
        radial = Vector((p0.x - IMPACT.x, 0, p0.z - IMPACT.z))
        radial = radial.normalized() if radial.length > 1e-4 else Vector((0, 0, 1))
        sp = 1.6 * math.exp(-dist * 2.2) + 0.3
        v = radial * sp * rnd.uniform(0.5, 0.9) + Vector((0, -rnd.uniform(0.7, 1.8) * (1.3 - min(dist, 1.0)), 0))
        w = Vector((rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-9, 9)))
        delay = int(dist * 6)
        bc.key(o, "location", 0, p0)
        bc.key(o, "rotation_euler", 0, r0)
        bc.key(o, "location", F_SLASH + delay, p0)
        bc.key(o, "rotation_euler", F_SLASH + delay, r0)
        for f in range(F_SLASH + delay + 2, F_FREEZE + 1, 2):
            t = slow_time(f) - slow_time(F_SLASH + delay)
            o.location = p0 + v * t + Vector((0, 0, -1.2 * t * t))
            o.rotation_euler = (r0.x + w.x * t, r0.y + w.y * t, r0.z + w.z * t)
            o.keyframe_insert("location", frame=f)
            o.keyframe_insert("rotation_euler", frame=f)
        o.keyframe_insert("location", frame=F_BACK0)
        o.keyframe_insert("rotation_euler", frame=F_BACK0)
        o.location, o.rotation_euler = p0, r0
        land = F_BACK1 - int(dist * 8)
        o.keyframe_insert("location", frame=land)
        o.keyframe_insert("rotation_euler", frame=land)
        bc.set_interp(o, "LINEAR")
        for fc in bc.fcurves(o.animation_data.action):
            for kp in fc.keyframe_points:
                if kp.co.x >= F_BACK0:
                    kp.interpolation = "BEZIER"
            # ease the reverse flight: the F_BACK0 key starts a bezier segment
            for kp in fc.keyframe_points:
                if abs(kp.co.x - F_BACK0) < 0.5:
                    kp.interpolation = "BEZIER"
                    kp.easing = "EASE_IN_OUT"


# ------------------------------------------------------------------ main pass
def build_main(tex_dir):
    s = bc.reset(N)
    bc.world((0.004, 0.003, 0.008), 1.0)
    cam = bc.camera(lens=50)

    wood = bc.mat_pbr("Wood", (0.09, 0.05, 0.03), rough=0.35)
    bc.cube("Desk", (6, 4, 0.1), (0, 1.0, -0.05), wood)
    wall = bc.mat_pbr("Wall", (0.03, 0.025, 0.04), rough=0.9)
    bc.cube("Wall", (8, 0.1, 6), (0, 2.5, 2.5), wall)

    # phone body + stand
    body_m = bc.mat_pbr("PhoneBody", (0.02, 0.02, 0.025), rough=0.25, metal=0.6)
    bc.cube("Phone", (SW + 0.06, 0.05, SH + 0.08), (0, 0, PHONE_Z), body_m, bevel=0.03)
    bc.cube("Stand", (0.5, 0.35, 0.08), (0, 0.15, 0.17), body_m, bevel=0.02)
    bc.cube("StandArm", (0.12, 0.06, 0.32), (0, 0.06, 0.25), body_m)
    # void behind the glass after it breaks
    void_m = bc.mat_emit("Void", (0.05, 0.0, 0.12), 1.2)
    bc.plane("VoidPlane", SW, SH, (0, SCREEN_Y + 0.006, PHONE_Z), (math.radians(90), 0, 0), void_m)

    smat = screen_material(tex_dir)
    items = shards(smat)
    animate_shards(items)

    # charging lightning crawling over the glass (frames 40-119)
    lm = bc.mat_emit("Lightning", (0.6, 0.3, 1.0), 9.0)
    rnd = random.Random(11)
    for i in range(14):
        a = Vector((rnd.uniform(-SW / 2, SW / 2), 0, PHONE_Z + rnd.uniform(-SH / 2, SH / 2)))
        b = a + Vector((rnd.uniform(-0.3, 0.3), 0, rnd.uniform(-0.35, 0.35)))
        o = bc.bolt(f"crawl{i}", a, b, lm, thick=0.004, jag=0.25, rnd=rnd, plane_y=SCREEN_Y - 0.012)
        on = {f for f in range(40, 120) if (f * 7 + i * 13) % 11 < 2 + (f - 40) // 30}
        bc.visible(o, on)

    # 3D slash: glowing purple crescent with a black core
    glow = bc.mat_emit("SlashGlow", (0.35, 0.06, 1.0), 3.5)
    core = bc.mat_emit("SlashCore", (0, 0, 0), 0.0)
    slash = bc.crescent("Slash", 1.0, 0.32, 150, mat=glow)
    inner = bc.crescent("SlashCore", 0.97, 0.16, 120, mat=core)
    inner.parent = slash
    inner.location = (0, -0.01, -0.03)
    wisp_m = bc.mat_emit("Wisp", (0.25, 0.03, 0.7), 2.5)
    for k in range(3):
        w = bc.crescent(f"SlashWisp{k}", 1.0 + 0.08 * (k + 1), 0.05, 110 - 20 * k, mat=wisp_m)
        w.parent = slash
        w.location = (0, 0.05 * (k + 1), -0.02 * k)
    slash.rotation_euler = (0, math.radians(-35), 0)
    p_start = IMPACT + Vector((0, -0.05, 0))
    for f, loc, sc in ((F_SLASH - 1, p_start, 0.001), (F_SLASH, p_start, 0.15),
                       (F_SLOW0, Vector((0.05, -1.1, 1.05)), 0.9),
                       (F_SLOW1, Vector((-0.15, -2.6, 1.05)), 1.4),
                       (F_FREEZE, Vector((-0.4, -4.5, 1.0)), 1.8)):
        bc.key(slash, "location", f, loc)
        bc.key(slash, "scale", f, (sc, sc, sc))
    bc.set_interp(slash, "LINEAR")
    bc.show_between(slash, F_SLASH, F_FREEZE)

    # mug on the desk that gets cut in half
    mug_m = bc.mat_pbr("Mug", (0.75, 0.72, 0.68), rough=0.3)
    for side, sgn in (("L", -1), ("R", 1)):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=0.12, radius2=0.12, depth=0.26)
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(sgn, 0, 0.35),
                               clear_inner=True)
        bmesh.ops.holes_fill(bm, edges=bm.edges[:], sides=0)
        o = bc.mesh_obj(f"Mug{side}", bm, mug_m, smooth=True)
        base = Vector((-0.62, -0.25, 0.13))
        bc.key(o, "location", 0, base)
        bc.key(o, "rotation_euler", 0, (0, 0, 0))
        bc.key(o, "location", F_SLOW0 + 8, base)
        bc.key(o, "rotation_euler", F_SLOW0 + 8, (0, 0, 0))
        bc.key(o, "location", F_FREEZE, base + Vector((sgn * 0.12, 0, 0.06 if sgn > 0 else 0)))
        bc.key(o, "rotation_euler", F_FREEZE, (0, sgn * 0.5, 0))
        bc.key(o, "location", F_BACK0, base + Vector((sgn * 0.12, 0, 0.06 if sgn > 0 else 0)))
        bc.key(o, "rotation_euler", F_BACK0, (0, sgn * 0.5, 0))
        bc.key(o, "location", F_BACK1, base)
        bc.key(o, "rotation_euler", F_BACK1, (0, 0, 0))

    # lights: cool key, purple rim, warm practical
    bc.light("Key", "AREA", 160, (0.8, 0.85, 1.0), (-1.5, -2.0, 2.2), 1.5, (0, 0, 0.8))
    bc.light("Rim", "AREA", 260, (0.55, 0.25, 1.0), (1.6, 1.4, 1.8), 1.0, (0, 0, 0.9))
    bc.light("Fill", "POINT", 20, (1.0, 0.6, 0.35), (-1.2, -0.6, 0.6), 0.3)
    flash = bc.light("SlashLight", "POINT", 0, PURPLE, (0.1, -0.6, 1.1), 0.4)
    for f, e in ((0, 0), (F_SLASH - 1, 0), (F_SLASH, 900), (F_SLOW0, 500), (F_SLOW1, 250),
                 (F_FREEZE + 10, 0)):
        flash.data.energy = e
        flash.data.keyframe_insert("energy", frame=f)

    # camera: dolly in -> hold -> pull back + widen + dutch -> settle -> return to frame 0
    poses = {0: ((0, -4.4, 1.05), 50, 0), 90: ((0, -3.25, 0.98), 50, 0),
             F_SLASH: ((0, -3.15, 0.98), 50, 0), F_SLOW0: ((0.2, -3.6, 1.15), 26, 9),
             F_SLOW1: ((0.25, -3.9, 1.15), 24, 12), F_FREEZE: ((0.2, -3.7, 1.1), 26, 10),
             F_BACK0: ((0.2, -3.7, 1.1), 26, 10), F_BACK1 + 2: ((0, -4.4, 1.05), 50, 0)}
    keys = sorted(poses)
    shake = bc.shake_offsets(N, [(F_SLASH, 0.09, 5, 4.0), (F_SLOW0, 0.02, 30, 1.0),
                                 (F_FREEZE - 3, 0.04, 4, 2.0), (F_BACK1, 0.03, 3, 1.0),
                                 (40, 0.004, 80, 0.0)], seed=5)
    for f in range(N):
        k0 = max(k for k in keys if k <= f)
        k1 = min((k for k in keys if k > f), default=k0)
        t = 0 if k1 == k0 else bc.ease((f - k0) / (k1 - k0))
        if k0 == F_SLASH:                     # violent pull back, no ease-in
            t = 1 - (1 - (f - k0) / (k1 - k0)) ** 3
        (p0, l0, r0), (p1, l1, r1) = poses[k0], poses[k1]
        pos = Vector([bc.lerp(a, b, t) for a, b in zip(p0, p1)])
        dx, dz, dr = shake[f]
        cam.location = pos + Vector((dx, 0, dz))
        cam.data.lens = bc.lerp(l0, l1, t)
        bc.look_at(cam, (0, 0, 0.98 + (0.03 if f > F_SLASH else 0)), roll=bc.lerp(r0, r1, t) + dr)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
    return s


# ------------------------------------------------------------------ peek pass
def build_peek():
    s = bc.reset(N)
    bc.world((0.0, 0.0, 0.0), 0.0)
    cam = bc.camera(lens=50)
    cam.location = (0, -3.0, 0)
    bc.look_at(cam, (0, 0, 0))

    # void: purple haze wall + drifting embers
    haze = bc.mat_emit("Haze", (0.08, 0.0, 0.18), 1.0)
    bc.plane("Haze", 12, 12, (0, 4, 0), (math.radians(90), 0, 0), haze)
    ember = bc.mat_emit("Ember", PURPLE, 6.0)
    rnd = random.Random(2)
    for i in range(40):
        e = bc.sphere(f"ember{i}", 0.01, (rnd.uniform(-1.5, 1.5), rnd.uniform(0, 3), rnd.uniform(-0.8, 0.8)),
                      ember, seg=8, rings=4)
        bc.key(e, "location", 210, e.location)
        e.location.z += rnd.uniform(0.3, 0.8)
        bc.key(e, "location", 359, e.location)
        bc.set_interp(e, "LINEAR")

    # stand-in captain head (cel shaded): skin, spiky black hair, white headband
    root = bpy.data.objects.new("HeadRoot", None)
    bc.link(root)
    skin = bc.mat_toon("Skin", (0.78, 0.6, 0.48), (0.45, 0.3, 0.26), rim=(0.5, 0.2, 1.0))
    hair = bc.mat_toon("Hair", (0.06, 0.05, 0.07), (0.01, 0.01, 0.015), rim=(0.4, 0.15, 0.9))
    band = bc.mat_toon("Band", (0.95, 0.95, 0.95), (0.6, 0.6, 0.68))
    dark = bc.mat_emit("EyeDark", (0.01, 0.0, 0.01), 1.0)
    glint = bc.mat_emit("Glint", (1.0, 0.9, 1.0), 12.0)
    teeth = bc.mat_toon("Teeth", (1, 1, 1), (0.75, 0.75, 0.8))

    head = bc.sphere("Head", 0.5, (0, 0, 0), skin, scale=(0.92, 0.95, 1.08))
    head.parent = root
    bc.add_outline(head, 0.012)
    for i in range(11):
        a = math.radians(-100 + i * 20)
        c = bc.cylinder(f"spike{i}", 0.17, 0.6, (math.sin(a) * 0.38, 0.12, 0.42 + math.cos(a) * 0.18),
                        hair, seg=8, r2=0.0)
        c.rotation_euler = (math.radians(-25), math.radians(i * 20 - 100) * 0.9, 0)
        c.parent = root
    cap = bc.sphere("HairCap", 0.52, (0, 0.06, 0.12), hair, scale=(0.95, 0.98, 0.9))
    cap.parent = root
    bc.add_outline(cap, 0.012)
    hb = bc.cylinder("Headband", 0.5, 0.11, (0, 0, 0.3), band, seg=48)
    hb.scale = (0.95, 0.98, 1)
    hb.parent = root
    for sgn in (-1, 1):
        eye = bc.sphere(f"Eye{sgn}", 0.075, (sgn * 0.17, -0.44, 0.06), dark, scale=(1.4, 0.4, 0.42))
        eye.rotation_euler = (0, sgn * math.radians(12), 0)
        eye.parent = root
        g = bc.sphere(f"Glint{sgn}", 0.016, (sgn * 0.17 - 0.02, -0.475, 0.07), glint, seg=8, rings=4)
        g.parent = root
        brow = bc.cube(f"Brow{sgn}", (0.17, 0.03, 0.03), (sgn * 0.17, -0.43, 0.17), hair)
        brow.rotation_euler = (0, sgn * math.radians(-18), 0)
        brow.parent = root
    grin = bc.crescent("Grin", 0.16, 0.06, 120, mat=teeth)
    grin.rotation_euler = (math.radians(180), 0, 0)
    grin.location = (0, -0.47, -0.08)
    grin.parent = root
    bc.key(grin, "scale", 0, (0.01, 0.01, 0.01))
    bc.key(grin, "scale", 288, (0.01, 0.01, 0.01))
    bc.key(grin, "scale", 296, (0.75, 0.75, 0.75))

    # head drifts in from the dark, then pushes toward the gap
    for f, loc, rz in ((0, (0.5, 1.8, 0.0), 0.25), (236, (0.5, 1.8, 0.0), 0.25),
                       (270, (0.1, 0.6, -0.04), 0.08), (300, (0.0, -0.5, -0.06), 0.0),
                       (330, (0.0, -1.0, -0.06), 0.0)):
        bc.key(root, "location", f, loc)
        bc.key(root, "rotation_euler", f, (0, 0, rz))
    bc.light("Purple", "POINT", 0, PURPLE, (0, -1, 1), 0.3)
    s.frame_start, s.frame_end = 236, 336
    return s


if __name__ == "__main__":
    out = bc.out_dir("/tmp/short1")
    which = sys.argv[sys.argv.index("--pass") + 1] if "--pass" in sys.argv else "main"
    if which == "main":
        tex = sys.argv[sys.argv.index("--tex") + 1]
        scene = build_main(tex)
        bc.frame_range_arg(scene)
        bc.render(scene, os.path.join(out, "main"))
    else:
        scene = build_peek()
        bc.frame_range_arg(scene)
        bc.render(scene, os.path.join(out, "peek"))
