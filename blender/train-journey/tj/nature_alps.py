"""Дальние хребты в сцене: сетка, материал со снегом и льдом, стены из сканов, леса на нижних склонах."""
from world import *
import nature_range as nr
from nature_ground import Nodes, grid_mesh, put

FADE = (925.0, 1335.0)             # к городу хребты растворяются в дымке: принимают цвет неба за ними
GONE = 1345.0                      # растаявший хребет уходит под землю, пока вечернее небо ещё не начало меняться (28 с)
Y_JOIN = (2950.0, 3700.0)          # предгорья сцены плавно переходят в рельеф хребта
_R = None


def data():
    """Карты хребта, уже сшитые с предгорьями сцены; шов и уклоны считаются один раз и лежат в gen."""
    global _R
    if _R is None:
        if not os.path.exists(nr.FILE):
            nr.generate()
        tr._grid()
        p = os.path.join(ROOT, "gen", "nature_joined_%d_%s.npz" % (os.path.getmtime(nr.FILE), tr.GRID_ID))
        if not os.path.exists(p):
            q = np.load(nr.FILE)
            D = {k: q[k] for k in q.files}
            X, Y = nr._grid(nr.CELL)
            w = tr.ss(*Y_JOIN, Y)
            f = Y < Y_JOIN[1]
            foot = np.zeros_like(X)
            foot[f] = tr.height(np.clip(X[f], -1490, 1390), np.minimum(Y[f], 2990))
            base = tr.ss(Y_JOIN[1] + 900, Y_JOIN[0], Y) * 60
            D["H"] = (np.where(f, foot * (1 - w), 0) + (D["H"] + base) * w).astype(np.float32)
            gy, gx = np.gradient(nr.smooth(D["H"], 3), nr.CELL)
            D["gx"], D["gy"] = gx.astype(np.float32), gy.astype(np.float32)
            np.savez(p + f".{os.getpid()}.npz", **D)
            os.replace(p + f".{os.getpid()}.npz", p)
        q = np.load(p)
        _R = {k: q[k].astype(np.float32) / (255 if q[k].dtype == np.uint8 else 1) for k in q.files}
        _R["X"], _R["Y"] = nr._grid(nr.CELL)
    return _R


def at(name, x, y):
    return nr.bil(data()[name], (x - nr.X0) / nr.CELL, (y - nr.Y0) / nr.CELL)


def shown():
    return CULL[0] < FADE[1]


def golden_sky(n):
    """Свечение цвета вечернего неба за точкой. Прозрачность здесь не годится: слоёв скал больше, чем допустимо отскоков, и дыры чернеют."""
    N, L = n.N, n.L
    w = bpy.context.scene.world.node_tree
    src = next(q for q in w.nodes if q.type == "TEX_ENVIRONMENT" and "table_mountain" in q.image.name)
    mp0 = src.inputs[0].links[0].from_node
    neg, mp, en = N.new("ShaderNodeVectorMath"), N.new("ShaderNodeMapping"), N.new("ShaderNodeTexEnvironment")
    neg.operation, neg.inputs[1].default_value = "MULTIPLY", (-1, -1, -1)
    for a in ("Location", "Rotation", "Scale"):
        mp.inputs[a].default_value = mp0.inputs[a].default_value
    en.image = src.image
    cl, ti = N.new("ShaderNodeVectorMath"), N.new("ShaderNodeVectorMath")
    cl.operation, cl.inputs[1].default_value = "MINIMUM", (4, 4, 4)
    ti.operation, ti.inputs[1].default_value = "MULTIPLY", (1.15, 1.0, .88)
    em = N.new("ShaderNodeEmission")
    L.new(n.geo.outputs["Incoming"], neg.inputs[0]); L.new(neg.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], en.inputs[0])
    L.new(en.outputs[0], cl.inputs[0]); L.new(cl.outputs[0], ti.inputs[0]); L.new(ti.outputs[0], em.inputs[0])
    return em.outputs[0]


