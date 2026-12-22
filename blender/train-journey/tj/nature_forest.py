"""Лес, кустарник, луг и камни горной долины. Все случайные числа тянутся на всю трассу, отсев — в самом конце."""
from world import *
import nature_plants as pl
from nature_ground import forest_density

FIR = ["fir_tree_01_a_LOD2", "fir_tree_01_b_LOD2", "fir_tree_01_c_LOD2"]
SAP = ["fir_sapling_medium_a_LOD2", "fir_sapling_medium_b_LOD2", "fir_sapling_medium_c_LOD2"]
_M = {}


def mats():
    if not _M:
        _M["fir"] = pl.foliage("needles", (.009, .018, .007), (.030, .050, .016), .12, .030, spec=.08, rough=.85)
        _M["far"] = pl.foliage("needles_far", (.010, .020, .009), (.032, .052, .018), .13, .032, spec=.05, rough=.9)
        _M["bark"] = pl.bark("bark", (.085, .062, .045))
        _M["dead"] = pl.bark("deadwood", (.235, .215, .195))
        _M["birch"] = pl.foliage("birch", (.030, .050, .010), (.125, .155, .036), .10, .035, .30)
        _M["bbark"] = pl.bark("birchbark", (.42, .40, .36))
        _M["bush"] = pl.foliage("willow", (.024, .036, .012), (.095, .118, .045), .13, .04, .22)
        _M["grass"] = pl.foliage("meadow", (.045, .070, .016), (.205, .200, .075), .16, .04, .32, rough=.7)
        _M["reed"] = pl.foliage("sedge", (.040, .060, .014), (.200, .190, .070), .12, .03, .30)
    return _M


def lone_trees():
    """Палитра одиночных деревьев: сканы елей и собранные ели, берёзы, сухостой."""
    M = mats()
    lib = library("scan_fir", [("fir_tree_01", FIR), ("fir_sapling_medium", SAP)])
    scans = sorted(lib.objects, key=lambda o: o.name)
    pl.vary_model(scans, .14, .03, .95, .95)
    rng = np.random.default_rng(5)
    own = []
    for i, (R, w, thin) in enumerate(((.175, 30, .06), (.145, 34, .10), (.205, 26, .16), (.125, 32, .05), (.17, 28, .30))):
        S = pl.Soup(); pl.add_spruce(S, rng, 10, R * 10, w, 7, 5, thin=thin, sink=.8)
        own.append(S.obj(f"spruce{i}", [M["fir"], M["bark"]]))
    dead = []
    for i in range(3):
        S = pl.Soup(); pl.add_snag(S, rng, 10); dead.append(S.obj(f"snag{i}", [M["dead"]]))
    birch = []
    for i in range(3):
        S = pl.Soup(); pl.add_broad(S, rng, 10, 5.0 + i * .5, 26, 230, .34); birch.append(S.obj(f"birch{i}", [M["birch"], M["bbark"]]))
    objs = scans + own + dead + birch
    for o in scans:
        for c in list(o.users_collection):
            c.objects.unlink(o)
    c = pl.palette("lib_trees", objs)
    hs = [o.dimensions[2] or 10 for o in objs]
    n = [len(scans), len(own), len(dead), len(birch)]
    e = np.cumsum([0] + n)
    fir = [i for i, o in enumerate(scans) if o.dimensions[2] > 11]
    sap = [i for i in range(len(scans)) if i not in fir]
    return c, dict(fir=fir, sap=sap, own=list(range(e[1], e[2])), dead=list(range(e[2], e[3])), birch=list(range(e[3], e[4]))), np.array([max(h, 1) for h in _heights(objs)])


def _heights(objs):
    for o in objs:
        yield max(v[2] for v in o.bound_box)


def clump_lib():
    """Куртины по 6–8 простых елей: дальний лес из тысяч деревьев обходится в малое число экземпляров."""
    rng = np.random.default_rng(6)
    M = mats()
    out = []
    for i in range(7):
        S = pl.Soup()
        for k in range(rng.integers(5, 9)):
            a, r = rng.uniform(0, 6.28), 11 * math.sqrt(rng.random())
            h = rng.uniform(9, 23) * (.6 if rng.random() < .25 else 1)
            pl.add_spruce(S, rng, h, h * rng.uniform(.12, .18), int(9 + h * .35), 5, 2, at=(r * math.cos(a), r * math.sin(a), 0), sink=9, thin=.05)
        out.append(S.obj(f"clump{i}", [M["far"], M["bark"]]))
    return pl.palette("lib_clump", out)


