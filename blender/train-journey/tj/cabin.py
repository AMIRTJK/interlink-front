"""Модель купе. Начало координат — пол под центром окна, +Y наружу, +X вправо по ходу камеры."""
import math, random
import bpy
import numpy as np
from mathutils import Vector, noise
from common import *

HW = 1.12            # полуширина купе
CEIL = 2.26
WIN_W, WIN_H, WIN_Z = 1.72, 0.98, 1.30   # проём окна: ширина, высота, центр по высоте
WIN_R = 0.10
TABLE_Z = 0.735
TABLE_W, TABLE_D = 0.80, 0.56
CAM_Y, CAM_Z = -2.30, 1.46
SHIFT = 0.092        # наклон кадра вниз без завала вертикалей
LENS = 24.0
OUT_W, OUT_H = 2560, 1440
REN_W, REN_H = 2624, 1476   # запас по краям под вибрацию вагона


def camera(s, overscan=True):
    cam = bpy.data.cameras.new("cam")
    k = OUT_W / REN_W if overscan else 1.0
    cam.lens, cam.sensor_width = LENS * k, 36
    cam.shift_y = -SHIFT * cam.lens / 36
    cam.clip_end = 60000
    o = add(bpy.data.objects.new("cam", cam))
    o.location, o.rotation_euler = (0, CAM_Y, CAM_Z), (math.pi / 2, 0, 0)
    cam.dof.use_dof = True
    cam.dof.focus_distance = 2.05
    cam.dof.aperture_fstop = 7.0
    s.camera = o
    return o


def materials():
    M = {}
    M["walnut"] = pbr("walnut", "american_walnut_veneer", 0.9, rot=(0, 0, 0), gamma=0.95, gain=2.1,
                      rough=(0.22, 0.48), bump=0.12, bump_dist=0.0006, Coat_Weight=0.35, Coat_Roughness=0.12)
    M["walnut_v"] = pbr("walnut_v", "american_walnut_veneer", 0.9, rot=(0, math.pi / 2, 0), gamma=0.95, gain=2.1,
                        rough=(0.22, 0.48), bump=0.12, bump_dist=0.0006, Coat_Weight=0.35, Coat_Roughness=0.12)
    M["table"] = pbr("table", "black_walnut_veneer_01", 0.75, rot=(0, 0, 0), gamma=0.95, gain=2.2,
                     rough=(0.22, 0.42), bump=0.10, bump_dist=0.0005, Coat_Weight=0.32, Coat_Roughness=0.12)
    M["cream"] = pbr("cream", "brown_leather", 0.35, tint=(0.62, 0.53, 0.42), tint_mode="TINT", gamma=0.25, gain=1.35,
                     rough=(0.45, 0.8), bump=0.22, bump_dist=0.0008)
    M["velvet"] = pbr("velvet", "velour_velvet", 0.42, tint=(0.040, 0.205, 0.210), tint_mode="TINT", gamma=0.5, gain=1.5,
                      rough=(0.6, 1.0), bump=0.35, bump_dist=0.0012, Sheen_Weight=0.85, Sheen_Roughness=0.35,
                      Sheen_Tint=(0.35, 0.75, 0.75, 1))
    M["leather"] = pbr("leather", "brown_leather", 0.30, tint=(0.42, 0.185, 0.075), tint_mode="TINT", gamma=0.45, gain=1.6,
                       rough=(0.35, 0.65), bump=0.4, bump_dist=0.001)
    M["leather_head"] = pbr("leather_head", "brown_leather", 0.30, tint=(0.60, 0.30, 0.13), tint_mode="TINT", gamma=0.40, gain=1.9,
                            rough=(0.40, 0.70), bump=0.4, bump_dist=0.001)
    M["linen"] = pbr("linen", "rough_linen", 0.22, tint=(0.92, 0.88, 0.80), gamma=0.75, gain=1.1,
                     rough=(0.75, 1.0), bump=0.5, bump_dist=0.0008, Sheen_Weight=0.2)
    M["linen_white"] = pbr("linen_white", "rough_linen", 0.16, tint=(0.95, 0.95, 0.93), gamma=0.35, gain=1.15,
                           rough=(0.8, 1.0), bump=0.4, bump_dist=0.0005)
    M["carpet"] = pbr("carpet", "poly_wool_herringbone", 0.35, tint=(0.25, 0.24, 0.24), bump=0.8, bump_dist=0.003)
    M["brass"] = principled("brass", (0.86, 0.62, 0.30), 0.24, 1.0, noise=(55, 0.08), bump=0.03, bump_scale=420)
    M["steel"] = principled("steel", (0.62, 0.62, 0.63), 0.30, 1.0, noise=(90, 0.08), bump=0.03, bump_scale=600)
    M["silver"] = principled("silver", (0.86, 0.83, 0.78), 0.17, 1.0, noise=(80, 0.07))
    M["alu"] = principled("alu", (0.36, 0.36, 0.37), 0.38, 1.0, noise=(40, 0.06))
    M["rubber"] = principled("rubber", (0.012, 0.012, 0.013), 0.62, noise=(120, 0.1))
    M["black"] = principled("black", (0.015, 0.015, 0.017), 0.35)
    M["white_paint"] = principled("white_paint", (0.74, 0.70, 0.63), 0.42, noise=(30, 0.08), bump=0.05, bump_scale=260)
    M["red"] = principled("red", (0.55, 0.018, 0.012), 0.3)
    M["glass"] = principled("glass", (1, 1, 1), 0.0, Transmission_Weight=1.0, IOR=1.47)
    M["pane"] = pane_material()
    return M


