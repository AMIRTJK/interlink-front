"""Лагуна с парящими скалами: расстановка массивов, растительности, водопадов, друз и пылинок. Ночь, лунный свет."""
from world import *
import isle_bake
import isle_falls
import isle_flora as fl
import isle_mats as im

F0, F1 = 2400, 3500
WZ = isle_falls.WZ
DEPTH = (2.29, 1.78, 2.0, 1.95, 1.75, .97)                   # сколько формы уходит ниже её нуля, в радиусах

# парящие массивы: форма, x, y, просвет под ними, радиус, поворот (град), вытянутость, ширины струй
FLOAT = [
    (1, 2590, 560, 20, 36, 20, 1.0, (2.6, 1.8)), (5, 2622, 330, 27, 12, 80, 1.0, ()), (0, 2700, 440, 12, 25, 200, 1.0, (2.0,)),
    (4, 2800, 800, 42, 60, 10, 1.0, (3.6, 2.6)), (2, 2752, 285, 13, 12, 150, 1.0, (1.1,)), (3, 2893, 510, 12, 33, -12, 1.0, (2.4, 1.6)),
    (5, 2850, 215, 12, 7, 200, 1.1, ()), (0, 2985, 690, 26, 37, 75, 1.0, (2.8,)), (1, 3052, 410, 24, 21, 160, 1.05, (1.8, 1.3)),
    (2, 2935, 330, 40, 9, 40, 1.0, ()), (5, 2990, 250, 30, 6, 10, 1.0, ()),
    # видны после отрыва от воды, с высоты
    (2, 3062, 560, 105, 34, 250, 1.0, (2.8,)), (4, 3118, 345, 120, 25, 190, 1.0, (2.2, 1.6)), (1, 3178, 720, 150, 50, -30, 1.0, (3.4, 2.8, 2.0)),
    (3, 3205, 440, 195, 28, 170, 1.0, (2.4,)), (0, 3262, 590, 240, 36, 20, 1.0, (3.0, 2.2)), (5, 3125, 235, 165, 9, 120, 1.0, ()),
    (2, 3300, 840, 250, 56, 100, 1.0, (4.0,)), (4, 3262, 330, 300, 17, 60, 1.0, (1.6,)), (5, 3196, 270, 262, 8, 300, 1.0, ()),
    # дальние громады в дымке
    (1, 2860, 1520, 70, 100, 100, 1.0, (6.0,)), (0, 3110, 1950, 80, 105, 30, 1.0, ()), (4, 3330, 1600, 160, 115, 220, 1.0, (7.0,)),
    (2, 3620, 1750, 230, 95, 0, 1.0, (6.0,)), (3, 3480, 2450, 150, 150, 5, 1.0, ()), (1, 3950, 2500, 320, 150, 250, 1.0, ()),
]
# стоящие в воде: форма, x, y, радиус, поворот, вытянутость
STACK = [
    (7, 2505, 205, 12, 30, 1.0), (6, 2618, 170, 6.5, 100, 1.0), (8, 2712, 262, 17, 12, 1.0), (7, 2782, 158, 7, 200, 1.0), (6, 2838, 345, 22, 40, 1.05),
    (7, 2912, 200, 12, 80, 1.0), (8, 3000, 285, 19, 170, 1.0), (6, 3068, 190, 9, 220, 1.0), (7, 3085, 450, 34, 10, 1.0), (6, 2655, 650, 40, 300, 1.0),
    (7, 2478, 430, 24, 150, 1.0), (8, 2945, 800, 48, 25, 1.0), (6, 3170, 640, 42, 120, 1.0), (8, 3230, 380, 24, 60, 1.0), (6, 2560, 900, 46, 60, 1.0),
    (7, 2770, 560, 26, 260, 1.0),
]


def far_karst():
    """Дальняя гряда: те же массивы в сотни метров высотой, тающие в тумане до самого горизонта."""
    rng = np.random.default_rng(64)
    out = []
    for y0, y1, n, r0, r1 in ((1150, 1700, 12, 45, 95), (2000, 3000, 14, 90, 190), (3600, 5200, 16, 170, 330), (6500, 9000, 16, 300, 620)):
        for _ in range(n):
            y, r = rng.uniform(y0, y1), rng.uniform(r0, r1)
            a = 2232 + .287 * y + 1.35 * r                   # раньше t = 46 с дальний план ещё принадлежит городу
            x = rng.uniform(a, max(a + 300, 3260 + .30 * y))
            out.append((int(rng.choice((6, 7, 8, 7))), x, y, WZ - .02 * r, r, rng.uniform(0, 6.28), rng.uniform(.75, 1.35)))
    return out