def jitter(x0, x1, y0, y1, step, rng):
    X, Y = np.meshgrid(np.arange(x0, x1, step), np.arange(y0, y1, step))
    return (X + rng.uniform(-.55, .55, X.shape) * step).ravel(), (Y + rng.uniform(-.55, .55, X.shape) * step).ravel()


def slope_at(x, y, e=4.0):
    return np.hypot(tr.height(x + e, y) - tr.height(x - e, y), tr.height(x, y + e) - tr.height(x, y - e)) / (2 * e)


def put_trees(name, x, y, h, kind, rng, C, lib, ids, hs, sink=.25):
    n = len(x)
    idx = np.zeros(n, int)
    for k, v in ids.items():
        m = kind == k
        idx[m] = rng.choice(v, m.sum())
    s = h / hs[idx]
    wd = rng.uniform(.82, 1.22, n)
    rot = np.stack([rng.normal(0, .025, n), rng.normal(0, .025, n), rng.uniform(0, 6.28, n)], -1)
    m = np.isin(kind, ["dead"])
    rot[m, :2] *= 4
    scatter(name, np.stack([x, y, tr.height(x, y) - sink], -1), rot, np.stack([s * wd, s * wd, s], -1), idx, lib, C)


def near_forest(C, rng, lib, ids, hs):
    """Опушка и первые полкилометра леса — каждое дерево отдельно."""
    P = []
    for ya, yb, st in ((120, 330, 4.7), (330, 620, 6.0)):
        x, y = jitter(-420, 1250, ya, yb, st, rng)
        d = forest_density(x, y, 0, slope_at(x, y))
        k = rng.random(len(x)) < d * 1.05
        P.append(np.stack([x[k], y[k], d[k]], -1))
    # отдельные деревья на лугу перед опушкой
    x, y = jitter(-420, 1000, 105, 330, 13, rng)
    d = forest_density(x, y, 0, 0 * x)
    k = (d < .2) & (rng.random(len(x)) < .16 * tr.ss(-.1, .35, tr.fbm(x / 60, y / 60, 3, 143)) + .012) & (tr.to_fields(x, y) < .6)
    P.append(np.stack([x[k], y[k], 0 * x[k]], -1))
    x, y, d = np.concatenate(P).T
    n = len(x)
    age = tr.fbm(x / 120, y / 90, 3, 145)                                            # возраст древостоя меняется пятнами
    h = np.where(age > .02, rng.normal(20, 4.2, n), rng.normal(11.5, 3.4, n)) * np.interp(d, [0, .5, 1], [.62, .85, 1])
    small = rng.random(n) < .20
    h = np.where(small, rng.uniform(2.2, 7, n), np.clip(h, 4, 31))
    r = rng.random(n)
    kind = np.where(r < .30, "fir", "own").astype(object)
    kind[(h < 7.5) & (r < .55)] = "sap"
    leaf = tr.fbm(x / 75, y / 60, 3, 147) + .5 * (1 - d) - .25
    b = (leaf > .16) & (rng.random(n) < .55)
    kind[b] = "birch"; h[b] = np.clip(h[b] * .72, 4, 15)
    kind[rng.random(n) < .028] = "dead"
    put_trees("forest", x, y, h, kind, rng, C, lib, ids, hs)
    print("forest", n)


def faded(o):
    """Копия куртины, которая растворяется к городу вместе с хребтом: иначе деревья остались бы висеть в небе."""
    import nature_alps as na
    from nature_ground import Nodes
    q = bpy.data.objects.new(o.name + "_r", o.data.copy())
    for i, m in enumerate(o.data.materials):
        k = m.name + "_r"
        if k not in bpy.data.materials:
            c = m.copy(); c.name = k
            n = Nodes.__new__(Nodes)
            n.m, n.nt, n.N, n.L = c, c.node_tree, c.node_tree.nodes, c.node_tree.links
            n.out = next(x for x in n.N if x.type == "OUTPUT_MATERIAL")
            n.geo = n.N.new("ShaderNodeNewGeometry"); n.P = n.geo.outputs["Position"]
            na.far_wrap(n, n.out.inputs[0].links[0].from_socket, 1.0)
        q.data.materials[i] = bpy.data.materials[k]
    return q


