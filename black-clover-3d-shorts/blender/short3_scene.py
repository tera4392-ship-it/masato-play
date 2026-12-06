"""Short 3 — POV: you get Anti-Magic in real life (12 s, 360 frames).

Fully CG stand-in for the recommended live-action + camera-tracking version.
State is computed per frame in a frame-change handler.
    python3 short3_scene.py --out FRAMES_DIR --phone PHONE_FRAMES_DIR [--frames A B]
"""
import colorsys
import math
import os
import random
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bc  # noqa: E402

N = 360
BOOK, GRAB, FLY, PARK, TWIRL, PHONE, PC, DARK, BLACK, BACK = 12, 62, 92, 150, 210, 238, 270, 300, 330, 348
RED = (1.0, 0.02, 0.0)
O, G = {}, {}
PARKC = Vector((0, 300, 0))
HITS = (160, 176, 192)


def clamp01(t):
    return min(max(t, 0.0), 1.0)


ease = bc.ease


def img_seq_mat(name, folder, strength=1.5):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(os.path.join(folder, "0001.png"))
    img.source = "SEQUENCE"
    tex.image = img
    tex.image_user.frame_duration = N
    tex.image_user.frame_start = 0
    tex.image_user.use_auto_refresh = True
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[1].default_value = strength
    nt.links.new(tex.outputs[0], em.inputs[0])
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


