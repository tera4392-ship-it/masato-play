"""Short 2 — Anti-Magic: Level 1 vs Level 50 vs Level 999 (14 s, 420 frames).

Everything is driven per frame by a frame-change handler (state = f(frame)),
which keeps the loop exact: frames 400-419 return to the Level 1 pose.
The swordsman is a primitive stand-in rig; replace with your own model.
    python3 short2_scene.py --out FRAMES_DIR [--frames A B]
"""
import math
import os
import random
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Euler, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bc  # noqa: E402

N = 420
L50, L999, SLASH, AERIAL, RESET = 90, 210, 280, 330, 400
HITS = (128, 156, 184)
RED = (1.0, 0.06, 0.04)
O = {}                      # named objects
G = {}                      # groups


def ease(t):
    return bc.ease(t)


def clamp01(t):
    return min(max(t, 0.0), 1.0)


# ------------------------------------------------------------------- builders
def build_world():
    w = bc.sky_world((0.12, 0.16, 0.35), (1.0, 0.45, 0.2), 1.0)
    O["world"] = w
    ground_m = bc.mat_pbr("Ground", (0.22, 0.16, 0.1), rough=0.95)
    O["ground"] = bc.plane("Ground", 400, 400, (0, 0, 0), mat=ground_m)
    road_m = bc.mat_pbr("Road", (0.35, 0.27, 0.18), rough=1.0)
    bc.plane("Road", 3, 400, (0, 0, 0.003), mat=road_m)
    rnd = random.Random(4)
    trunk = bc.mat_pbr("Trunk", (0.12, 0.07, 0.04), rough=0.9)
    leaf = bc.mat_pbr("Leaf", (0.12, 0.22, 0.08), rough=0.8)
    G["trees"] = []
    for i in range(22):
        side = -1 if i % 2 else 1
        x = side * rnd.uniform(3.5, 9)
        y = -rnd.uniform(-6, 70)
        root = bpy.data.objects.new(f"Tree{i}", None)
        bc.link(root)
        root.location = (x, y, 0)
        t = bc.cylinder(f"Trunk{i}", 0.12, 1.6, (0, 0, 0.8), trunk, seg=8)
        f1 = bc.cylinder(f"Leaf{i}", 0.9, 2.4, (0, 0, 2.6), leaf, seg=8, r2=0.0)
        for o in (t, f1):
            o.parent = root
        G["trees"].append((root, side, rnd.uniform(0.8, 1.3)))
        root.scale = (G["trees"][-1][2],) * 3
    rock_m = bc.mat_pbr("Rock", (0.25, 0.22, 0.2), rough=0.9)
    G["rocks"] = []
    for i in range(70):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(0.12, 0.45))
        for v in bm.verts:
            v.co *= rnd.uniform(0.75, 1.2)
        o = bc.mesh_obj(f"Rock{i}", bm, rock_m)
        x = rnd.uniform(-4, 4)
        y = -rnd.uniform(1, 55)
        home = Vector((x, y, 0.05))
        o.location = home
        G["rocks"].append((o, home, Vector((rnd.uniform(-5, 5) + math.copysign(3, x), rnd.uniform(-3, 3),
                                            rnd.uniform(7, 15))), Vector([rnd.uniform(-8, 8) for _ in range(3)])))
    sun = bc.light("Sun", "SUN", 3.5, (1.0, 0.72, 0.5))
    sun.rotation_euler = (math.radians(65), 0, math.radians(30))
    O["sun"] = sun
    O["redlight"] = bc.light("RedGlow", "POINT", 0, RED, (0, -0.8, 1.4), 0.5)