def pane_material():
    """Стекло окна: прозрачность + френелевское отражение салона (двойной стеклопакет)."""
    m, nt, b, out = new_mat("pane")
    N, L = nt.nodes, nt.links
    fr = N.new("ShaderNodeFresnel")
    fr.inputs[0].default_value = 1.52
    k = N.new("ShaderNodeMath")
    k.operation, k.inputs[1].default_value = "MULTIPLY", 1.7
    tr, gl, mx = N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeBsdfAnisotropic"), N.new("ShaderNodeMixShader")
    tr.inputs[0].default_value = (0.955, 0.972, 0.965, 1)
    gl.inputs["Roughness"].default_value = 0.0
    L.new(fr.outputs[0], k.inputs[0])
    L.new(k.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1])
    L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    return m


# ---------- оболочка ----------
def shell(M, C):
    big = [(-HW - .1, -0.05), (HW + .1, -0.05), (HW + .1, CEIL + .05), (-HW - .1, CEIL + .05)]
    hole = rrect(WIN_W + .10, WIN_H + .10, WIN_R + .04, cz=WIN_Z)
    ring_panel("wall_window", big, hole[::-1], 0.0, 0.09, M["cream"], C, 0.003)
    # ореховая рама, латунный кант, алюминий, уплотнитель
    ring_panel("frame_walnut", rrect(WIN_W + .20, WIN_H + .20, WIN_R + .08, cz=WIN_Z),
               rrect(WIN_W + .055, WIN_H + .055, WIN_R + .02, cz=WIN_Z)[::-1], -0.026, 0.01, M["walnut"], C, 0.007)
    ring_panel("frame_brass", rrect(WIN_W + .062, WIN_H + .062, WIN_R + .022, cz=WIN_Z),
               rrect(WIN_W + .040, WIN_H + .040, WIN_R + .014, cz=WIN_Z)[::-1], -0.020, 0.02, M["brass"], C, 0.0025)
    ring_panel("frame_reveal", rrect(WIN_W + .12, WIN_H + .12, WIN_R + .04, cz=WIN_Z),
               rrect(WIN_W + .030, WIN_H + .030, WIN_R + .010, cz=WIN_Z)[::-1], 0.004, 0.075, M["alu"], C, 0.003)
    ring_panel("gasket", rrect(WIN_W + .06, WIN_H + .06, WIN_R + .02, cz=WIN_Z),
               rrect(WIN_W, WIN_H, WIN_R, cz=WIN_Z)[::-1], 0.052, 0.098, M["rubber"], C, 0.004)
    ring_panel("outer_skin", big, rrect(WIN_W + .012, WIN_H + .012, WIN_R, cz=WIN_Z)[::-1], 0.095, 0.105, M["black"], C, 0.001)
    p = rrect(WIN_W + .05, WIN_H + .05, WIN_R, cz=WIN_Z)
    mesh_obj("pane", [(x, 0.074, z) for x, z in p], [tuple(range(len(p)))], M["pane"], C, smooth=False)

    # горизонтальные рейки и нижняя панель под окном
    lo = WIN_Z - WIN_H / 2 - .10
    box("wainscot", (2 * HW, .016, lo - .10), (0, -.006, (lo - .10) / 2 + .04), M["walnut"], C, .003)
    box("rail_low", (2 * HW, .030, .028), (0, -.012, lo - .045), M["walnut"], C, .006)
    box("rail_low_brass", (2 * HW, .006, .006), (0, -.029, lo - .045), M["brass"], C, .002)
    top = WIN_Z + WIN_H / 2 + .10
    box("panel_top", (2 * HW, .018, CEIL - top - .05), (0, -.006, (CEIL + top) / 2 + .03), M["walnut"], C, .003)
    box("cornice", (2 * HW, .045, .035), (0, -.02, top + .05), M["walnut"], C, .010)
    # решётка отопителя под столиком
    for i in range(26):
        box(f"grille{i}", (.012, .010, .22), (-.42 + i * .0336, -.018, .30), M["steel"], C, .002, seg=2)
    box("grille_back", (.92, .004, .24), (0, -.0155, .30), M["black"], C, 0)

    for sx in (-1, 1):
        x = sx * HW
        box(f"side_low{sx}", (.02, 3.2, 1.28), (x, -1.6, .64), M["walnut"], C, .002)
        box(f"side_up{sx}", (.02, 3.2, CEIL - 1.28), (x + sx * .004, -1.6, (CEIL + 1.28) / 2), M["cream"], C, .002)
        box(f"side_rail{sx}", (.040, 3.2, .034), (x - sx * .008, -1.6, 1.30), M["walnut"], C, .008)
        box(f"side_brass{sx}", (.005, 3.2, .006), (x - sx * .029, -1.6, 1.30), M["brass"], C, .002)
        for y in (-.62, -1.24, -1.86):
            box(f"stile{sx}{y}", (.012, .045, CEIL - 1.32), (x - sx * .010, y, (CEIL + 1.32) / 2), M["walnut_v"], C, .004)
    box("ceiling", (2 * HW + .2, 3.4, .03), (0, -1.6, CEIL + .015), M["white_paint"], C, .002)
    box("floor", (2 * HW + .2, 3.4, .03), (0, -1.6, -.015), M["carpet"], C, .002)
    box("back_wall", (2 * HW + .2, .03, CEIL), (0, -3.2, CEIL / 2), M["walnut"], C, .002)