# ------------------------------------------------------------------- the room
def build_room():
    wall = bc.mat_pbr("Wall", (0.42, 0.4, 0.45), rough=0.9)
    floor = bc.mat_pbr("Floor", (0.25, 0.16, 0.1), rough=0.5)
    bc.cube("Floor", (6, 6, 0.1), (0, 0.25, -0.05), floor)
    bc.cube("Ceil", (6, 6, 0.1), (0, 0.25, 2.85), wall)
    bc.cube("WallL", (0.1, 6, 2.9), (-2.6, 0.25, 1.4), wall)
    bc.cube("WallR", (0.1, 6, 2.9), (2.6, 0.25, 1.4), wall)
    bc.cube("WallB", (5.3, 0.1, 2.9), (0, -2.3, 1.4), wall)
    # front wall with a window hole (x -0.9..0.9, z 0.9..2.1)
    bc.cube("WallF1", (1.7, 0.1, 2.9), (-1.75, 2.6, 1.4), wall)
    bc.cube("WallF2", (1.7, 0.1, 2.9), (1.75, 2.6, 1.4), wall)
    bc.cube("WallF3", (1.8, 0.1, 0.9), (0, 2.6, 0.45), wall)
    bc.cube("WallF4", (1.8, 0.1, 0.75), (0, 2.6, 2.48), wall)
    frame_m = bc.mat_pbr("WinFrame", (0.9, 0.9, 0.9), rough=0.4)
    bc.cube("Sill", (1.9, 0.25, 0.06), (0, 2.55, 0.9), frame_m)
    # bed
    bc.cube("Bed", (1.6, 2.2, 0.5), (-1.6, -1.0, 0.25), bc.mat_pbr("BedFrame", (0.2, 0.13, 0.08)))
    bc.cube("Mattress", (1.5, 2.1, 0.22), (-1.6, -1.0, 0.6), bc.mat_pbr("Sheet", (0.2, 0.25, 0.45), rough=0.9),
            bevel=0.05)
    bc.cube("Pillow", (1.0, 0.45, 0.15), (-1.6, -1.85, 0.78), bc.mat_pbr("Pillow", (0.85, 0.85, 0.9)), bevel=0.05)
    # desk, gaming PC, monitor
    desk_m = bc.mat_pbr("Desk", (0.05, 0.05, 0.06), rough=0.4)
    bc.cube("Desk", (0.8, 1.8, 0.05), (2.15, 0.6, 0.75), desk_m)
    for dy in (-0.25, 1.45):
        bc.cube(f"DeskLeg{dy}", (0.7, 0.05, 0.75), (2.15, dy, 0.375), desk_m)
    case_m = bc.mat_pbr("Case", (0.03, 0.03, 0.035), rough=0.3, metal=0.5)
    bc.cube("PC", (0.5, 0.25, 0.55), (2.2, 1.3, 1.05), case_m, bevel=0.01)
    glass = bc.mat_pbr("PCGlass", (0.02, 0.02, 0.03), rough=0.05)
    bc.cube("PCGlass", (0.46, 0.01, 0.5), (2.2, 1.17, 1.05), glass)
    # RGB LED strips: hue cycles along the strip, each strip has its own "power"
    G["leds"] = []
    for i in range(16):
        y = 1.18
        z = 0.82 + i * 0.03
        mat = bc.mat_emit(f"LED{i}", (1, 0, 0), 6.0)
        o = bc.cube(f"LED{i}", (0.44, 0.012, 0.012), (2.2, y, z), mat)
        G["leds"].append((o, mat, i))
    for i in range(10):  # desk underglow
        mat = bc.mat_emit(f"Under{i}", (1, 0, 0), 5.0)
        o = bc.cube(f"Under{i}", (0.02, 0.16, 0.02), (1.78, -0.2 + i * 0.17, 0.72), mat)
        G["leds"].append((o, mat, 16 + i))
    mon_m = bc.mat_pbr("Monitor", (0.02, 0.02, 0.02), rough=0.3)
    bc.cube("MonitorBody", (0.05, 1.0, 0.6), (2.45, 0.45, 1.2), mon_m)
    bc.cube("MonitorStand", (0.05, 0.1, 0.4), (2.47, 0.45, 0.95), mon_m)
    scr = bpy.data.materials.new("MonScreen")
    nt = scr.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.1, 0.0, 0.4, 1)
    ramp.color_ramp.elements[1].color = (0.0, 0.8, 0.9, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    em = nt.nodes.new("ShaderNodeEmission")
    em.name = "Em"
    em.inputs[1].default_value = 2.0
    gl = nt.nodes.new("ShaderNodeBsdfGlossy")
    gl.inputs["Roughness"].default_value = 0.04
    gl.inputs["Color"].default_value = (0.5, 0.5, 0.5, 1)
    add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(ramp.outputs[0], em.inputs[0])
    nt.links.new(em.outputs[0], add.inputs[0])
    nt.links.new(gl.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs[0])
    O["monmat"] = scr
    O["monitor"] = bc.cube("MonScreen", (0.01, 0.94, 0.54), (2.42, 0.45, 1.2), scr)
    O["monline"] = bc.cube("MonLine", (0.012, 0.94, 0.008), (2.415, 0.45, 1.2), bc.mat_emit("CRT", (1, 1, 1), 20))
    # lamp + moon
    O["lamp"] = bc.light("Lamp", "POINT", 60, (1.0, 0.7, 0.4), (1.9, -0.1, 1.5), 0.15)
    bc.cylinder("LampShade", 0.12, 0.18, (1.9, -0.1, 1.5), bc.mat_emit("Shade", (1.0, 0.75, 0.45), 4), seg=16)
    O["ceil"] = bc.light("CeilLight", "AREA", 60, (1.0, 0.85, 0.7), (0, 0, 2.75), 1.2)
    O["ceil"].rotation_euler = (math.radians(180), 0, 0)
    O["moon"] = bc.light("Moon", "AREA", 160, (0.4, 0.5, 1.0), (0, 3.4, 2.0), 1.8, (0, 0, 0.8))


def build_city():
    win = bc.mat_emit("Windows", (1.0, 0.75, 0.4), 3.0)
    bldg = bc.mat_pbr("Bldg", (0.08, 0.08, 0.11), rough=0.7)
    ground = bc.mat_pbr("Street", (0.05, 0.05, 0.06), rough=0.9)
    bc.plane("CityGround", 600, 600, (0, 150, -12), mat=ground)
    rnd = random.Random(5)
    for gx in range(-8, 9):
        for gy in range(1, 22):
            if abs(gx) < 1:
                continue
            h = rnd.uniform(4, 26) * (1.4 if abs(gx) > 3 else 1.0)
            x, y = gx * 9 + rnd.uniform(-1.5, 1.5), 6 + gy * 9
            bc.cube(f"B{gx}_{gy}", (6, 6, h), (x, y, -12 + h / 2), bldg)
            for k in range(int(h // 3)):
                if rnd.random() < 0.55:
                    bc.cube(f"W{gx}_{gy}_{k}", (rnd.uniform(1, 4), 6.05, 0.6),
                            (x + rnd.uniform(-1, 1), y, -12 + 1.5 + k * 3), win)


def build_park():
    grass = bc.mat_pbr("Grass", (0.12, 0.3, 0.08), rough=0.9)
    bc.plane("Grass", 300, 300, PARKC, mat=grass)
    trunk = bc.mat_pbr("PTrunk", (0.15, 0.09, 0.05))
    leaf = bc.mat_pbr("PLeaf", (0.1, 0.32, 0.1))
    rnd = random.Random(8)
    for i in range(26):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(9, 30)
        p = PARKC + Vector((math.cos(a) * r, math.sin(a) * r, 0))
        bc.cylinder(f"PT{i}", 0.2, 2.4, p + Vector((0, 0, 1.2)), trunk, seg=8)
        bc.sphere(f"PL{i}", 1.6, p + Vector((0, 0, 3.4)), leaf, seg=12, rings=8)
    O["parksun"] = bc.light("ParkSun", "SUN", 0.0, (1.0, 0.9, 0.75))
    O["parksun"].rotation_euler = (math.radians(50), 0, math.radians(-30))
    # props: soccer ball, baseball (+halves), trash can
    ball_m = bc.mat_pbr("Soccer", (0.95, 0.95, 0.95), rough=0.5)
    O["soccer"] = bc.sphere("Soccer", 0.16, (0, 0, -50), ball_m, seg=16, rings=10)
    for k in range(10):  # black patches
        a = k * 2.4
        p = bc.sphere(f"Patch{k}", 0.05, (math.cos(a) * 0.14, math.sin(a) * 0.14, ((k % 3) - 1) * 0.08),
                      bc.mat_pbr("Patch", (0.02, 0.02, 0.02)), seg=8, rings=4)
        p.parent = O["soccer"]
    base_m = bc.mat_pbr("Baseball", (0.95, 0.93, 0.88), rough=0.6)
    O["baseball"] = bc.sphere("Baseball", 0.12, (0, 0, -50), base_m, seg=16, rings=10)
    G["bhalves"] = []
    for side in (-1, 1):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=0.12)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0),
                               plane_no=(side, 0, 0), clear_inner=True)
        bmesh.ops.holes_fill(bm, edges=bm.edges[:], sides=0)
        G["bhalves"].append(bc.mesh_obj(f"BHalf{side}", bm, base_m, smooth=True))
    can_m = bc.mat_pbr("Can", (0.25, 0.3, 0.3), rough=0.4, metal=0.7)
    O["can"] = bc.cylinder("Can", 0.3, 0.9, (0, 0, -50), can_m, seg=20)
    spark = bc.mat_emit("PSpark", RED, 4)
    blk = bc.mat_emit("PBlk", (0, 0, 0), 0)
    rnd = random.Random(12)
    G["sparks"] = [(bc.sphere(f"PS{i}", 0.03, (0, 0, -50), spark if i % 2 else blk, seg=6, rings=4),
                    Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.2, 1))).normalized()
                    * rnd.uniform(1.5, 4)) for i in range(24)]


