"""Поля: посевы и изгороди, хутора, грунтовки и заборы, рулоны, линия электропередачи, ветряки."""
from world import *
import fields_map as fm
import fields_plants as fp
import nature_plants as pl
from nature_ground import Nodes


# ---------- материалы построек ----------
def weathered(name, a, b, rough=.85, scale=.9, dirt=.55, metal=0.0, streak=True, bump=.0):
    """Краска или штукатурка с потёками и грязью у земли; рисунок в координатах постройки."""
    n = Nodes(name)
    tc = n.N.new("ShaderNodeTexCoord").outputs["Object"]

    def ns(sc, lo, hi, det=5):
        mp = n.N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = sc; n.L.new(tc, mp.inputs[0])
        return n.noise(1.0, lo, hi, det, vec=mp.outputs[0])
    c = n.mix(a, b, ns((scale,) * 3, .35, .68))
    if streak:
        c = n.mix(c, (.55, .50, .44), n.ma("MULTIPLY", ns((3.2, 3.2, .22), .52, .78), .6), "MULTIPLY")
    z = n.sep(tc)[2]
    if dirt:
        c = n.mix(c, (.34, .29, .23), n.ma("MULTIPLY", n.rng(n.ma("ADD", z, ns((1.7,) * 3, None, 0)), 2.1, .7), dirt), "MULTIPLY")
    n.L.new(c, n.b.inputs["Base Color"])
    n.link(n.rng(ns((2.0,) * 3, None, 0), .3, .7, max(rough - .12, .05), min(rough + .1, 1)), n.b.inputs["Roughness"])
    n.b.inputs["Metallic"].default_value = metal
    if bump:
        n.L.new(n.bump(ns((9, 9, 9), None, 0), bump), n.b.inputs["Normal"])
    return n.m


def farm_mats(kind):
    """Набор материалов по индексам fields_farm: стены, цоколь, кровля, дерево, белая краска, стекло, тёмное, жесть, наличник, груз."""
    wall = [((.62, .55, .43), (.50, .43, .33)), ((.66, .64, .58), (.55, .52, .46)), ((.27, .042, .030), (.17, .030, .024)), ((.24, .21, .18), (.15, .13, .115)), ((.44, .33, .20), (.35, .25, .15))][kind]
    g = principled(f"pane{kind}", (.018, .022, .026), .06)
    b = next(q for q in g.node_tree.nodes if q.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1, .60, .26, 1), .10
    roof = weathered(f"tiles{kind}", (.27, .085, .045), (.145, .055, .034), .8, 1.7, 0, bump=.01) if kind != 1 else weathered("tiles1", (.115, .105, .10), (.065, .060, .058), .7, 1.7, 0)
    trim = weathered(f"trim{kind}", (.68, .66, .60), (.52, .49, .44), .6, 1.2, .2) if kind != 3 else weathered("trim3", (.42, .050, .035), (.30, .04, .03), .45, 1.5, .3, streak=False)
    return [weathered(f"wall{kind}", *wall, bump=.006), weathered(f"stone{kind}", (.27, .25, .22), (.16, .145, .125), .9, 2.6, .35, bump=.05), roof, weathered(f"wood{kind}", (.17, .115, .070), (.095, .065, .042), .85, 1.4, .2),
            weathered(f"white{kind}", (.72, .70, .65), (.58, .55, .50), .6, 1.2, .3), g, principled(f"dark{kind}", (.022, .020, .019), .7),
            weathered(f"tin{kind}", (.36, .37, .38), (.24, .185, .14), .42, .8, .2, .65), trim, principled(f"soil{kind}", (.09, .06, .035), .95)]