def sink(o):
    """Убирает растаявший объект с глаз: без этого он остался бы пятном старого неба на темнеющем."""
    d = o.driver_add("location", 2).driver
    v = d.variables.new(); v.name, v.type = "x", "TRANSFORMS"
    v.targets[0].id, v.targets[0].transform_type, v.targets[0].transform_space = bpy.context.scene.camera, "LOC_X", "WORLD_SPACE"
    d.expression = f"-6000 * (x > {GONE})"


def far_wrap(n, sh, k):
    """Дымка ослаблена до доли k, чтобы хребет в 6 км не выцветал; к городу поверхность становится прозрачной."""
    N, L = n.N, n.L
    hz = N.new("ShaderNodeGroup"); hz.node_tree = bpy.data.node_groups["Haze"]
    L.new(sh, hz.inputs[0])
    m1 = N.new("ShaderNodeMixShader"); m1.inputs[0].default_value = k
    L.new(sh, m1.inputs[1]); L.new(hz.outputs[0], m1.inputs[2])
    cd = N.new("ShaderNodeCameraData")
    cx = n.ma("ADD", n.sep(n.P)[0], n.ma("MULTIPLY", n.sep(n.geo.outputs["Incoming"])[0], cd.outputs["View Distance"]))
    lp = N.new("ShaderNodeLightPath")
    f = n.ma("MULTIPLY", n.rng(cx, FADE[0], FADE[1], 0, 1, True), lp.outputs["Is Camera Ray"])
    m2 = N.new("ShaderNodeMixShader")
    L.new(f, m2.inputs[0]); L.new(m1.outputs[0], m2.inputs[1]); L.new(golden_sky(n), m2.inputs[2])
    L.new(m2.outputs[0], n.out.inputs[0])
    n.m["nohaze"] = 1


def rock_color(n, k=1.0):
    """Цвет породы: серый гнейс, ржавые потёки, наклонные пласты. Общий для склона и приставленных к нему стен."""
    x, y, z = n.sep(n.P)
    big = n.noise(.0042 * k, .36, .64, 5)
    c = n.mix((.150, .148, .150), (.215, .195, .172), big)
    c = n.mix(c, (.235, .165, .110), n.ma("MULTIPLY", n.noise(.0065 * k, .52, .70, 6), .55))
    s = n.ma("ADD", n.ma("ADD", z, n.ma("MULTIPLY", x, .22)), n.ma("ADD", n.ma("MULTIPLY", y, -.10), n.ma("MULTIPLY", n.noise(.006 * k, None, det=5), 60)))
    cv = n.N.new("ShaderNodeCombineXYZ"); n.L.new(s, cv.inputs[2])
    st = n.noise(.045 * k, .32, .68, 4, vec=cv.outputs[0])
    return n.mix(c, (.62, .60, .58), n.ma("MULTIPLY", st, .62), "MULTIPLY"), s


def snow_shade(n):
    c = n.mix((.80, .84, .90), (.66, .70, .76), n.noise(.02, .45, .75, 5))
    return c