# ---------- диваны ----------
def seat(M, C, sx):
    """Диван вдоль боковой стены; sx = -1 слева, +1 справа. Каналы простёжки идут вертикально."""
    L_, yc = 1.92, -1.06
    ch = 0.096

    def back_def(x, y, z):
        # x — толщина (к проходу отрицательно), y — вдоль дивана, z — высота
        if x < 0:
            t = min(1, max(0, (z + .37) / .10)) * min(1, max(0, (.37 - z) / .08))
            u = abs(math.sin(math.pi * (y + L_ / 2) / ch))
            x -= .020 * t * (u ** .45) - .006
            x -= .022 * math.exp(-((z + .16) / .17) ** 2)       # поясничный валик
            x += .0035 * noise.noise(Vector((y * 9, z * 7, 3.1 * sx)))
        return x, y, z

    rounded_box(f"back{sx}", (.15, L_, .76), .045, (sx * (HW - .115), yc, .86), M["velvet"], C,
                n=(6, 240, 40), deform=back_def if sx > 0 else (lambda x, y, z: (lambda r: (-r[0], r[1], r[2]))(back_def(-x, y, z))),
                rot=(0, sx * math.radians(8), 0))

    def cush_def(x, y, z):
        if z > 0:
            fx, fy = 1 - (abs(x) / .31) ** 4, 1 - (abs(((y + L_ / 2) % (L_ / 2)) - L_ / 4) / (L_ / 4)) ** 6
            z += .026 * max(fx, 0) * max(fy, 0)
            z += .006 * noise.noise(Vector((x * 5, y * 5, sx * 2.0))) + .0025 * noise.noise(Vector((x * 16, y * 13, 5)))
        return x, y, z

    rounded_box(f"cushion{sx}", (.62, L_, .17), .055, (sx * (HW - .36), yc, .425), M["velvet"], C, n=(40, 128, 10), deform=cush_def)
    # кант сиденья
    for dz in (.062, -.062):
        x = sx * (HW - .36 - .305)
        tube(f"pipe{sx}{dz}", [(x, yc - L_ / 2 + .05 + i * (L_ - .1) / 30, .425 + dz) for i in range(31)], .0052, M["leather"], C)
    box(f"base{sx}", (.56, L_ - .02, .30), (sx * (HW - .33), yc, .17), M["walnut"], C, .006)
    box(f"kick{sx}", (.50, L_ - .04, .05), (sx * (HW - .30), yc, .025), M["black"], C, .002)

    # подголовники с белыми салфетками
    for i, y in enumerate((-.52, -1.42)):
        def hd(x, yy, z, s=sx):
            b = .014 * (1 - (yy / .22) ** 4) * (1 - (z / .11) ** 4)
            return (x - s * b if x * s < 0 else x), yy, z + .004 * noise.noise(Vector((yy * 12, z * 9, i)))
        hx = sx * (HW - .150)
        rounded_box(f"head{sx}{i}", (.105, .46, .20), .045, (hx, y, 1.235), M["leather_head"], C, n=(8, 40, 20), deform=hd,
                    rot=(0, sx * math.radians(6), 0)).scale = (.74, 1, .94)
        cloth = antimacassar(f"cloth{sx}{i}", M["linen_white"], C, sx)
        cloth.location, cloth.scale = (hx, y, 1.235), (.74, 1, .94)
        cloth.rotation_euler = (0, sx * math.radians(6), 0)
        for dy in (-.14, .14):
            tube(f"hpost{sx}{i}{dy}", [(hx + sx * .03, y + dy, 1.10), (hx + sx * .03, y + dy, 1.20)], .006, M["steel"], C, smooth=False)

    # подлокотник у окна: кожа на ореховой опоре
    ax = sx * (HW - .33)
    rounded_box(f"arm{sx}", (.50, .085, .055), .024, (ax, -.105, .655), M["leather"], C, n=(40, 10, 8))
    box(f"arm_wood{sx}", (.46, .050, .032), (ax, -.105, .613), M["walnut"], C, .006)
    box(f"arm_leg{sx}", (.034, .040, .24), (sx * (HW - .545), -.105, .49), M["walnut"], C, .006)
    box(f"arm_cap{sx}", (.010, .055, .036), (sx * (HW - .565), -.105, .613), M["brass"], C, .003)