def build_hero():
    skin = bc.mat_toon("Skin", (0.95, 0.75, 0.6), (0.62, 0.42, 0.35), rim=(1, 0.6, 0.3), rim_strength=0.6)
    cloth = bc.mat_toon("Cloth", (0.16, 0.16, 0.2), (0.06, 0.06, 0.09), rim=(1, 0.5, 0.3), rim_strength=0.5)
    hair = bc.mat_toon("Hair", (0.88, 0.88, 0.82), (0.55, 0.55, 0.55), rim=(1, 0.7, 0.5), rim_strength=0.5)
    demon = bc.mat_toon("Demon", (0.05, 0.04, 0.05), (0.0, 0.0, 0.0), rim=RED, rim_strength=3.0)
    O["mats"] = dict(skin=skin, cloth=cloth, hair=hair, demon=demon)
    root = bpy.data.objects.new("Hero", None)
    bc.link(root)
    O["hero"] = root
    parts = []

    def part(o, kind):
        o.parent = root
        bc.add_outline(o, 0.012)
        parts.append((o, kind))
        return o

    for sx in (-1, 1):
        part(bc.cylinder(f"Leg{sx}", 0.1, 0.9, (sx * 0.13, 0, 0.45), cloth, seg=12), "cloth")
        part(bc.cube(f"Boot{sx}", (0.16, 0.28, 0.12), (sx * 0.13, -0.05, 0.06), cloth), "cloth")
    torso = part(bc.cube("Torso", (0.5, 0.3, 0.62), (0, 0, 1.22), cloth, bevel=0.06), "cloth")
    O["torso"] = torso
    part(bc.sphere("Head", 0.21, (0, 0, 1.78), skin), "skin")
    for i in range(13):
        a = math.radians(-90 + i * 15)
        c = bc.cylinder(f"Spike{i}", 0.08, 0.34, (math.sin(a) * 0.15, 0.06, 1.95 + math.cos(a) * 0.05), hair,
                        seg=6, r2=0.0)
        c.rotation_euler = (math.radians(-15 + (i % 3) * 10), a * 0.9, 0)
        part(c, "hair")
    part(bc.sphere("HairCap", 0.215, (0, 0.03, 1.84), hair, scale=(1, 1, 0.8)), "hair")
    eye_m = bc.mat_emit("EyeG", (0.1, 0.6, 0.2), 1.5)
    for sx in (-1, 1):
        e = bc.sphere(f"Eye{sx}", 0.03, (sx * 0.075, -0.19, 1.79), eye_m, seg=10, rings=6, scale=(1, 0.5, 1.3))
        e.parent = root
    part(bc.cylinder("ArmL", 0.07, 0.6, (-0.33, 0, 1.2), cloth, seg=10), "cloth")
    # right arm pivots at the shoulder; the sword hangs off the hand
    sh = bpy.data.objects.new("ShoulderR", None)
    bc.link(sh)
    sh.parent = root
    sh.location = (0.33, 0, 1.47)
    O["shoulder"] = sh
    arm = bc.cylinder("ArmR", 0.07, 0.6, (0, 0, -0.3), cloth, seg=10)
    arm.parent = sh
    bc.add_outline(arm, 0.012)
    parts.append((arm, "cloth"))
    hand = bpy.data.objects.new("HandR", None)
    bc.link(hand)
    hand.parent = sh
    hand.location = (0, 0, -0.6)
    # broad, chipped great-sword (blade along -Z of its own space)
    sw = sword_mesh()
    sw.parent = hand
    sw.rotation_euler = (math.radians(-60), 0, 0)
    O["sword"] = sw
    # horns + wings (Level 999)
    G["horns"] = []
    for sx in (-1, 1):
        h = bc.cylinder(f"Horn{sx}", 0.05, 0.32, (sx * 0.12, -0.02, 2.0), demon, seg=10, r2=0.0)
        h.rotation_euler = (0, sx * math.radians(30), 0)
        h.parent = root
        G["horns"].append(h)
    G["wings"] = []
    for sx in (-1, 1):
        w = wing_mesh(sx, demon)
        w.parent = root
        w.location = (sx * 0.12, 0.17, 1.42)
        G["wings"].append((w, sx))
    O["parts"] = parts