def far_forest(C, rng):
    """От 600 м до верхней границы леса на хребте."""
    lib, lib_r = clump_lib(), None
    P = []
    for ya, yb, st in ((612, 1250, 15.5), (1250, 2960, 18.5)):
        x, y = jitter(-1300, 1390, ya, yb, st, rng)
        sl = slope_at(x, y, 6)
        w = np.zeros(len(x))
        for q in tr.BUTTES:
            w = np.maximum(w, tr.butte(x, y, *q)[1])
        d = forest_density(x, y, 0, sl) * (1 - tr.ss(.12, .30, w))
        k = rng.random(len(x)) < d * 1.1
        P.append(np.stack([x[k], y[k], tr.height(x[k], y[k])], -1))
    n0 = sum(map(len, P))
    import nature_alps as na
    if na.shown():
        x, y = jitter(-1900, 2900, 2960, 5400, 23, rng)
        gx, gy = na.at("gx", x, y), na.at("gy", x, y)
        k = (rng.random(len(x)) < tr.ss(.35, .75, na.at("tree", x, y)) * 1.05) & (np.hypot(gx, gy) < 1.2) & (gy > -.25)
        P.append(np.stack([x[k], y[k], na.at("H", x, y)[k]], -1))
    P = np.concatenate(P)
    n = len(P)
    age = tr.fbm(P[:, 0] / 150, P[:, 1] / 120, 3, 145)
    s = np.interp(age, [-.3, .3], [.62, 1.12]) * rng.uniform(.8, 1.2, n) * (1 - .45 * tr.ss(170, 380, P[:, 2]))
    wd = rng.uniform(.95, 1.25, n)
    rot, scl, idx = np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), np.stack([s * wd, s * wd, s], -1), rng.integers(0, 7, n)
    m = np.arange(n) < n0
    scatter("far_forest", P[m] - [0, 0, .5], rot[m], scl[m], idx[m], lib, C)
    if n > n0:
        lib_r = pl.palette("lib_clump_r", [faded(o) for o in sorted(lib.objects, key=lambda o: o.name)])
        o = scatter("range_forest", P[~m] - [0, 0, .5], rot[~m], scl[~m], idx[~m], lib_r, C)
        if o:
            na.sink(o)
    print("far_forest", n0, n)


def bank_trees(C, rng, lib, ids, hs):
    """Редкие ели и берёзы у насыпи и по берегам: параллакс и ощущение скорости."""
    n = 520
    x = rng.uniform(-420, 900, n); y = 10 + 28 * rng.random(n) ** 1.3
    k = (tr.fbm(x / 55, y / 55, 2, 123) > .10) & (np.abs(y - tr.river_c(x)) > tr.river_w(x) * 1.3)
    x2 = rng.uniform(-420, 860, 620)
    y2 = tr.river_c(x2) + tr.river_w(x2) * (1.45 + 1.6 * rng.random(620))
    k2 = tr.fbm(x2 / 40, y2 / 40, 2, 133) > .06
    x, y = np.concatenate([x[k], x2[k2]]), np.concatenate([y[k], y2[k2]])
    n = len(x)
    kind = rng.choice(np.array(["fir", "own", "sap", "birch", "dead"], object), n, p=[.22, .26, .18, .30, .04])
    h = rng.uniform(4.5, 13, n)
    put_trees("firs_near", x, y, h, kind, rng, C, lib, ids, hs)


def shrubs(C, rng):
    """Ивняк по берегам и подрост вдоль опушки."""
    M = mats()
    r0 = np.random.default_rng(8)
    out = []
    for i in range(4):
        S = pl.Soup()
        for q in range(4 + i):
            a, r = r0.uniform(0, 6.28), .55 * math.sqrt(r0.random())
            pl.add_broad(S, r0, r0.uniform(.7, 1.1), r0.uniform(.7, 1.0), 6, 90, .10, at=(r * math.cos(a), r * math.sin(a), 0))
        out.append(S.obj(f"bush{i}", [M["bush"], M["bark"]]))
    lib = pl.palette("lib_shrub", out)
    x1 = rng.uniform(-420, 980, 2600); y1 = tr.river_c(x1) + np.where(rng.random(2600) < .3, -1, 1) * tr.river_w(x1) * rng.uniform(1.12, 1.75, 2600)
    k1 = tr.fbm(x1 / 26, y1 / 26, 3, 151) > .05
    x2, y2 = jitter(-420, 1150, 110, 380, 5.5, rng)
    d = forest_density(x2, y2, 0, 0 * x2)
    k2 = (d > .02) & (d < .72) & (rng.random(len(x2)) < .5) & (tr.fbm(x2 / 40, y2 / 40, 3, 153) > -.12)
    x3 = rng.uniform(-420, 1500, 1500); y3 = 7 + 16 * rng.random(1500)
    k3 = tr.fbm(x3 / 24, y3 / 24, 3, 155) > .16
    x, y = np.concatenate([x1[k1], x2[k2], x3[k3]]), np.concatenate([y1[k1], y2[k2], y3[k3]])
    n = len(x)
    s = rng.uniform(1.0, 2.9, n)
    scatter("shrubs", np.stack([x, y, tr.height(x, y) - .12], -1), np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), np.stack([s * rng.uniform(.9, 1.4, n), s, s * rng.uniform(.75, 1.15, n)], -1), rng.integers(0, 4, n), lib, C)
    print("shrubs", n)