def antimacassar(name, mat, C, sx):
    """Салфетка: лента, огибающая подголовник, с мягкой волной и подшитым краем."""
    ny, nt = 60, 60
    v, uv, f = [], [], []
    w = .30
    for j in range(nt + 1):
        t = j / nt
        # путь: лицевая сторона снизу вверх, через верх, немного назад
        if t < .55:
            k = t / .55
            px, pz = -.0675 - .0115 * (1 - (2 * k * .9 - .9) ** 4), -.085 + .165 * k
        elif t < .82:
            a = (t - .55) / .27 * math.pi
            px, pz = -.0675 * math.cos(a), .080 + .034 * math.sin(a)
        else:
            k = (t - .82) / .18
            px, pz = .0675, .080 - .09 * k
        for i in range(ny + 1):
            y = -w / 2 + w * i / ny
            d = .0016 * math.sin(y * 70 + 2 * t) * (1 - t) + .0012 * noise.noise(Vector((y * 30, t * 9, sx)))
            v.append(((px - d) * sx, y, pz))
            uv.append((i / ny * w, t * .4))
    for j in range(nt):
        for i in range(ny):
            a = j * (ny + 1) + i
            f.append((a, a + 1, a + ny + 2, a + ny + 1))
    o = mesh_obj(name, v, f, mat, C, uvs=uv)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness = .0014
    return o