H0, H1, H2, B0, B1, SHED, SILO, SILO2, TRACTOR, TRAILER = range(10)
SETS = ([(H0, 0, 0, 0), (B0, 30, 11, .10), (SILO, 45.5, 13, 0), (SHED, -18, 9, -.2), (TRACTOR, 15, -3, .5), (TRAILER, 20, 6, .2)],
        [(H1, 0, 0, 0), (B1, 27, 8, -.12), (SILO2, 40, 6, 0), (SHED, 14, 16, .05), (TRACTOR, 17, 0, 2.6)],
        [(H2, 0, 0, 0), (B0, 26, 10, .06), (SILO, 41, 14, 0), (SILO2, 46.5, 12, 0), (TRAILER, 12, 3, -.3), (SHED, -15, 7, .12)],
        [(H1, 0, 0, 0), (H2, -20, 7, .25), (B1, 24, 12, .15), (TRACTOR, 13, -1, .2), (TRAILER, 9.4, -2, .2)])


def farm_lib():
    import fields_farm as ff
    M = [farm_mats(i) for i in range(5)]
    return pl.palette("lib_farm", [ff.farmhouse(M[0], name="h0"), ff.farmhouse(M[1], 15.2, 8.8, 2, "h1"), ff.farmhouse(M[4], 10.4, 7.4, 1, "h2"), ff.barn(M[2], name="b0"), ff.barn(M[3], 17, 10, "b1"),
                                   ff.shed(M[3]), ff.silo(M[1]), ff.silo(M[1], 10.5, 2.2, "silo2"), ff.tractor(M[3]), ff.trailer(M[3])])


def farms(C, rng, trees):
    P, R, I, T = [], [], [], []
    for fx, fy, an, st in fp.FARMS:
        c, s = math.cos(an), math.sin(an)
        for i, dx, dy, a in SETS[st]:
            x, y = fx + dx * c - dy * s, fy + dx * s + dy * c
            P.append((x, y, float(tr.height(x, y)) - (.02 if i >= TRACTOR else .25))); R.append((0, 0, an + a)); I.append(i)
        for _ in range(13):                                                            # деревья обступают двор сзади и с боков
            a, r = rng.uniform(-.35, np.pi + .35), rng.uniform(21, 36)
            T.append((fx + 14 + 1.35 * r * math.cos(a), fy + 9 + r * .8 * math.sin(a)))
    P, R = np.array(P), np.array(R)
    scatter("farms", P, R, np.ones(len(P)), I, farm_lib(), C)
    x, y = np.array(T).T; n = len(x)
    s = rng.uniform(.7, 1.45, n)
    scatter("yard_trees", np.stack([x, y, tr.height(x, y) - .2], -1), np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), s, rng.choice([0, 1, 2, 0, 1, 3], n), trees, C)


# ---------- дороги и заборы ----------
def road_material():
    n = Nodes("dirtroad")
    d = n.detail(n.tex("gravel_stones", 1.9), .08, .7)
    c = n.mix((.24, .185, .125), (.165, .125, .082), n.noise(.6, .35, .65))
    c = n.mix(c, d, 1.0, "MULTIPLY")
    c = n.mix(c, (.085, .105, .032), n.ma("MULTIPLY", n.at("grass"), n.noise(1.7, .30, .52)))
    n.L.new(c, n.b.inputs["Base Color"]); n.b.inputs["Roughness"].default_value = .95
    return n.m


def strip(name, pts, mat, C, w=3.7):
    """Грунтовка: две колеи, травяной горб посередине, обочины вровень с землёй."""
    pts = np.asarray(pts, float)
    t = np.gradient(pts, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]
    side = np.stack([-t[:, 1], t[:, 0]], -1)
    q = np.array([-.78, -.55, -.40, -.26, -.12, 0, .12, .26, .40, .55, .78]); zz = np.array([-.10, .13, .06, .03, .11, .14, .11, .03, .06, .13, -.10]); gr = np.array([1, .8, .15, 0, .5, 1, .5, 0, .15, .8, 1])
    P = pts[:, None] + side[:, None] * (q * w)[None, :, None]
    Z = tr.height(P[..., 0], P[..., 1]) + zz
    m, k = P.shape[:2]
    i = (np.arange(m - 1)[:, None] * k + np.arange(k - 1)[None]).ravel()
    o = mesh_obj(name, np.concatenate([P, Z[..., None]], -1).reshape(-1, 3), np.stack([i, i + k, i + k + 1, i + 1], -1).tolist(), mat, C)
    o.data.attributes.new("grass", "FLOAT", "POINT").data.foreach_set("value", np.tile(gr, m).astype(np.float32))