def meadow(C, rng):
    """Трава пучками: мелкая у насыпи, кочки на дальнем берегу, осока у воды."""
    M = mats()
    r0 = np.random.default_rng(9)
    out = []
    for i in range(3):                                                                # 0–2: луг, площадка 4 м
        S = pl.Soup(); pl.add_tufts(S, r0, 170, 4.2, .42, 11, .016, .13); out.append(S.obj(f"turf{i}", [M["grass"]]))
    for i in range(2):                                                                # 3–4: высокие сухие метёлки
        S = pl.Soup(); pl.add_tufts(S, r0, 60, 3.2, .80, 14, .012, .10, lean=.5); out.append(S.obj(f"tall{i}", [M["grass"]]))
    for i in range(2):                                                                # 5–6: осока
        S = pl.Soup(); pl.add_tufts(S, r0, 34, 2.6, 1.05, 22, .014, .16, lean=.28); out.append(S.obj(f"sedge{i}", [M["reed"]]))
    lib = pl.palette("lib_turf", out)
    P = []

    def lay(x, y, idx, s):
        P.append(np.stack([x, y, idx, s], -1))
    x, y = jitter(-420, 1500, 5.5, 46, 3.0, rng)
    k = (y > 6) & (y < tr.river_c(x) - tr.river_w(x) * 1.22) | ((x > 880) & (y < 15))
    k &= rng.random(len(x)) < .85
    lay(x[k], y[k], np.where(rng.random(k.sum()) < .75, rng.integers(0, 3, k.sum()), rng.integers(3, 5, k.sum())), rng.uniform(.8, 1.3, k.sum()))
    x, y = jitter(-420, 1080, 60, 300, 4.4, rng)
    d = forest_density(x, y, 0, 0 * x)
    k = (y > tr.river_c(x) + tr.river_w(x) * 1.2) & (d < .6) & (rng.random(len(x)) < .55 + .6 * tr.fbm(x / 30, y / 30, 3, 157)) & (tr.to_fields(x, y) < .55)
    lay(x[k], y[k], np.where(tr.fbm(x[k] / 22, y[k] / 22, 2, 159) > .12, rng.integers(3, 5, k.sum()), rng.integers(0, 3, k.sum())), rng.uniform(1.0, 1.7, k.sum()))
    n = 5200
    x = rng.uniform(-420, 900, n)
    y = tr.river_c(x) + np.where(rng.random(n) < .4, -1, 1) * tr.river_w(x) * rng.uniform(.80, 1.18, n)
    z = tr.height(x, y)
    k = (z > tr.WATER_Z - .35) & (z < tr.WATER_Z + .9) & (tr.fbm(x / 33, y / 20, 3, 161) > .04)
    lay(x[k], y[k], rng.integers(5, 7, k.sum()), rng.uniform(.7, 1.3, k.sum()))
    x, y, idx, s = np.concatenate(P).T
    n = len(x)
    e = 1.2
    rx = np.arctan((tr.height(x, y + e) - tr.height(x, y - e)) / (2 * e)); ry = -np.arctan((tr.height(x + e, y) - tr.height(x - e, y)) / (2 * e))
    # пучки ложатся на склон, поэтому вращение вокруг вертикали только на 0 или 180°, чтобы наклон остался верным
    fl = rng.random(n) < .5
    rot = np.stack([np.where(fl, -rx, rx), np.where(fl, -ry, ry), np.where(fl, np.pi, 0)], -1)
    scatter("turf", np.stack([x, y, tr.height(x, y)], -1), rot, np.stack([s, s, s * rng.uniform(.8, 1.25, n)], -1), idx.astype(int), lib, C)
    print("turf", n)


def build(C, rng):
    if CULL[0] > 2100:
        return
    seeds = rng.integers(0, 1 << 30, 8)
    g = [np.random.default_rng(s) for s in seeds]
    if CULL[0] < 1250:
        lib, ids, hs = lone_trees()
        near_forest(C, g[0], lib, ids, hs)
        bank_trees(C, g[2], lib, ids, hs)
    far_forest(C, g[1])
    if CULL[0] < 1520:
        shrubs(C, g[3])
        meadow(C, g[4])