def sword_mesh():
    bm = bmesh.new()
    L, Wd, T = 1.65, 0.24, 0.045
    prof = [(-Wd / 2, 0), (Wd / 2, 0), (Wd / 2, -L + 0.18), (Wd * 0.1, -L), (-Wd / 2, -L + 0.05)]
    front = [bm.verts.new((x, -T / 2, z)) for x, z in prof]
    back = [bm.verts.new((x, T / 2, z)) for x, z in prof]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    for i in range(len(prof)):
        bm.faces.new((front[i - 1], front[i], back[i], back[i - 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    blade = bc.mesh_obj("Sword", bm)
    m = bpy.data.materials.new("SwordMat")
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    rust = nt.nodes.new("ShaderNodeBsdfPrincipled")
    rust.inputs["Base Color"].default_value = (0.55, 0.27, 0.1, 1)
    rust.inputs["Roughness"].default_value = 0.85
    rust.inputs["Metallic"].default_value = 0.15
    dark = nt.nodes.new("ShaderNodeBsdfPrincipled")
    dark.inputs["Base Color"].default_value = (0.02, 0.02, 0.025, 1)
    dark.inputs["Roughness"].default_value = 0.3
    dark.inputs["Metallic"].default_value = 0.9
    mixd = nt.nodes.new("ShaderNodeMixShader")
    mixd.name = "Dark"
    mixd.inputs[0].default_value = 0.0
    nt.links.new(rust.outputs[0], mixd.inputs[1])
    nt.links.new(dark.outputs[0], mixd.inputs[2])
    # red cracks: thresholded voronoi distance -> emission
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 9.0
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
    ramp.color_ramp.elements[1].position = 0.06
    ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(vor.outputs["Distance"], ramp.inputs[0])
    em = nt.nodes.new("ShaderNodeEmission")
    em.name = "Crack"
    em.inputs[0].default_value = (*RED, 1)
    em.inputs[1].default_value = 0.0
    mixc = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(ramp.outputs[0], mixc.inputs[0])
    nt.links.new(mixd.outputs[0], mixc.inputs[1])
    nt.links.new(em.outputs[0], mixc.inputs[2])
    nt.links.new(mixc.outputs[0], out.inputs[0])
    blade.data.materials.append(m)
    bc.add_outline(blade, 0.01)
    O["swordmat"] = m
    grip = bc.cylinder("Grip", 0.035, 0.3, (0, 0, 0.12), bc.mat_pbr("Grip", (0.05, 0.03, 0.02)), seg=8)
    grip.parent = blade
    guard = bc.cube("Guard", (0.34, 0.08, 0.05), (0, 0, 0), bc.mat_pbr("Guard", (0.1, 0.1, 0.1), metal=0.8))
    guard.parent = blade
    return blade


def wing_mesh(sx, mat):
    bm = bmesh.new()
    pts = [(0, 0, 0)]
    for i in range(7):
        a = math.radians(100 - i * 20)
        r = 1.05 if i % 2 == 0 else 0.75
        pts.append((sx * math.sin(a) * r * 1.1, 0.2, math.cos(a) * r * 0.9 + 0.15))
    vs = [bm.verts.new(p) for p in pts]
    for i in range(1, len(vs) - 1):
        bm.faces.new((vs[0], vs[i], vs[i + 1]))
    o = bc.mesh_obj(f"Wing{sx}", bm, mat)
    bc.add_outline(o, 0.015)
    return o


def build_fx():
    red = bc.mat_emit("AuraRed", (1.0, 0.0, 0.0), 3.0)
    black = bc.mat_emit("AuraBlack", (0, 0, 0), 0.0)
    rnd = random.Random(9)
    G["aura"] = []
    for i in range(170):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
        o = bc.mesh_obj(f"Aura{i}", bm, red if i % 3 else black, smooth=True)
        G["aura"].append((o, rnd.random(), rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.random()))
    fire = bc.mat_emit("Fire", (1.0, 0.3, 0.02), 4.0)
    wind = bc.mat_emit("Wind", (0.2, 1.0, 0.45), 3.0)
    G["balls"] = []
    for k in range(3):
        mat = wind if k == 1 else fire
        ball = bc.sphere(f"Fireball{k}", 0.32, (0, 0, -50), mat, seg=16, rings=8)
        trail = [bc.sphere(f"Trail{k}_{j}", 0.32 * (0.85 ** (j + 1)), (0, 0, -50), mat, seg=10, rings=6)
                 for j in range(7)]
        halves = []
        for side in (-1, 1):
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=0.32)
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0),
                                   plane_no=(side, 0, 0), clear_inner=True)
            halves.append(bc.mesh_obj(f"Half{k}{side}", bm, mat, smooth=True))
        sparks = []
        for j in range(16):
            sp = bc.sphere(f"Spark{k}_{j}", 0.04, (0, 0, -50), red if j % 2 else black, seg=6, rings=4)
            sparks.append((sp, Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.3, 1))).normalized()
                           * rnd.uniform(2, 5)))
        start = Vector(((-6, 0, 5)[k], -14, (6, 3.5, 8)[k]))
        G["balls"].append(dict(ball=ball, trail=trail, halves=halves, sparks=sparks, start=start))
    lm = bc.mat_emit("BlackBolt", (1.0, 0.02, 0.0), 4.0)
    core = bc.mat_emit("BoltCore", (0, 0, 0), 0)
    G["bolts"] = []
    for i in range(18):
        a = rnd.uniform(0, 2 * math.pi)
        s = Vector((math.cos(a) * 0.3, math.sin(a) * 0.3, rnd.uniform(0.6, 2.0)))
        e = s + Vector((math.cos(a) * rnd.uniform(1, 2.5), math.sin(a) * rnd.uniform(1, 2.5), rnd.uniform(-1.5, 1.5)))
        G["bolts"].append(bc.bolt(f"Bolt{i}", s, e, lm if i % 4 else core, thick=0.018, jag=0.2, rnd=rnd))
    # crater + ring rocks
    crater_m = bc.mat_emit("CraterGlow", (0.35, 0.01, 0.0), 0.6)
    O["crater"] = bc.cylinder("Crater", 2.2, 0.02, (0, 0, 0.004), crater_m, seg=48)
    # giant slash
    glow = bc.mat_emit("GiantGlow", (1.0, 0.0, 0.0), 4.0)
    corem = bc.mat_emit("GiantCore", (0, 0, 0), 0)
    sl = bc.crescent("Giant", 3.5, 1.1, 150, mat=glow)
    c2 = bc.crescent("GiantCore", 3.35, 0.55, 120, mat=corem)
    c2.parent = sl
    c2.location = (0, -0.05, -0.1)
    sl.rotation_euler = (0, math.radians(15), 0)
    O["giant"] = sl
    trench_m = bc.mat_emit("Trench", (1.0, 0.03, 0.0), 3.0)
    tr = bc.cube("Trench", (0.7, 1, 0.05), (0, 0, 0.01), trench_m)
    O["trench"] = tr
    edge_m = bc.mat_pbr("TrenchEdge", (0.03, 0.02, 0.02), rough=1.0)
    G["edges"] = [bc.cube(f"TrenchEdge{s}", (0.4, 1, 0.12), (s * 0.55, 0, 0.05), edge_m) for s in (-1, 1)]