# ------------------------------------------------------------ POV rig + magic
def build_pov(phone_dir):
    cam = bc.camera(lens=24)
    O["cam"] = cam
    skin = bc.mat_toon("PSkin", (0.95, 0.76, 0.62), (0.7, 0.5, 0.42))
    sleeve = bc.mat_toon("Sleeve", (0.15, 0.17, 0.22), (0.07, 0.08, 0.11))
    # right arm pivot in camera space (camera looks down -Z, +Y up, +X right)
    rp = bpy.data.objects.new("RPivot", None)
    bc.link(rp)
    rp.parent = cam
    O["rpivot"] = rp
    arm = bc.cylinder("RArm", 0.045, 1.0, (0, 0, 0), sleeve, seg=12)
    arm.parent = cam
    O["rarm"] = arm
    hand = bc.sphere("RHand", 0.055, (0, 0, 0), skin, scale=(1, 1.2, 0.9))
    hand.parent = rp
    # broad black sword held in the right hand, blade along -Z (away from viewer)
    sword_m = bc.mat_pbr("BlackBlade", (0.02, 0.02, 0.025), rough=0.25, metal=0.9,
                         emit=RED, emit_strength=0.0)
    O["swordmat"] = sword_m
    sw = bc.cube("Sword", (0.1, 0.015, 0.85), (0, 0, 0), sword_m)
    sw.parent = rp
    sw.location = (0, 0.03, -0.55)
    sw.rotation_euler = (math.radians(-90), 0, 0)
    O["sword"] = sw
    # left hand + phone
    lp = bpy.data.objects.new("LPivot", None)
    bc.link(lp)
    lp.parent = cam
    O["lpivot"] = lp
    larm = bc.cylinder("LArm", 0.045, 1.0, (0, 0, 0), sleeve, seg=12)
    larm.parent = cam
    O["larm"] = larm
    lh = bc.sphere("LHand", 0.06, (0, -0.02, 0), skin, scale=(1.1, 0.8, 1))
    lh.parent = lp
    phone = bc.cube("Phone", (0.075, 0.155, 0.009), (0, 0.06, 0.0), bc.mat_pbr("PhoneB", (0.02, 0.02, 0.02), metal=0.5))
    phone.parent = lp
    scr = bc.plane("PhoneScreen", 0.068, 0.145, (0, 0.06, 0.0048), mat=img_seq_mat("PhoneScr", phone_dir, 1.2))
    scr.parent = lp
    O["phone_light"] = bc.light("PhoneGlow", "AREA", 1.5, (0.7, 0.7, 1.0), (0, 0, 0), 0.1)
    O["phone_light"].parent = lp
    O["phone_light"].location = (0, 0.06, 0.1)
    # wings at the frame edges (camera space)
    wing_m = bc.mat_toon("PWing", (0.06, 0.05, 0.06), (0.0, 0.0, 0.0), rim=RED, rim_strength=2.5)
    G["wings"] = []
    for sx in (-1, 1):
        bm = bmesh.new()
        pts = [(0, 0, 0)] + [(sx * (0.25 + 0.5 * math.sin(math.radians(a))) * (1 if i % 2 == 0 else 0.8),
                              0.6 * math.cos(math.radians(a)), 0) for i, a in enumerate(range(10, 171, 26))]
        vs = [bm.verts.new(p) for p in pts]
        for i in range(1, len(vs) - 1):
            bm.faces.new((vs[0], vs[i], vs[i + 1]))
        w = bc.mesh_obj(f"PWing{sx}", bm, wing_m)
        w.parent = cam
        G["wings"].append((w, sx))
    # the POV owner's head, only visible in reflections (dark monitor at the end)
    face = bc.sphere("SelfFace", 0.12, (0, 0, 0), bc.mat_toon("FaceSkin", (0.6, 0.48, 0.42), (0.3, 0.24, 0.22)),
                     scale=(0.9, 1, 1.15))
    face.visible_camera = False
    face.parent = cam
    face.location = (0, 0.02, 0.13)
    sad = bc.mat_emit("SadEyes", (0.02, 0.02, 0.03), 1.0)
    for sx in (-1, 1):
        e = bc.cube(f"SadEye{sx}", (0.045, 0.012, 0.01), (sx * 0.042, 0.11, 0.025), sad)
        e.rotation_euler = (0, 0, sx * 0.4)
        e.parent = face
        e.visible_camera = False
    mouth = bc.cube("SadMouth", (0.05, 0.012, 0.008), (0, 0.105, -0.05), sad)
    mouth.parent = face
    mouth.visible_camera = False
    face.rotation_euler = (math.radians(-90), 0, 0)