def roads(C, rng):
    m = road_material()
    x = np.arange(780, 1500, 2.0)
    strip("road", np.stack([x, fm.bound(fm.ROAD, x)], -1), m, C)
    for i, l in enumerate(fm.LANES):
        y = np.arange(float(fm.bound(fm.ROAD, np.array(l[1]))) + 1, l[3], 2.0)
        strip(f"lane{i}", np.stack([fm.lane_x(l, y), y], -1), m, C, 3.0)
    import fields_farm as ff
    wood = [pl.bark("fencewood", (.20, .175, .145))]
    r0 = np.random.default_rng(31)
    out = []
    for i in range(3):                                                                # пролёт забора 2.6 м: столб и жерди
        K = ff.Kit()
        K.tube([(0, 0, -.5), (r0.normal(0, .03), 0, 1.25)], .065, 0, 6)
        for z in (.42, .80, 1.12):
            K.beam((-.05, -.06, z + r0.normal(0, .02)), (2.68, -.06, z + r0.normal(0, .03)), .035, 0, .11)
        out.append(K.obj(f"fence{i}", wood))
    lib = pl.palette("lib_fence", out)
    L = []
    x = np.arange(780, 1470, 2.6); L.append((x, fm.bound(fm.ROAD, x) - 3.0, tr.gnoise(x / 120, 0 * x + 5, 531) > -.05))
    for l in fm.LANES:
        y = np.arange(l[2] + 4, l[3] - 24, 2.6)
        L += [(fm.lane_x(l, y) + sd, y, np.ones(len(y), bool)) for sd in (-2.7, 2.7)]
    for k in (1, 2, 3):                                                               # выпасы огорожены
        e, c = fm.edges(k)
        for j in range(len(e)):
            if fm.PASTURE in (c[j], c[min(j + 1, len(c) - 1)]):
                y = np.arange(float(fm.bound(k, e[j])) + 3, float(fm.bound(k + 1, e[j])) - 3, 2.6)
                L.append((fm.side_x(k, j, y) + .8, y, fm.zone(fm.side_x(k, j, y), y) > .6))
    for x, y, on in L:
        if on.any() and len(x) > 2:
            z = tr.height(x, y)
            d = np.stack([np.gradient(x), np.gradient(y), np.gradient(z)], -1)
            rot = np.stack([0 * x, -np.arctan2(d[:, 2], np.hypot(d[:, 0], d[:, 1])), np.arctan2(d[:, 1], d[:, 0])], -1)
            scatter("fence", np.stack([x, y, z], -1)[on], rot[on], np.ones(on.sum()), np.arange(on.sum()) % 3, lib, C)