def range_material(k_haze, scale=1.0, name="range"):
    n = Nodes(name)
    ma, mix = n.ma, n.mix
    rc, s = rock_color(n, 1 / scale)
    d1 = n.detail(n.tex("rock_face_03", 120 * scale, box=True), .16, 1.0)
    d2 = n.detail(n.tex("aerial_rocks_02", 330 * scale, box=True), .13, .8)
    det = ma("MULTIPLY", d1, d2)
    rock = mix(rc, det, 1.0, "MULTIPLY")
    scree = mix((.215, .205, .192), n.noise(.03 / scale, .25, .75, 7), .30, "MULTIPLY")
    alp = mix((.075, .092, .032), (.135, .120, .058), n.noise(.012 / scale, .38, .62, 5))
    wood = mix((.016, .027, .012), (.034, .047, .018), n.noise(.09 / scale, .3, .7, 4))
    br = ma("ADD", ma("MULTIPLY", ma("SUBTRACT", n.noise(.055 / scale, None, det=8, rough=.62), .5), 1.15), ma("MULTIPLY", ma("SUBTRACT", .9, det), .16))
    edge = lambda a, w=.10: n.rng(ma("ADD", n.at(a), br), .5 - w, .5 + w, 0, 1, True)
    c = mix(alp, scree, edge("scree", .2))
    c = mix(c, wood, edge("tree", .18))
    c = mix(c, rock, edge("rock", .16))
    sn = edge("snow", .09)
    snow = mix(snow_shade(n), (.40, .55, .66), ma("MULTIPLY", n.at("ice"), .55))
    c = mix(c, snow, sn)
    n.L.new(c, n.b.inputs["Base Color"])
    n.b.inputs["Roughness"].default_value, n.b.inputs["Specular IOR Level"].default_value = .9, .15
    dry = ma("SUBTRACT", 1, ma("MULTIPLY", sn, .88))
    h = n.N.new("ShaderNodeRGBToBW"); n.L.new(n.tex("rock_face_03", 120 * scale, "Displacement", True), h.inputs[0])
    b = n.bump(h.outputs[0], 11 * scale, dry)
    b = n.bump(n.noise(.016 / scale, None, det=10, typ="RIDGED_MULTIFRACTAL", rough=.64), 13 * scale, ma("MULTIPLY", dry, .75), b)
    b = n.bump(n.noise(.11 / scale, None, det=2), 9 * scale, ma("MULTIPLY", n.at("tree"), .9), b)                 # кроны издалека
    cr = n.noise(.035 / scale, None, det=3, typ="RIDGED_MULTIFRACTAL", vec=n.map((.25, 1.0, 1.0)))
    b = n.bump(cr, 5 * scale, n.at("ice"), b)                                                                       # трещины ледника
    n.L.new(b, n.b.inputs["Normal"])
    far_wrap(n, n.b.outputs[0], k_haze)
    return n.m


def kit_material(src, name, far=False):
    """Скан скалы в цвете нашей породы, со снегом (дальние) или дёрном (ближние) на верхних гранях."""
    n = Nodes(name)
    tc = n.N.new("ShaderNodeTexCoord")
    d = os.path.join(ASSETS, "models", src, "textures", src)

    def im(suf, color):
        t = n.N.new("ShaderNodeTexImage"); t.image = load_img(d + suf, color)
        n.L.new(tc.outputs["UV"], t.inputs[0])
        return t.outputs[0]
    rc, _ = rock_color(n, 1.0 if far else 3.2)
    c = n.mix(n.mix(rc, (1.25, 1.22, 1.18), 1.0, "MULTIPLY"), n.detail(im("_diff_2k.jpg", True), .135, 1.25), 1.0, "MULTIPLY")
    up = n.sep(n.geo.outputs["Normal"])[2]
    br = n.ma("MULTIPLY", n.ma("SUBTRACT", n.noise(.05 if far else .22, None, det=6), .5), .7)
    if far:
        k = n.ma("MULTIPLY", n.rng(n.ma("ADD", up, br), .60, .74, 0, 1, True), n.rng(n.sep(n.P)[2], 380, 560, 0, 1))
        c = n.mix(c, snow_shade(n), k)
    else:
        k = n.rng(n.ma("ADD", up, br), .50, .72, 0, 1, True)
        c = n.mix(c, n.mix((.060, .078, .026), (.12, .11, .048), n.noise(.06)), k)
    n.L.new(c, n.b.inputs["Base Color"])
    n.b.inputs["Roughness"].default_value, n.b.inputs["Specular IOR Level"].default_value = .88, .2
    nm = n.N.new("ShaderNodeNormalMap"); nm.inputs[0].default_value = 1.0
    n.L.new(im("_nor_gl_2k.exr", False), nm.inputs[1]); n.L.new(nm.outputs[0], n.b.inputs["Normal"])
    if far:
        far_wrap(n, n.b.outputs[0], .42)
    return n.m