# ---------- столик ----------
def table(M, C):
    pts = [(TABLE_W / 2, .0), (-TABLE_W / 2, .0)]
    r = .11
    for a0, cx in ((180, -TABLE_W / 2 + r), (270, TABLE_W / 2 - r)):
        for i in range(17):
            a = math.radians(a0 + 90 * i / 16)
            pts.append((cx + r * math.cos(a), -TABLE_D + r + r * math.sin(a)))

    def slab(name, off, z, h, mat, bev):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions, cu.fill_mode, cu.extrude = "2D", "BOTH", h / 2 - bev
        cu.bevel_depth, cu.bevel_resolution, cu.offset = bev, 3, off - bev
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, (x, y) in enumerate(pts):
            sp.points[i].co = (x, y, 0, 1)
        sp.use_cyclic_u = True
        cu.materials.append(mat)
        o = add(bpy.data.objects.new(name, cu), C)
        o.location = (0, -.012, z)
        return o
    slab("table_top", 0, TABLE_Z - .016, .032, M["table"], .004)
    slab("table_edge", .0035, TABLE_Z - .017, .014, M["brass"], .002)
    slab("table_under", -.03, TABLE_Z - .045, .028, M["walnut"], .003)
    lathe("table_leg", [(.0, .0), (.17, .0), (.17, .008), (.05, .022), (.030, .05), (.030, .66), (.075, .69), (.0, .69)],
          M["brass"], C, (0, -.33, 0))


# ---------- шторы ----------
def curtain(M, C, sx, sway=0.0, lift=0.0):
    """Собранная льняная штора: складки сужаются к подхвату. sway/lift — деформации для невесомости."""
    nu, nv = 260, 150
    ztop, zbot, ztie = WIN_Z + WIN_H / 2 + .088, .80, 1.14
    v, f, uv = [], [], []
    folds = 7.5
    for j in range(nv + 1):
        t = j / nv
        z = ztop + (zbot - ztop) * t
        g = math.exp(-((z - ztie) / .16) ** 2)
        w = .235 * (1 - .60 * g) * (1 + .10 * math.exp(-((z - zbot) / .15) ** 2))
        cx = HW - .035 - w / 2
        amp = .021 * (1 - .35 * g) + .006 * (1 - t)
        for i in range(nu + 1):
            u = i / nu
            ph = 2 * math.pi * folds * u + .8 * math.sin(3 * u + 2.2 * t) + .55 * noise.noise(Vector((u * 4, t * 2.2, sx * 3)))
            y = -.066 - .010 * g + amp * math.sin(ph) + .003 * noise.noise(Vector((u * 22, t * 7, 9 * sx)))
            x = cx + w * (u - .5) + .007 * math.sin(2 * ph)
            zz = z
            if sway or lift:
                e = max(0.0, (t - .55) / .45) ** 1.6
                zz += lift * e * (.75 + .5 * noise.noise(Vector((u * 3, sway * .3, sx))))
                y -= lift * e * .55 * (1 + .6 * math.sin(3 * u + sway))
                x -= lift * e * .35 * math.sin(sway * .7 + 2 * u)
            v.append((sx * x, y, zz))
            uv.append((u * .9, t))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            f.append((a, a + 1, a + nu + 2, a + nu + 1))
    if M is None:                                          # только новые координаты для уже созданной шторы
        return v
    o = mesh_obj(f"curtain{sx}", v, f, M["curtain"], C, uvs=uv)
    return o