def build_grimoire():
    root = bpy.data.objects.new("Grimoire", None)
    bc.link(root)
    O["book"] = root
    cover = bc.mat_pbr("Cover", (0.05, 0.045, 0.05), rough=0.35, metal=0.3, emit=RED, emit_strength=0.0)
    O["covermat"] = cover
    pages_m = bc.mat_pbr("Pages", (0.85, 0.8, 0.68), rough=0.8)
    bc.cube("BackCover", (0.36, 0.48, 0.03), (0, 0, 0), cover).parent = root
    bc.cube("Pages", (0.33, 0.45, 0.06), (0, 0, 0.045), pages_m).parent = root
    hinge = bpy.data.objects.new("Hinge", None)
    bc.link(hinge)
    hinge.parent = root
    hinge.location = (-0.18, 0, 0.08)
    O["hinge"] = hinge
    fc = bc.cube("FrontCover", (0.36, 0.48, 0.03), (0.18, 0, 0), cover)
    fc.parent = hinge
    emb = bc.mat_emit("Emblem", (0.9, 0.05, 0.02), 3.0)
    for k in range(5):  # five-leaf emblem
        a = math.radians(90 + k * 72)
        leaf = bc.sphere(f"Leaf{k}", 0.045, (0.18 + math.cos(a) * 0.06, math.sin(a) * 0.06, 0.018), emb,
                         seg=10, rings=6, scale=(1, 0.55, 0.3))
        leaf.rotation_euler = (0, 0, a)
        leaf.parent = hinge
    G["pages"] = []
    for k in range(6):
        p = bc.plane(f"Page{k}", 0.32, 0.44, (0.16, 0, 0), mat=pages_m)
        pv = bpy.data.objects.new(f"PagePivot{k}", None)
        bc.link(pv)
        pv.parent = root
        pv.location = (-0.165, 0, 0.08)
        p.parent = pv
        G["pages"].append(pv)
    # aura flecks around the book
    red = bc.mat_emit("GAuraR", RED, 3.0)
    blk = bc.mat_emit("GAuraB", (0, 0, 0), 0)
    rnd = random.Random(21)
    G["aura"] = []
    for i in range(70):
        o = bc.sphere(f"GA{i}", 1.0, (0, 0, -50), red if i % 3 else blk, seg=8, rings=5)
        G["aura"].append((o, rnd.random(), rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.random()))
    lm = bc.mat_emit("RoomBolt", RED, 4.0)
    G["bolts"] = []
    for i in range(12):
        s = Vector((rnd.uniform(-2, 2), rnd.uniform(-1.5, 2.2), rnd.uniform(0.3, 2.6)))
        e = s + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        G["bolts"].append(bc.bolt(f"RB{i}", s, e, lm, thick=0.008, jag=0.25, rnd=rnd))