def ridge():
    """Низкая гряда у горизонта. Видна и из города, поэтому строится раньше остальной лагуны."""
    rng = np.random.default_rng(65)
    out = []
    for _ in range(34):
        y, r = rng.uniform(1750, 2750), rng.uniform(45, 105)
        x = rng.uniform(1500 + .287 * y + 1.4 * r, 3350)
        out.append((7, x, y, WZ - .05 * r, r, rng.uniform(0, 6.28), rng.uniform(.55, 1.05)))
    return out


def layout():
    fl_ = [(a, x, y, WZ + b + DEPTH[a] * r * sz, r, math.radians(rz), sz) for a, x, y, b, r, rz, sz, _ in FLOAT]
    st = [(a, x, y, WZ, r, math.radians(rz), sz) for a, x, y, r, rz, sz in STACK]
    return fl_, st


def to_world(p, isle):
    a, x, y, z, R, rz, sz = isle
    c, s = math.cos(rz), math.sin(rz)
    return np.stack([x + R * (p[:, 0] * c - p[:, 1] * s), y + R * (p[:, 0] * s + p[:, 1] * c), z + R * sz * p[:, 2]], -1)


def thin(p, cell, rng):
    """Не больше одной точки в кубике cell: равномерная посадка без слипания."""
    if not len(p):
        return np.zeros(0, int)
    o = rng.permutation(len(p))
    k = np.floor(p[o] / cell).astype(np.int64)
    _, i = np.unique(k[:, 0] * 73856093 ^ k[:, 1] * 19349663 ^ k[:, 2] * 83492791, return_index=True)
    return np.sort(o[i])