# ------------------------------------------------------------------ per frame
def arm_angle(f):
    """Right arm pitch in degrees (0 = hanging, + = forward/up)."""
    if f < L50 or f >= RESET:
        if f >= RESET:
            return 0.0
        tries = [(14, 24, 18), (34, 46, 28), (52, 66, 40)]   # failed lifts
        for a, b, amp in tries:
            if a <= f < b:
                return amp * math.sin(math.pi * (f - a) / (b - a)) + math.sin(f * 2.1) * 2
        if f >= 70:
            return 150 * ease((f - 70) / 16) + math.sin(f * 1.7) * 6 * clamp01((f - 80) / 6)
        return 0.0
    if f < L999:
        a = 150.0
        for h in HITS:
            if h - 6 <= f < h:
                a = 150 + 20 * (f - h + 6) / 6           # wind up
            elif h <= f < h + 3:
                a = 170 - 150 * ease((f - h + 1) / 3)    # strike
            elif h + 3 <= f < h + 14:
                a = 20 + 130 * ease((f - h - 3) / 11)    # recover
        return a
    if f < SLASH - 8:
        return 120.0
    if f < SLASH:
        return 120 + 60 * ease((f - SLASH + 8) / 8)
    if f < SLASH + 4:
        return 180 - 170 * ease((f - SLASH) / 4)
    if f < AERIAL:
        return 10.0
    return 60.0