def pose_curtains(e, t):
    """e — доля невесомости 0..1: низ штор отрывается от стены и медленно колышется."""
    for sx in (-1, 1):
        v = curtain(None, None, sx, sway=1.15 * t + (0 if sx < 0 else 1.7), lift=.085 * e)
        o = bpy.data.objects[f"curtain{sx}"]
        o.data.vertices.foreach_set("co", np.asarray(v, np.float32).ravel())
        o.data.update()


def curtain_material():
    m = pbr("curtain", "rough_linen", 0.20, tint=(0.86, 0.79, 0.66), gamma=0.7, gain=1.1,
            rough=(0.8, 1.0), bump=0.5, bump_dist=0.0007, Sheen_Weight=0.15)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tl, mx = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeMixShader")
    tl.inputs[0].default_value = (.80, .70, .54, 1)
    mx.inputs[0].default_value = .32
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(tl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    return m


def curtains(M, C):
    M["curtain"] = curtain_material()
    zrod = WIN_Z + WIN_H / 2 + .098
    tube("rod", [(-HW + .03, -.066, zrod), (HW - .03, -.066, zrod)], .0095, M["brass"], C, smooth=False)
    for sx in (-1, 1):
        o = curtain(M, C, sx)
        o["float"] = 1
        for i in range(7):
            x = sx * (HW - .055 - i * .034)
            tube(f"ring{sx}{i}", [(x + .002 * math.sin(i), -.066 + .015 * math.cos(a), zrod - .004 + .015 * math.sin(a))
                                  for a in np.linspace(0, 2 * math.pi, 20, endpoint=False)], .0022, M["brass"], C, cyclic=True)
        lathe(f"finial{sx}", [(0, 0), (.013, .003), (.016, .010), (.011, .020), (.016, .026), (0, .034)], M["brass"], C,
              (sx * (HW - .035), -.066, zrod)).rotation_euler = (0, sx * math.pi / 2, 0)
        # подхват: кожаная лента и латунный крючок
        cx = HW - .035 - .235 * .40 / 2
        pts = [(sx * (cx + .064 * math.cos(a)), -.076 + .037 * math.sin(a), 1.14 + .010 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
        t = tube(f"tie{sx}", pts, .006, M["leather"], C, cyclic=True)
        t.data.bevel_mode = "ROUND"
        t.scale = (1, 1, 1)
        tube(f"tie_b{sx}", [(p[0], p[1], p[2] + .010) for p in pts], .006, M["leather"], C, cyclic=True)
        tube(f"tie_c{sx}", [(p[0], p[1], p[2] - .010) for p in pts], .006, M["leather"], C, cyclic=True)


# ---------- светильники, полка, мелочи ----------
def lamps(M, C, L):
    shade = principled("shade", (.90, .82, .66), .8, Transmission_Weight=0.0)
    nt = shade.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tl, mx = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeMixShader")
    tl.inputs[0].default_value = (.95, .82, .60, 1)
    mx.inputs[0].default_value = .62
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(tl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    for sx in (-1, 1):
        x, y, z = sx * (HW - .012), -.36, 1.60
        lathe(f"sc_plate{sx}", [(0, 0), (.036, 0), (.036, .006), (.028, .012), (.012, .016), (0, .016)], M["brass"], C,
              (x, y, z)).rotation_euler = (0, -sx * math.pi / 2, 0)
        ex = x - sx * .105
        tube(f"sc_arm{sx}", [(x, y, z), (x - sx * .045, y, z - .012), (x - sx * .10, y, z - .022), (ex, y, z + .008), (ex, y, z + .03)], .0055, M["brass"], C)
        lathe(f"sc_cup{sx}", [(0, .018), (.018, .020), (.022, .032), (.012, .036), (0, .036)], M["brass"], C, (ex, y, z))
        prof = [(.050 + .003 * math.cos(k), 0) for k in (0,)]
        lathe(f"sc_shade{sx}", [(.062, .040), (.058, .062), (.050, .092), (.043, .120), (.040, .138), (.0388, .138), (.0418, .120),
                                (.0488, .092), (.0568, .062), (.0608, .040)], shade, C, (ex, y, z), closed=True)
        for zz, rr in ((.040, .0622), (.138, .0402)):
            tube(f"sc_trim{sx}{zz}", [(ex + rr * math.cos(a), y + rr * math.sin(a), z + zz) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)],
                 .0016, M["brass"], C, cyclic=True)
        lathe(f"sc_bulb{sx}", [(0, .040), (.010, .044), (.017, .062), (.019, .076), (.014, .090), (0, .096)], L["bulb"], C, (ex, y, z))
        # багажная полка
        for yy in (-.10, -.75, -1.4):
            tube(f"rk_b{sx}{yy}", [(sx * HW, yy, 1.985), (sx * (HW - .20), yy, 1.965), (sx * (HW - .36), yy, 1.985), (sx * (HW - .375), yy, 2.03)],
                 .0075, M["brass"], C)
        for k in range(6):
            xx = sx * (HW - .05 - k * .062)
            tube(f"rk_r{sx}{k}", [(xx, -.05, 1.985 - .006 * math.sin(k)), (xx, -2.4, 1.985 - .006 * math.sin(k))], .0055, M["brass"], C, smooth=False)
        tube(f"rk_f{sx}", [(sx * (HW - .375), -.05, 2.03), (sx * (HW - .375), -2.4, 2.03)], .0085, M["brass"], C, smooth=False)
        # крючок для одежды
        for yy in (-.80,):
            box(f"hk{sx}{yy}", (.008, .022, .060), (sx * (HW - .016), yy, 1.62), M["brass"], C, .003)
            tube(f"hk2{sx}{yy}", [(sx * (HW - .018), yy, 1.61), (sx * (HW - .055), yy, 1.590), (sx * (HW - .070), yy, 1.612), (sx * (HW - .066), yy, 1.635)],
                 .0045, M["brass"], C)
    # потолочная линия света вдоль карниза (в кадр не попадает, даёт мягкую заливку)
    box("cove", (1.7, .03, .012), (0, -.55, CEIL - .02), L["cove"], C, 0)
    # аварийный молоток на стойке справа от окна
    hx, hz = .0, WIN_Z + WIN_H / 2 + .185
    box("hm_plate", (.150, .010, .052), (hx, -.022, hz), M["red"], C, .004)
    tube("hm_handle", [(hx - .058, -.036, hz), (hx + .040, -.036, hz)], .0065, M["red"], C, smooth=False)
    tube("hm_head", [(hx + .044, -.036, hz - .020), (hx + .044, -.036, hz + .020)], .0070, M["steel"], C, smooth=False)
    for dx in (-.03, .018):
        box(f"hm_clip{dx}", (.010, .022, .020), (hx + dx, -.030, hz), M["black"], C, .003)
    # таблички мест
    for sx in (-1, 1):
        box(f"num{sx}", (.052, .003, .030), (sx * .985, -.0175, WIN_Z + WIN_H / 2 + .185), M["brass"], C, .0012)


def light_mats():
    return {"bulb": emission("bulb", (1.0, .60, .27), 0.0), "cove": emission("cove", (1.0, .74, .48), 0.0)}


def build(s):
    C = collection("cabin")
    M = materials()
    L = light_mats()
    shell(M, C)
    for sx in (-1, 1):
        seat(M, C, sx)
    table(M, C)
    curtains(M, C)
    lamps(M, C, L)
    return M, L