def plant(C, isles, gem_at):
    """Деревья, подлесок, трава, лианы и корни по точкам, найденным на готовых массивах."""
    flora, ix = fl.trees()
    vines, vi, ri = fl.vines()
    A, B = [], []                                            # (точки, повороты, масштабы, номера)
    glow = []
    for q, isle in enumerate(isles):
        rng = np.random.default_rng(7000 + q)
        a, x, y, z, R, rz, sz = isle
        d = isle_bake.load()[f"pts{a}"].astype(float)
        P, nz, up, dn = to_world(d[:, :3], isle), d[:, 5], d[:, 6], d[:, 7]
        dry = P[:, 2] > WZ + 1.2
        if y < 700:                                          # друзы должны быть видны, а не тонуть в кустах
            dry &= np.min(np.linalg.norm(P[:, None] - (gem_at[None, :, :3] + [0, -.6, .3]), axis=2) - 1.25 * gem_at[None, :, 3], axis=1) > 0
        # деревья: гуще на вершинах, реже на уступах; мельче к кромке
        top = np.flatnonzero((nz > .50) & (up > .25) & dry)
        big = np.clip(R / 34, .42, 1.35)
        s0 = np.clip(3.0 * big, 1.9, 9 if R < 70 else 8)
        k = top[thin(P[top], s0, rng)]
        gap = tr.fbm(P[k, 0] / (.42 * R) + q, P[k, 1] / (.42 * R), 3, 300 + q)      # прогалины, где видна скала
        k = k[rng.random(len(k)) < np.clip(.62 + 1.6 * gap, .08, .95)]
        n = len(k)
        hs = big * rng.lognormal(.16, .42, n) * (1 + .3 * (d[k, 2] > .1)) * (1 if R < 70 else 1.15)
        t = rng.choice(ix["tree"], n)
        hs = np.minimum(hs, 2.0 * big)
        A.append((P[k] - [0, 0, .15], np.stack([rng.normal(0, .10, n), rng.normal(0, .10, n), rng.uniform(0, 6.28, n)], -1), hs, t))
        if len(k) and y < 480:
            m = k[rng.random(n) < .025]
            glow.append(P[m] + np.stack([rng.normal(0, 1.2, len(m)), rng.normal(-1, 1, len(m)), rng.uniform(1.0, 4.5, len(m))], -1))
        if R > 70:
            continue
        sh = np.flatnonzero((nz > .30) & (up > .10) & dry)
        k = sh[thin(P[sh], np.clip(1.9 * big, 1.0, 3.2), rng)]
        n = len(k)
        A.append((P[k] - [0, 0, .08], np.stack([rng.normal(0, .25, n), rng.normal(0, .25, n), rng.uniform(0, 6.28, n)], -1), big * rng.uniform(.7, 1.9, n), rng.choice(ix["bush"], n)))
        if y < 480:                                          # пучки травы свешиваются с кромок — заметны только на ближних
            k = sh[thin(P[sh], .8, rng)]; n = len(k)
            A.append((P[k], np.stack([rng.normal(0, .4, n), rng.normal(0, .4, n), rng.uniform(0, 6.28, n)], -1), rng.uniform(1.6, 3.6, n) * min(big, 1), rng.choice(ix["grass"], n)))
        # лианы от верхних кромок и карнизов, корни — с нижних сторон
        v = np.flatnonzero((nz < .45) & (nz > -.55) & (dn > .14) & (d[:, 2] > (-.9 if a < 6 else .18)))
        k = v[thin(P[v], np.clip(2.6 * big, 1.4, 5), rng)]
        k = k[rng.random(len(k)) < .62]; n = len(k)
        L = np.minimum(rng.lognormal(-1.55, .50, n), .8 * dn[k]) * R
        L = np.clip(L, .8, 26)
        w = np.clip(L * .55, 1.4, 6.5)
        B.append((P[k], np.stack([np.zeros(n), np.zeros(n), rng.uniform(-.5, .5, n)], -1), np.stack([w, w, L], -1), rng.choice(vi, n)))
        if a < 6:
            v = np.flatnonzero((nz < -.30) & (dn > .3))
            k = v[thin(P[v], np.clip(3.4 * big, 2, 6), rng)]; n = len(k)
            L = np.clip(rng.lognormal(-1.35, .45, n) * R, 1.2, 24)
            w = np.clip(L * .8, 1.5, 11)
            B.append((P[k], np.stack([rng.normal(0, .06, n), rng.normal(0, .06, n), rng.uniform(0, 6.28, n)], -1), np.stack([w, w, L], -1), rng.choice(ri, n)))
    # берег, где кончается набережная: голую землю закрывают кусты, трава и несколько деревьев
    rng = np.random.default_rng(6900)
    for kind, n, s0, s1 in (("bush", 170, .9, 2.2), ("grass", 260, 1.8, 3.6), ("tree", 9, .9, 1.5)):
        x, y = rng.uniform(2432, 2590, n), 36 + 28 * rng.random(n)
        z = tr.height(x, y)
        k = z > WZ
        n = int(k.sum())
        A.append((np.stack([x, y, z - .1], -1)[k], np.stack([rng.normal(0, .1, n), rng.normal(0, .1, n), rng.uniform(0, 6.28, n)], -1), rng.uniform(s0, s1, n), rng.choice(ix[kind], n)))
    for nm, Q, lib in (("isle_flora", A, flora), ("isle_vines", B, vines)):
        scl = [np.repeat(np.asarray(s)[:, None], 3, 1) if np.ndim(s) == 1 else s for _, _, s, _ in Q]
        scatter(nm, np.concatenate([q[0] for q in Q]), np.concatenate([q[1] for q in Q]), np.concatenate(scl), np.concatenate([q[3] for q in Q]), lib, C)
    return np.concatenate(glow), flora, ix


def debris(C, fl_, st):
    """Валуны-сканы: осыпь у подножий, обломки, парящие рядом с островами."""
    lib, n_ = fl.rocks()
    rng = np.random.default_rng(88)
    P, R_, S_ = [], [], []
    for a, x, y, z, R, rz, sz in st:
        n = int(10 + R * .9)
        al, r = rng.uniform(0, 6.28, n), R * rng.uniform(.75, 1.5, n)
        s = R * .045 * rng.lognormal(.35, .55, n)
        P.append(np.stack([x + r * np.cos(al), y + r * np.sin(al) * .8, WZ + s * rng.uniform(-.25, .20, n)], -1)); S_.append(s)
    for a, x, y, z, R, rz, sz in fl_:
        if R > 70:
            continue
        n = int(rng.integers(5, 11))
        al, r = rng.uniform(0, 6.28, n), R * rng.uniform(1.0, 1.75, n)
        P.append(np.stack([x + r * np.cos(al), y + r * np.sin(al) * .7, z + R * rng.uniform(-1.3, .25, n)], -1)); S_.append(R * .05 * rng.lognormal(.2, .6, n))
    # береговая осыпь там, где кончается городская набережная
    n = 60
    x, y = rng.uniform(2436, 2600, n), 33 + 26 * rng.random(n)
    P.append(np.stack([x, y, tr.height(x, y)], -1)); S_.append(rng.lognormal(.1, .5, n))
    P, S_ = np.concatenate(P), np.concatenate(S_)
    n = len(P)
    s3 = S_[:, None] * rng.uniform(.75, 1.25, (n, 3))
    scatter("isle_debris", P, rng.uniform(0, 6.28, (n, 3)), s3, rng.integers(0, n_, n), lib, C)