# ------------------------------------------------------------------ per frame
def hide_tree(obj, flag):
    obj.hide_render = flag
    for ch in obj.children_recursive:
        ch.hide_render = flag


def aim_arm(arm, shoulder, hand, hidden):
    """Stretch a unit-length cylinder (camera space) from shoulder to hand."""
    arm.hide_render = hidden
    d = hand - shoulder
    arm.location = (shoulder + hand) / 2
    arm.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    arm.scale = (1, 1, d.length)


def cam_state(f):
    """(position, look target, lens, roll) per phase."""
    if f < BOOK + 8 or f >= BACK:
        g = f if f < BACK else 0
        return (Vector((-1.4, -1.0, 1.25)), Vector((-1.25, -0.6, 0.2 + 0.01 * math.sin(g * 0.2))), 24, 0)
    if f < FLY:
        t = ease((f - BOOK - 8) / 22)
        tgt = Vector((-1.25, -0.6, 0.2)).lerp(Vector((-1.25, 0.2, 1.25)), t)
        return (Vector((-1.4, -1.0, 1.25)), tgt, 24, 0)
    if f < PARK:
        t = (f - FLY) / (PARK - FLY)
        path = [Vector((-1.4, -1.0, 1.3)), Vector((0, 1.6, 1.5)), Vector((0, 4.5, 2.2)),
                Vector((0, 25, 16)), Vector((4, 70, 26))]
        u = ease(t) * (len(path) - 1)
        i = min(int(u), len(path) - 2)
        pos = path[i].lerp(path[i + 1], u - i)
        tgt = pos + Vector((0, 6, -0.5 - 1.5 * t))
        return pos, tgt, 22, 8 * math.sin(t * 6)
    if f < PHONE:
        pos = PARKC + Vector((0, 0, 1.6))
        yaw = 0.0
        for i, h in enumerate(HITS):          # whip-pan to each incoming prop
            side = (-1, 1, -1)[i]
            if h - 14 <= f < h + 2:
                yaw = side * 35 * ease((f - h + 14) / 5)
            elif h + 2 <= f < h + 8:
                yaw = side * 35 * (1 - ease((f - h - 2) / 6))
        if f >= TWIRL:                        # satisfied nod
            pitch = 0.15 * math.sin((f - TWIRL) / 28 * 4 * math.pi)
        else:
            pitch = 0
        if f < PARK + 6:
            pos = pos + Vector((0, 0, 3.0 * (1 - ease((f - PARK) / 6))))
        y = math.radians(yaw)
        tgt = pos + Vector((math.sin(y) * 5, math.cos(y) * 5, -0.3 + pitch * 5))
        return pos, tgt, 24, 0
    if f < PC:
        pos = PARKC + Vector((0, 0, 1.6))
        return pos, pos + Vector((0, 0.6, -1.2)), 30, 0
    pos = Vector((1.3, 0.45, 1.3))
    return pos, Vector((2.45, 1.0 if f < DARK else 0.45, 1.1)), 20 if f < DARK else 30, 0