def aura_level(f):
    if f < L50 - 2 or f >= RESET:
        return 0.0
    if f < L999:
        return 0.55 * clamp01((f - L50 + 2) / 6)
    return 1.0


def update(scene, *_):
    f = scene.frame_current
    lvl999 = L999 <= f < RESET
    hero = O["hero"]
    # body: struggle lean in L1, crouch/heave in L999
    if f < L50 or f >= RESET:
        lean = 6 * math.sin(f * 0.25) * clamp01((f - 10) / 10) if f < L50 else 0
        hero.rotation_euler = (math.radians(lean * 0.5 + 4), 0, math.radians(lean * 0.3 + 55))
        hero.location = (0, 0, 0.01 * math.sin(f * 0.3))
    elif not lvl999:
        hero.rotation_euler = (math.radians(-4), 0, 0)
        hero.location = (0, 0, 0)
    else:
        hover = 0.35 * ease((f - L999) / 40) if f < AERIAL else 0.35
        hero.location = (0, 0, hover + 0.03 * math.sin(f * 0.4))
        hero.rotation_euler = (math.radians(-8), 0, 0)
    O["shoulder"].rotation_euler = (math.radians(arm_angle(f)), 0, 0)
    # materials
    for o, kind in O["parts"]:
        mat = O["mats"]["demon"] if (lvl999 and kind == "cloth") or (lvl999 and kind == "skin" and f > L999 + 6) \
            else O["mats"][kind]
        o.material_slots[0].material = mat
    nt = O["swordmat"].node_tree
    nt.nodes["Dark"].inputs[0].default_value = 0.0 if f < L50 or f >= RESET else 1.0
    crack = 0 if f < L50 - 1 or f >= RESET else (4.0 if f < L999 else 12.0)
    nt.nodes["Crack"].inputs[1].default_value = crack
    # horns / wings
    k = ease((f - L999 - 4) / 30) if lvl999 else 0.0
    for h in G["horns"]:
        h.scale = (max(k, 1e-3),) * 3
    kw = ease((f - L999 - 10) / 34) if lvl999 else 0.0
    for w, sx in G["wings"]:
        flap = 0.0
        for c in (SLASH - 10, AERIAL + 25):
            if c <= f < c + 16:
                flap = math.sin(math.pi * (f - c) / 16) * 40
        w.scale = (max(kw, 1e-3),) * 3
        w.rotation_euler = (0, 0, math.radians(sx * (-25 + flap)))
    bpy.context.view_layer.update()
    # aura particles rise from the blade + body
    lv = aura_level(f)
    sw = O["sword"].matrix_world
    for i, (o, ph, u, v, r) in enumerate(G["aura"]):
        if lv <= 0:
            o.hide_render = True
            continue
        o.hide_render = False
        life = 26 if lvl999 else 20
        age = ((f + ph * life) % life) / life
        cyc = int((f + ph * life) // life)
        rr = random.Random(i * 131 + cyc)
        if i % 2 == 0:
            src = sw @ Vector((rr.uniform(-0.12, 0.12), 0, -rr.uniform(0.0, 1.6)))
        else:
            src = Vector((rr.uniform(-0.35, 0.35), rr.uniform(-0.2, 0.2), rr.uniform(0.2, 1.8))) + hero.location
        rise = (1.2 if lvl999 else 0.7) * age * (1 + r)
        wob = 0.15 * math.sin(age * 9 + i)
        o.location = src + Vector((u * 0.25 * age + wob, v * 0.2 * age, rise))
        sz = (0.04 + 0.05 * r) * (1.3 if lvl999 else 1.0) * lv * (1 - age) ** 0.7
        o.scale = (sz * 0.5, sz * 0.5, sz * 2.4)
    # fireballs
    for k_, (b, h) in enumerate(zip(G["balls"], HITS)):
        st = h - 22
        hitp = Vector((0.2 * (k_ - 1), -1.4, 1.6))
        ball = b["ball"]
        for o in [ball] + b["trail"] + b["halves"] + [s for s, _ in b["sparks"]]:
            o.hide_render = True
        if st <= f < h:
            t = (f - st) / (h - st)
            ball.hide_render = False
            ball.location = b["start"].lerp(hitp, t)
            ball.scale = (1 + 0.15 * math.sin(f * 2),) * 3
            for j, tr in enumerate(b["trail"]):
                tj = max(0.0, t - (j + 1) * 0.035)
                tr.hide_render = False
                tr.location = b["start"].lerp(hitp, tj)
        elif h <= f < h + 24:
            a = (f - h) / 30
            if k_ == 0:            # knocked back into the sky
                ball.hide_render = False
                ball.location = hitp + Vector((-3, -6, 5)) * a * 2
            elif k_ == 2:          # cut in half
                for side, half in zip((-1, 1), b["halves"]):
                    half.hide_render = False
                    half.location = hitp + Vector((side * 3.5 * a, -4 * a, -2 * a * a))
                    half.rotation_euler = (0, side * a * 6, 0)
            for s, vel in b["sparks"]:  # anti-magic: spell dissolves into black/red flecks
                s.hide_render = False
                s.location = hitp + vel * a + Vector((0, 0, -3 * a * a))
                s.scale = (max(1e-3, 1 - a * 1.3),) * 3
    # lightning
    for i, bo in enumerate(G["bolts"]):
        bo.hide_render = not (lvl999 and f < AERIAL and random.Random(f * 17 + i).random() < 0.35)
        bo.location = hero.location
        bo.rotation_euler = (0, 0, random.Random(f * 3 + i).uniform(0, 6.28))
    # crater
    O["crater"].hide_render = not lvl999
    O["crater"].scale = (max(ease((f - L999) / 12), 1e-3),) * 2 + (1,)
    # giant slash + trench + debris + trees
    g = O["giant"]
    travel = (f - SLASH) / 26
    g.hide_render = not (SLASH <= f < SLASH + 30)
    for ch in g.children:
        ch.hide_render = g.hide_render
    g.location = (0, -1.5 - 70 * ease(travel) if travel < 1 else -71.5, 1.8)
    head_y = g.location.y if SLASH <= f < RESET else 0
    trench_len = max(0.01, -head_y - 1.0) if SLASH <= f < RESET else 0.01
    for o in [O["trench"]] + G["edges"]:
        o.hide_render = not (SLASH <= f < RESET)
        o.scale.y = trench_len
        o.location.y = -1.0 - trench_len / 2
    for o, home, vel, spin in G["rocks"]:
        if SLASH <= f < RESET and head_y < home.y:
            t0 = SLASH + 26 * clamp01((-home.y - 1.5) / 70) ** 0.5
            t = max(0.0, (f - t0) / 30)
            o.location = home + vel * t + Vector((0, 0, -9.8 * t * t))
            if o.location.z < -1:
                o.location.z = -1
            o.rotation_euler = Euler(spin * t)
        else:
            o.location, o.rotation_euler = home, (0, 0, 0)
    for root, side, sc in G["trees"]:
        if SLASH <= f < RESET and head_y < root.location.y:
            t0 = SLASH + 26 * clamp01(-root.location.y / 70) ** 0.5
            t = clamp01((f - t0) / 12)
            root.rotation_euler = (0, side * math.radians(80) * ease(t), 0)
        else:
            root.rotation_euler = (0, 0, 0)
    # lighting mood
    O["sun"].data.energy = 3.5 if not lvl999 else 1.2
    O["sun"].data.color = (1.0, 0.72, 0.5) if not lvl999 else (1.0, 0.35, 0.3)
    bg = O["world"].node_tree.nodes["Background"]
    bg.inputs[1].default_value = 1.0 if not lvl999 else 0.35
    O["redlight"].data.energy = 0 if f < L50 or f >= RESET else (150 if not lvl999 else 400)
    O["redlight"].location = hero.location + Vector((0, -0.8, 1.4))
    camera(scene, f)


SHAKE = None


def camera(scene, f):
    cam = scene.camera
    global SHAKE
    if SHAKE is None:
        SHAKE = bc.shake_offsets(N, [(L50, 0.05, 4, 2), (HITS[0], 0.05, 4, 2), (HITS[1], 0.05, 4, 2),
                                     (HITS[2], 0.05, 4, 2), (L999, 0.12, 25, 5), (L999 + 30, 0.06, 60, 2),
                                     (SLASH, 0.25, 12, 7), (SLASH + 12, 0.08, 40, 2), (AERIAL + 25, 0.04, 6, 1)],
                               seed=8)
    dx, dz, dr = SHAKE[f]
    if f < L50 or f >= RESET:
        pos, tgt, lens, roll = Vector((0.55, -5.6, 1.35)), Vector((0.35, 0, 1.1)), 35, 0
    elif f < L999:
        t = ease((f - L50) / (L999 - L50))
        a = math.radians(-60 + 100 * t)
        pos = Vector((math.sin(a) * 3.8, -math.cos(a) * 3.8, 0.35))
        tgt, lens, roll = Vector((0, 0, 1.35)), (30 if f < L50 + 3 else 22), 0
    elif f < SLASH:
        t = (f - L999) / (SLASH - L999)
        a = math.radians(200 + 360 * ease(t))
        r = 5.0 - 1.3 * t
        pos = Vector((math.sin(a) * r, -math.cos(a) * r, 0.3))
        tgt, lens, roll = Vector((0, 0, 1.7)), 24, 0
    elif f < AERIAL:
        t = ease((f - SLASH) / (AERIAL - SLASH))
        pos = Vector((1.3 + 1.2 * t, 4.0 + 5 * t, 2.3 + 1.6 * t))
        tgt, lens, roll = Vector((0, -16, 1.2)), 22 - 6 * t, -5
    else:
        t = ease((f - AERIAL) / (RESET - AERIAL))
        pos = Vector((3.0, 9 + 2 * t, 16 + 4 * t))
        tgt, lens, roll = Vector((0, -14, 0)), 20, 0
    cam.location = pos + Vector((dx, 0, dz))
    cam.data.lens = lens
    bc.look_at(cam, tgt + Vector((dx * 0.5, 0, dz * 0.5)), roll=roll + dr)


def build():
    s = bc.reset(N)
    bc.camera(lens=35)
    build_world()
    build_hero()
    build_fx()
    bpy.app.handlers.frame_change_pre.clear()
    bpy.app.handlers.frame_change_pre.append(update)
    s.frame_set(0)
    return s


if __name__ == "__main__":
    out = bc.out_dir("/tmp/short2")
    scene = build()
    bc.frame_range_arg(scene)
    bc.render(scene, out)