def gem_spots(st):
    """Друзы на уступах скал у воды: их немного, и каждая подсвечивает камень вокруг себя."""
    rng = np.random.default_rng(55)
    out = []
    for q, isle in enumerate(st):
        a, x, y, z, R, rz, sz = isle
        if q not in (0, 2, 4, 5, 8, 10, 12, 13, 15):
            continue
        d = isle_bake.load()[f"pts{a}"].astype(float)
        c, s = math.cos(rz), math.sin(rz)
        ny = d[:, 3] * s + d[:, 4] * c
        W = to_world(d[:, :3], isle)
        k = np.flatnonzero((d[:, 5] > .15) & (ny < .1) & (W[:, 2] > WZ + .4) & (W[:, 2] < WZ + .42 * R) & (W[:, 1] < y - .25 * R))
        if not len(k):
            continue
        j = rng.choice(k)
        for m in range(3):                                   # одна крупная и две мелкие рядом
            e = W[k[np.argsort(np.linalg.norm(W[k] - W[j], axis=1))[min(len(k) - 1, m * 14)]]]
            sc = np.clip(R * .32, 4.0, 10.5) * (1, .5, .34)[m] * rng.uniform(.85, 1.15)
            out.append((*e, sc, rng.uniform(.05, .45), rng.normal(0, .2), rng.uniform(-.6, .6), m == 0, rng.integers(0, 4)))
    return np.array(out, float)


def gems(C, g):
    scatter("isle_quartz", g[:, :3], g[:, 4:7], g[:, 3], g[:, 8].astype(int), fl.crystals(), C)
    for q, (x, y, z, sc, *_, first, _k) in enumerate(g):
        if first and visible(x, y, 30):
            li = bpy.data.lights.new(f"gem{q}", "POINT"); li.energy, li.color, li.shadow_soft_size = 14 * sc ** 2, (.45, .84, .92), .3 * sc
            o = add(bpy.data.objects.new(f"gem{q}", li), C)
            o.location = (x, y - .95 * sc, z + .25 * sc)
            o.visible_glossy = False                         # в воде отражается сама друза, а не лампа


def motes(C, glow):
    """Светящаяся пыльца: редкая, мелкая, мягкая; несколько тёплых огоньков в кронах."""
    lib = fl.spores()
    rng = np.random.default_rng(66)
    n = 260
    x, y = rng.uniform(2470, F1 + 60, n), 75 + 330 * rng.random(n) ** 1.2
    P = np.stack([x, y, WZ + .6 + rng.exponential(6.5, n)], -1)
    s, i = rng.uniform(.045, .085, n) * (.6 + y / 170), (rng.random(n) < .45).astype(int)
    g = len(glow)
    scatter("motes", np.concatenate([P, glow]), np.zeros((n + g, 3)), np.concatenate([s, rng.uniform(.12, .22, g) * (.6 + glow[:, 1] / 300)]),
            np.concatenate([i, np.where(rng.random(g) < .6, 2, 0)]), lib, C)


def mass(C, name, me, isle):
    a, x, y, z, R, rz, sz = isle
    o = add(bpy.data.objects.new(name, me), C)
    o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, rz), (R, R, R * sz)