def rock_kit(name, far):
    """Палитра отвесных сканов с нашим материалом."""
    from nature_plants import palette
    out = []
    for src in ("rock_face_01", "rock_face_02"):
        ms, al = append_model(src)
        o = ms[0]
        for c in list(o.users_collection):
            c.objects.unlink(o)
        o.data.materials.clear(); o.data.materials.append(kit_material(src, f"{name}_{src}", far))
        o.location = (0, 0, 0); o.modifiers.clear()
        out.append(o)
    return palette(name, out)


# у обоих сканов лицевая поверхность сама завалена назад: её середина и наклон (рад)
SCAN = ((0.0, 1.9, 2.5, .80), (-.4, 1.5, 2.3, .90))


def fit_walls(x, y, s, H, grad, rng, out=.55):
    """Облицовывает склон сканами: лицо скана ложится по нормали, лишнее уходит внутрь горы.
    Возвращает точки, повороты, масштабы, номера сканов и маску тех, чей верх не торчит над гребнем."""
    n = len(x)
    gx, gy = grad(x, y)
    sl = np.maximum(np.hypot(gx, gy), 1e-6)
    hx, hy = gx / sl, gy / sl
    idx = rng.integers(0, len(SCAN), n)
    c = np.array(SCAN)[idx]
    rx = np.clip(np.arctan(sl) - c[:, 3], -.6, .55) + rng.normal(0, .10, n)
    rz = np.arctan2(gy, gx) - np.pi / 2 + rng.normal(0, .34, n)
    scl = np.stack([s * rng.uniform(.85, 1.4, n), s, s * rng.uniform(.85, 1.3, n)], -1)

    def turn(q):
        """Локальная точка скана -> смещение в мире (сначала наклон, потом разворот)."""
        a, b, z = (q * scl).T
        b, z = b * np.cos(rx) - z * np.sin(rx), b * np.sin(rx) + z * np.cos(rx)
        return np.stack([a * np.cos(rz) - b * np.sin(rz), a * np.sin(rz) + b * np.cos(rz), z], -1)
    nz = 1 / np.sqrt(1 + sl ** 2)
    nor = np.stack([-hx * sl * nz, -hy * sl * nz, nz], -1)
    P = np.stack([x, y, H(x, y)], -1) + nor * (s * out)[:, None] - turn(c[:, :3])
    ok = np.ones(n, bool)
    for a, b, z, lim in ((-2.3, 3.6, 4.4, 1.3), (0, 4.2, 4.8, 1.3), (2.3, 3.6, 4.4, 1.3), (-2.8, 1.5, 2.2, 2.2), (2.8, 1.5, 2.2, 2.2)):
        q = P + turn(np.tile([a, b, z], (n, 1)))
        ok &= q[:, 2] < H(q[:, 0], q[:, 1]) + lim * s
    return P, np.stack([rx, 0 * rx, rz], -1), scl, idx, ok


def walls(C, rng):
    """Стены главного хребта: сканы 50–170 м на самых крутых гранях."""
    data()
    n = 60000
    x, y = rng.uniform(-2500, 3100, n), rng.uniform(3900, 6900, n)
    sl = np.hypot(at("gx", x, y), at("gy", x, y))
    r = rng.random(n)
    k = (sl > .95) & (at("rock", x, y) > .5) & (at("snow", x, y) < .5) & (at("H", x, y) > 300) & (r < .05 + .10 * tr.ss(1.0, 1.8, sl)) & (at("gy", x, y) > -.35)
    x, y = x[k], y[k]
    s = rng.uniform(8, 21, len(x)) * (1 + .35 * tr.ss(500, 900, at("H", x, y)))
    P, rot, scl, idx, ok = fit_walls(x, y, s, lambda a, b: at("H", a, b), lambda a, b: (at("gx", a, b), at("gy", a, b)), rng)
    o = scatter("range_walls", P[ok], rot[ok], scl[ok], idx[ok], rock_kit("lib_wall_far", True), C)
    print("range_walls", int(ok.sum()), "of", len(ok))
    return o