def bales(C, rng):
    hay = pbr("hay", "withered_grass", .9, tint=(.95, .74, .40), bump=1.0, bump_dist=.06, gain=1.2)
    net = pbr("hayend", "withered_grass", .6, tint=(.72, .55, .30), bump=1.0, bump_dist=.08, gain=1.05)
    r0 = np.random.default_rng(32)
    out = []
    for i in range(2):                                                                # рулон осел под своим весом, торцы выпуклые
        n, rings = 40, []
        for r, y in ((0, -.63), (.30, -.66), (.62, -.63), (.74, -.56), (.78, -.40), (.785, 0), (.78, .40), (.74, .56), (.62, .63), (.30, .66), (0, .63)):
            a = np.linspace(0, 2 * np.pi, n, endpoint=False)
            R = r * (1 + .02 * np.sin(3 * a + i) + r0.normal(0, .008, n))
            z = R * np.sin(a); z = np.where(z < -.62, -.62 + (z + .62) * .25, z)
            rings.append(np.stack([R * np.cos(a) * 1.03, y + 0 * a, z + .66], -1))
        m = len(rings)
        f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(m - 1) for j in range(n)]
        o = mesh_obj(f"bale{i}", np.concatenate(rings), f, hay)
        o.data.materials.append(net)
        o.data.polygons.foreach_set("material_index", np.array([int(k < 2 or k > m - 4) for k in range(m - 1) for _ in range(n)], np.int32))
        o.users_collection[0].objects.unlink(o)
        out.append(o)
    n = 2600
    x, y = rng.uniform(820, 1470, n), 52 + 520 * rng.random(n) ** 1.4
    _, _, d, fu, c = fm.parcel(x, y)
    ln = np.abs((fu / 27.0) % 1 - .5) < .10                                          # рулоны остаются рядами вдоль прохода пресса
    k = np.isin(c, (fm.STUBBLE, fm.HAY)) & (d > 6) & ln & (rng.random(n) < .62) & (fm.zone(x, y) > .8)
    x, y = x[k], y[k]; n = len(x)
    scatter("bales", np.stack([x, y, tr.height(x, y) - .02], -1), np.stack([0 * x, 0 * x, rng.normal(.2, .5, n)], -1), rng.uniform(.95, 1.12, n), rng.integers(0, 2, n), pl.palette("lib_bale", out), C)
    print("bales", n)


def power_line(C):
    """Линия у насыпи: провода волной поднимаются и опускаются мимо окна."""
    wood = pbr("polewood", "american_walnut_veneer", 1.0, rot=(0, math.pi / 2, 0), tint=(.55, .50, .45), bump=.4, Roughness=.9)
    cab, glass = principled("cable", (.02, .02, .022), .5), principled("insulator", (.10, .16, .13), .15)
    step, prev, py, top = 46, None, 15.5, 4.6
    for i in range(18):
        px = 760 + i * step
        if not visible(px, py, 60):
            prev = None
            continue
        z = float(tr.height(px, py))
        lathe(f"pole{i}", [(0, z - .5), (.16, z - .5), (.11, top), (.03, top + .10), (0, top + .10)], wood, C, (px, py, 0), seg=14)
        box(f"arm{i}", (.10, 2.3, .12), (px + .13, py, top - .45), wood, C, .01)
        cur = [(px + .13, py + d, top - .18) for d in (-1.05, -.35, .35, 1.05)]
        for q, c in enumerate(cur):
            lathe(f"ins{i}{q}", [(0, -.21), (.03, -.21), (.03, -.10), (.065, -.09), (.045, -.05), (.06, -.04), (.035, .0), (0, .01)], glass, C, c, seg=12)
        if prev:
            for q, (a_, b_) in enumerate(zip(prev, cur)):
                tube(f"wire{i}{q}", [tuple(np.array(a_) * (1 - s) + np.array(b_) * s - np.array([0, 0, 1.25 * 4 * s * (1 - s)])) for s in np.linspace(0, 1, 15)], .011, cab, C, res=2, smooth=False)
        prev = cur


def build(C, cx0, cx1, rng):
    """Пороги взяты с запасом к видимости: дальние рощи и ветряки попадают в кадр ещё из горной долины."""
    if CULL[1] < 0 or CULL[0] > 1900:
        return []
    if CULL[0] > 1800:                                       # поля уже за краем окна, но лопасти дальнего ветряка видны до 40,7 с
        return wind(C)
    g = [np.random.default_rng(s) for s in rng.integers(0, 1 << 30, 8)]
    trees = fp.trees_lib()
    fp.groves(C, g[0], trees)
    if CULL[1] > 400:
        fp.crops(C, g[1])
        fp.hedges(C, g[2], trees)
        fp.copses(C, g[3], trees)
        farms(C, g[4], trees)
        roads(C, g[5])
        bales(C, g[6])
        power_line(C)
    if CULL[1] < 290:
        return []
    return wind(C)


def wind(C):
    import fields_wind
    return fields_wind.turbines(C, weathered("turbine", (.70, .71, .72), (.62, .63, .64), .4, .12, 0, streak=False), principled("turbine_base", (.32, .31, .30), .9))