def build(C, cx0, cx1, rng, cam):
    if CULL[1] < 1500:
        return None
    mats = im.rock_set()
    if CULL[1] < 2080:                                       # из города виден только горизонт
        me = isle_bake.asset_mesh(7, mats)
        for k, i in enumerate(ridge()):
            mass(C, f"ridge{k}", me, i)
        return None
    mesh = [isle_bake.asset_mesh(i, mats) for i in range(len(isle_bake.sdf.SPECS))]
    fl_, st = layout()
    far = far_karst()
    # массивы ставим целиком, без отсечения: тень скалы за кадром не должна пропадать на стыке кусков
    for k, i in enumerate(ridge() + fl_ + st + far):
        mass(C, f"mass{k}", mesh[i[0]], i)
    g = gem_spots(st)
    glow, flora, ix = plant(C, fl_ + st + [q for q in far if q[2] < 1700], g)
    debris(C, fl_, st)
    gems(C, g)
    motes(C, glow)
    isle_falls.build(C, fl_, [f[7] for f in FLOAT], np.random.default_rng(77))
    # своя вода лагуны поверх городской: от берега до горизонта
    w = mesh_obj("lagoon", [(2440, 30, WZ), (40000, 30, WZ), (40000, 2600, WZ), (2440, 2600, WZ), (-30000, 1700, WZ), (-30000, 45000, WZ), (40000, 45000, WZ), (2440, 1700, WZ)],
                 [(0, 1, 2, 3), (4, 7, 3, 2, 6, 5)], im.lagoon_water(), C, smooth=False)
    w.visible_shadow = False
    return True


# ---------- небо лагуны ----------
def aurora(C):
    """Едва заметная серо-зелёная полоса сияния низко над горизонтом."""
    n = im.Nodes("aurora0")
    uv = n.N.new("ShaderNodeUVMap")
    v = n.xyz(uv.outputs[0])[1]
    rays = n.noise(1.6, (18, .5, 1), 3, uv.outputs[0])
    big = n.noise(1.0, (2.6, .3, 1), 2, uv.outputs[0])
    prof = n.ma("MULTIPLY", n.ramp(v, 0, .22), n.ma("POWER", n.ma("MAXIMUM", n.ma("SUBTRACT", 1, v), 0), 2.4))
    a = n.ma("MULTIPLY", n.ma("MULTIPLY", prof, n.ma("MULTIPLY_ADD", rays, .7, .3)), n.ramp(big, .36, .66))
    g = n.N.new("ShaderNodeMath"); g.operation, g.name = "MULTIPLY", "GAIN"      # яркость задаёт timeline по ходу времени
    n.L.new(n.ma("MULTIPLY", a, .16), g.inputs[0]); g.inputs[1].default_value = 1
    em = n.node("ShaderNodeEmission", (.30, .52, .48), g.outputs[0])
    n.L.new(n.node("ShaderNodeAddShader", em, n.node("ShaderNodeBsdfTransparent")), n.out.inputs[0])
    n.m["nohaze"] = 1
    nx, W, vv, uvs = 160, 11000, [], []
    for k in range(nx + 1):
        q = k / nx
        for w in (0, 1):
            vv.append(((q - .5) * W, 9000 + 900 * math.sin(q * 9) + 380 * math.sin(q * 23), 500 + 220 * math.sin(q * 7) + w * 2300)); uvs.append((q, w))
    o = mesh_obj("aurora_o0", vv, [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(nx)], n.m, C, uvs=uvs)
    o.visible_shadow = o.visible_diffuse = False
    return [(o, n.m), horizon_veil(C)]


def horizon_veil(C):
    """Мягкая полоса дымки на самом горизонте: гасит звёзды у воды, чтобы не было резкой черты.
    Едет и поднимается вместе с камерой, как сияние, поэтому горизонт всегда посередине."""
    n = im.Nodes("horizon_veil")
    uv = n.N.new("ShaderNodeUVMap")
    v = n.xyz(uv.outputs[0])[1]
    prof = n.ma("MULTIPLY", n.ramp(v, 0, .38), n.ramp(v, .40, 1, 1, 0))
    g = n.N.new("ShaderNodeMath"); g.operation, g.name = "MULTIPLY", "GAIN"
    n.L.new(n.ma("MULTIPLY", prof, 2.5), g.inputs[0]); g.inputs[1].default_value = 1
    a = n.ma("MINIMUM", g.outputs[0], .94)
    sh = n.node("ShaderNodeMixShader", a, n.node("ShaderNodeBsdfTransparent"), n.node("ShaderNodeEmission", n.air(), 1.0))
    n.L.new(sh, n.out.inputs[0])
    n.m["nohaze"] = 1
    y, w, lo, hi = 9400, 9000, -430, 700
    o = mesh_obj("horizon_veil", [(-w, y, lo), (w, y, lo), (w, y, hi), (-w, y, hi)], [(0, 1, 2, 3)], n.m, C, smooth=False, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o, n.m