def cliffs(C, rng):
    """Стены предгорий: сканы 25–80 м на обрывах уступов, видны во всех деталях."""
    P = []
    for b in tr.BUTTES:
        n = int(b[2] * b[3] / 9)
        x, y = b[0] + rng.uniform(-1.35, 1.35, n) * b[2], b[1] + rng.uniform(-1.4, 1.3, n) * b[3]
        w = tr.butte(x, y, *b)[1]
        k = (w > .16) & (rng.random(n) < .75)
        P.append(np.stack([x[k], y[k], 0 * x[k] + b[4]], -1))
    x, y, h = np.concatenate(P).T
    m = x < 1380
    x, y, h = x[m], y[m], h[m]
    e = 5.0
    g = lambda a, b: ((tr.height(a + e, b) - tr.height(a - e, b)) / (2 * e), (tr.height(a, b + e) - tr.height(a, b - e)) / (2 * e))
    s = rng.uniform(3.6, 10.5, len(x)) * (.55 + h / 150)
    P, rot, scl, idx, ok = fit_walls(x, y, s, tr.height, g, rng, .6)
    scatter("cliffs", P[ok], rot[ok], scl[ok], idx[ok], rock_kit("lib_wall_near", False), C)
    print("cliffs", int(ok.sum()), "of", len(ok))


def range_sun(objs):
    """Солнце стоит почти за хребтом, и его склоны к нам тёмные. Кинопрем: отдельный боковой свет только для дальних гор."""
    src = bpy.data.objects.get("sun")
    if not src:
        return
    c = bpy.data.collections.new("range_lit")
    for o in objs:
        c.objects.link(o)
    li = bpy.data.lights.new("range_sun", "SUN")
    li.angle = math.radians(.6)
    o = add(bpy.data.objects.new("range_sun", li))
    o.rotation_euler = sun_dir(-104, 33).to_track_quat("Z", "Y").to_euler()
    o.light_linking.receiver_collection = c
    for path, i in (("energy", -1), ("color", 0), ("color", 1), ("color", 2)):
        d = li.driver_add(path, i) if i >= 0 else li.driver_add(path)
        d = d.driver; d.type = "AVERAGE"
        v = d.variables.new(); v.type = "SINGLE_PROP"
        v.targets[0].id_type, v.targets[0].id = "LIGHT", src.data
        v.targets[0].data_path = path if i < 0 else f"{path}[{i}]"


def build(C, rng):
    if not shown():
        return
    D = data()
    m = range_material(.42)
    X, Y, H = D["X"], D["Y"], D["H"]
    cx, cy = X[:-1, :-1], Y[:-1, :-1]
    keep = in_view(cx, cy, CULL[0], CULL[1], 80, .40) & (cy < 7350)
    o, use = grid_mesh("range", X, Y, H, m, C, keep)
    for a in ("snow", "ice", "tree", "rock", "scree"):
        put(o.data, a, D[a], use)
    w = walls(C, rng)
    # второй хребет, 13–17 км: тот же рельеф, отражённый и растянутый, бледный от воздуха
    q = slice(None, None, 2)
    k = 2.35
    X2, Y2, H2 = (300 - X[q, q]) * k + 200, (Y[q, q] - 3700) * k + 11200, H[q, q] * 1.62 + 60
    keep = in_view(X2[:-1, :-1], Y2[:-1, :-1], CULL[0], CULL[1], 250, .40) & (Y[q, q][:-1, :-1] > 3900) & (Y[q, q][:-1, :-1] < 7000)
    o2, use = grid_mesh("range2", X2[:, ::-1], Y2, H2[:, ::-1], range_material(.86, k, "range2"), C, keep[:, ::-1])
    for a in ("snow", "ice", "tree", "rock", "scree"):
        put(o2.data, a, D[a][q, q][:, ::-1], use)
    range_sun([q_ for q_ in (o, w, o2) if q_])
    for q_ in (o, w, o2):
        if q_:
            sink(q_)