def update(scene, *_):
    f = scene.frame_current
    cam = O["cam"]
    pos, tgt, lens, roll = cam_state(f)
    sh = SHAKE[f]
    cam.location = pos + Vector((sh[0], 0, sh[1]))
    cam.data.lens = lens
    bc.look_at(cam, tgt, roll=roll + sh[2])
    has_power = BOOK <= f < BACK
    # hands
    rp, lp = O["rpivot"], O["lpivot"]
    if not has_power or f >= DARK:
        rp.location = (0.35, -0.5, 0.3)          # parked out of frame
        rp.hide_render = True
    else:
        rp.hide_render = False
        if f < GRAB:
            k = 0.0
        else:
            k = ease((f - GRAB) / 12)
        rest = Vector((0.18, -0.2, -0.45))
        if f < FLY:
            reach = Vector((0.02, -0.12, -0.75)).lerp(Vector((0.05, -0.05, -0.5)), ease((f - GRAB - 10) / 18))
            rp.location = rest.lerp(reach, k)
            rp.rotation_euler = (math.radians(20 - 60 * ease((f - GRAB - 8) / 20)), 0, 0)
        elif f < PARK:
            rp.location = rest
            rp.rotation_euler = (math.radians(-20), math.radians(-20), 0)
        elif f < PHONE:
            swing = 0.0
            for h in HITS:
                if h - 4 <= f < h + 6:
                    swing = math.sin(math.pi * clamp01((f - h + 4) / 10))
            rp.location = rest + Vector((-0.12 * swing, 0.05 * swing, 0))
            twirl = 0.0
            if TWIRL <= f < TWIRL + 20:
                twirl = (f - TWIRL) / 20 * 2 * math.pi
            rp.rotation_euler = (math.radians(-20 - 50 * swing), math.radians(-20 + 70 * swing), twirl)
        elif f < PC:
            rp.location = Vector((0.2, -0.28, -0.5))
            rp.rotation_euler = (math.radians(-10), math.radians(-30), 0)
        else:                                       # reaching for the PC case
            bpy.context.view_layer.update()
            touch = O["cam"].matrix_world.inverted() @ Vector((2.0, 1.15, 1.0))
            rp.location = Vector((0.15, -0.22, -0.5)).lerp(touch, 0.85 * ease((f - PC) / 8))
            rp.rotation_euler = (math.radians(-30), math.radians(-40), 0)
    O["swordmat"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = \
        (0.15 + 0.1 * math.sin(f * 0.8)) if has_power and f >= GRAB else 0.0
    hide_tree(rp, rp.hide_render)
    aim_arm(O["rarm"], Vector((0.32, -0.5, 0.15)), Vector(rp.location), rp.hide_render)
    O["sword"].hide_render = not (GRAB - 18 <= f < DARK) or rp.hide_render
    if GRAB - 18 <= f < GRAB + 6:
        O["sword"].hide_render = True      # sword is still inside the book
    # left hand with phone: visible in the bed shot, the park phone check, and the loop tail
    phone_on = f < BOOK + 10 or PHONE - 4 <= f < PC or f >= BACK
    lp.hide_render = not phone_on
    hide_tree(lp, lp.hide_render)
    if phone_on:
        if PHONE - 4 <= f < PC:
            lp.location = Vector((-0.05, -0.55, -0.6)).lerp(Vector((-0.02, -0.08, -0.38)), ease((f - PHONE + 4) / 8))
        else:
            lp.location = (-0.02, -0.1, -0.36)
        lp.rotation_euler = (math.radians(58), 0, math.radians(6))
    aim_arm(O["larm"], Vector((-0.3, -0.5, 0.15)), Vector(lp.location), lp.hide_render)
    # grimoire
    book = O["book"]
    vis = BOOK <= f < FLY + 30 or (DARK <= f < BLACK - 5)
    book.hide_render = not vis
    for ch in book.children_recursive:
        ch.hide_render = book.hide_render
    if BOOK <= f < FLY + 30:
        pop = ease((f - BOOK) / 6)
        float_ = 0.05 * math.sin(f * 0.15)
        if f < FLY:
            book.location = Vector((-1.25, 0.25, 1.15 + float_))
        else:   # follows the flyer for a moment, then falls behind
            book.location = cam.location + Vector((-0.7, 1.2 - (f - FLY) * 0.15, -0.3))
        book.rotation_euler = (math.radians(70), 0, math.radians(8))
        book.scale = (max(pop, 1e-3),) * 3
        O["hinge"].rotation_euler = (0, math.radians(-170 * ease((f - BOOK - 4) / 10)), 0)
        for k, pv in enumerate(G["pages"]):
            ph = clamp01((f - BOOK - 10 - k * 4) / 8)
            pv.rotation_euler = (0, math.radians(-165 * ease(ph) * (1 if k < 5 else 0.5)), 0)
    elif DARK <= f < BLACK - 5:   # in the dark room the book closes and vanishes
        k = ease((f - DARK) / 12)
        book.location = Vector((1.9, 0.0, 1.35))
        book.rotation_euler = (math.radians(75), 0, math.radians(-80))
        O["hinge"].rotation_euler = (0, math.radians(-170 * (1 - k)), 0)
        for pv in G["pages"]:
            pv.rotation_euler = (0, math.radians(-160 * (1 - k)), 0)
        book.scale = (max(1e-3, 1 - ease((f - DARK - 14) / 12)),) * 3
    O["covermat"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = \
        0.04 if has_power and f < DARK else 0.0
    # aura flecks: around the book first, then around the sword
    bpy.context.view_layer.update()
    sw_m = O["sword"].matrix_world
    for i, (o, ph, u, v, r) in enumerate(G["aura"]):
        on = has_power and f < DARK and not (f < BOOK + 3)
        o.hide_render = not on
        if not on:
            continue
        life = 22
        age = ((f + ph * life) % life) / life
        rr = random.Random(i * 7 + int((f + ph * life) // life))
        if f < GRAB + 6:
            src = book.location + Vector((rr.uniform(-0.25, 0.25), rr.uniform(-0.25, 0.25), rr.uniform(-0.1, 0.1)))
        else:
            src = sw_m @ Vector((rr.uniform(-0.07, 0.07), 0, rr.uniform(-0.5, 0.5)))
        o.location = src + Vector((u * 0.12 * age, v * 0.12 * age, 0.4 * age * (1 + r)))
        sz = (0.012 + 0.014 * r) * (1 - age) ** 0.7
        o.scale = (sz, sz, sz * 2.5)
    for i, b in enumerate(G["bolts"]):
        b.hide_render = not (GRAB - 6 <= f < FLY and random.Random(f * 13 + i).random() < 0.3)
    # wings in the corners while flying / in the park
    for w, sx in G["wings"]:
        on = FLY <= f < PHONE
        w.hide_render = not on
        flap = math.sin(f * 0.45) * 0.12
        w.location = (sx * 0.38, -0.25 + flap, -0.55)
        w.rotation_euler = (math.radians(-10), 0, sx * (0.3 + flap))
        w.scale = (max(1e-3, ease((f - FLY) / 8)),) * 3
    # park props
    props(f)
    # room power: LEDs, monitor, lamp
    leds_and_screen(f)
    park = PARK <= f < PC
    O["parksun"].data.energy = 3.0 if park else 0.0
    bg = bpy.context.scene.world.node_tree.nodes["Background"]
    if park:
        bg.inputs[0].default_value = (0.35, 0.55, 0.95, 1)
        bg.inputs[1].default_value = 1.0
    elif FLY <= f < PARK:
        bg.inputs[0].default_value = (0.05, 0.06, 0.16, 1)
        bg.inputs[1].default_value = 1.0
    else:
        bg.inputs[0].default_value = (0.003, 0.004, 0.01, 1)
        bg.inputs[1].default_value = 1.0


def props(f):
    for o in (O["soccer"], O["baseball"], O["can"], *G["bhalves"]):
        o.hide_render = True
        for ch in o.children:
            ch.hide_render = True
    for s, _ in G["sparks"]:
        s.hide_render = True
    eye = PARKC + Vector((0, 0, 1.6))
    sides = (-1, 1, -1)
    for i, h in enumerate(HITS):
        yaw = math.radians(sides[i] * 35)
        fwd = Vector((math.sin(yaw), math.cos(yaw), 0))
        hitp = eye + fwd * 1.2 + Vector((0, 0, -0.35))
        start = eye + fwd * 14 + Vector((0, 0, 1.5 if i < 2 else -1.25))
        obj = (O["soccer"], O["baseball"], O["can"])[i]
        if h - 14 <= f < h:
            t = (f - h + 14) / 14
            obj.hide_render = False
            for ch in obj.children:
                ch.hide_render = False
            p = start.lerp(hitp, t)
            if i == 2:      # trash can tumbles along the ground
                p.z = PARKC.z + 0.3
                obj.rotation_euler = (math.radians(90), 0, t * 8)
            obj.location = p
        elif h <= f < h + 22:
            a = (f - h) / 30
            if i == 0:
                obj.hide_render = False
                for ch in obj.children:
                    ch.hide_render = False
                obj.location = hitp + (fwd * 10 + Vector((sides[i] * 4, 0, 9))) * a
            elif i == 1:
                for sd, half in zip((-1, 1), G["bhalves"]):
                    half.hide_render = False
                    half.location = hitp + Vector((sd * 2.5 * a, 1.5 * a, -1.5 * a * a))
                    half.rotation_euler = (0, sd * a * 7, 0)
            else:
                obj.hide_render = False
                obj.location = hitp + (fwd * 9 + Vector((0, 0, 6))) * a + Vector((0, 0, -0.3))
                obj.rotation_euler = (a * 12, a * 5, 0)
            for s, vel in G["sparks"]:
                s.hide_render = False
                s.location = hitp + vel * a * 0.7
                s.scale = (max(1e-3, 1 - a * 1.4),) * 3


def leds_and_screen(f):
    touch = Vector((2.2, 1.17, 1.05))
    power_t = f - (PC + 6)
    for o, mat, i in G["leds"]:
        hue = (f * 0.02 + i * 0.06) % 1.0
        r, g, b = colorsys.hsv_to_rgb(hue, 1.0, 1.0)
        d = (o.location - touch).length
        off = PC + 6 <= f < BACK and power_t > d * 14
        pre = PC + 6 <= f < BACK and 0 <= power_t - d * 14 < 1.5   # one-frame surge before dying
        em = mat.node_tree.nodes["Emission"]
        em.inputs[0].default_value = (r, g, b, 1)
        em.inputs[1].default_value = 0.0 if off and not pre else (14.0 if pre else 5.0)
    # monitor: CRT-style collapse to a line, then a dot, then off
    mon, line = O["monitor"], O["monline"]
    em = O["monmat"].node_tree.nodes["Em"]
    t = f - (PC + 10)
    if f < PC + 10 or f >= BACK:
        mon.scale = (1, 1, 1)
        em.inputs[1].default_value = 2.0
        line.hide_render = True
    elif t < 4:
        mon.scale = (1, 1, max(0.02, 1 - t / 4))
        em.inputs[1].default_value = 2.0 + t * 2
        line.hide_render = True
    elif t < 9:
        mon.scale = (1, 1, 0.01)
        em.inputs[1].default_value = 0.0
        line.hide_render = False
        line.scale = (1, max(0.01, 1 - (t - 4) / 5), 1)
    else:
        mon.scale = (1, 1, 1)
        em.inputs[1].default_value = 0.0
        line.hide_render = True
    lights_on = f < PC + 22 or f >= BACK
    O["lamp"].data.energy = 60 if lights_on else 0
    O["ceil"].data.energy = 60 if lights_on else 0
    shade = bpy.data.objects["LampShade"]
    shade.hide_render = not lights_on
    O["moon"].data.energy = 160 if lights_on else 45


SHAKE = bc.shake_offsets(N, [(GRAB + 18, 0.05, 6, 3), (FLY, 0.04, 30, 3), (PARK + 5, 0.08, 6, 2),
                             (HITS[0], 0.04, 4, 2), (HITS[1], 0.04, 4, 2), (HITS[2], 0.05, 5, 2),
                             (PC + 22, 0.01, 2, 0.5), (0, 0.004, 1e9, 0.2)], seed=3)


def build(phone_dir):
    s = bc.reset(N)
    bc.world((0.003, 0.004, 0.01), 1.0)
    build_room()
    build_city()
    build_park()
    build_pov(phone_dir)
    build_grimoire()
    bpy.app.handlers.frame_change_pre.clear()
    bpy.app.handlers.frame_change_pre.append(update)
    s.frame_set(0)
    return s


if __name__ == "__main__":
    out = bc.out_dir("/tmp/short3")
    phone = sys.argv[sys.argv.index("--phone") + 1]
    scene = build(phone)
    bc.frame_range_arg(scene)
    bc.render(scene, out)
