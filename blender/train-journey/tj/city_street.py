"""Земля города: мостовые, тротуары с бортами, разметка, набережные, парк за мостом и вся уличная мебель."""
from city_plan import *
from city_props import *
import city_mats as cm


ROAD_END = 2282.0                                         # дальше сквер: асфальт и газон обязаны сойтись, иначе между ними видна яма


def grid(name, xs, ys, zf, mat, C, skirt=0.0):
    """Полотно по сетке с заданной высотой; skirt — вертикальный борт по контуру."""
    X, Y = np.meshgrid(xs, ys); Z = zf(X, Y); nx, ny = len(xs), len(ys)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel()
    f = np.stack([i, i + 1, i + nx + 1, i + nx], -1)
    if skirt:
        k = np.arange(nx * ny).reshape(ny, nx); r = np.concatenate([k[0], k[1:, -1], k[-1, ::-1][1:], k[::-1, 0][1:]])
        n = len(v); low = v[r] - [0, 0, skirt]; v = np.concatenate([v, v[r], low]); m = len(r); a = np.arange(m - 1)
        f = np.concatenate([f, np.stack([n + a + 1, n + a, n + m + a, n + m + a + 1], -1)])
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.astype(np.float32).ravel())
    me.loops.add(len(f) * 4); me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(len(f), dtype=np.int32) * 4); me.update(calc_edges=True); me.materials.append(mat)
    return add(bpy.data.objects.new(name, me), C)


def paint_mat():
    """Разметка: стёртая белая краска."""
    q = cm.Net("c_marks"); P = q.node("NewGeometry", out="Position")
    q.put(q.b.inputs["Base Color"], q.vec("SCALE", (.55, .54, .50), scale=q.rng(q.noise(P, 2.5, 6, .7), .35, .6, .25, 1.0))); q.b.inputs["Roughness"].default_value = .45
    return q.m


def ground(C):
    asph, pave, marks = cm.street_ground("c_asphalt", "asphalt"), cm.street_ground("c_pave", "pave"), paint_mat()
    G = Geo()
    if visible(1675., 300., 330):
        grid("city_base", np.arange(X0, QUAY + 1, 5.0), np.concatenate([np.arange(30, 130, 10.0), np.arange(130, 616, 5.0)]), gz, asph, C, 1.5)
        for a, b in COLS:                                    # квартальные плиты с бортом
            for y in np.arange(FRONT, 560, PITCH):
                grid("block", np.linspace(a - 3.2, b + 3.2, 12), np.arange(y - (14 if y == FRONT else 4), y + DEPTH + 4.1, 3.0), lambda x_, y_: gz(x_, y_) + .15, pave, C, .3)
        grid("boulevard", np.arange(1580, QUAY - 8, 6.0), np.array((47.0, 50.5, 54.0)), lambda x_, y_: gz(x_, y_) + .15, pave, C, .3)
        grid("west_quay", np.array((1778.0, 1784, QUAY)), np.arange(54, 560, 6.0), lambda x_, y_: 0 * x_ + SZ, pave, C, .3)
        y = np.arange(90, 330, 6.0); G.boxes(np.stack([np.full(len(y), 1566.0), y, gz(1566.0, y) + .012], -1), (.14, 2.6, .01), 0)
        # переходы у перекрёстков
        for x in (1639.0, 1707.0, 1772.0):
            q = np.arange(37.0, 46.5, .95); G.boxes(np.stack([np.full(len(q), x), q, np.full(len(q), RZ + .012)], -1), (3.6, .48, .01), 0)
    if visible(2030., 45., 270):
        grid("quay_road", np.append(np.arange(QUAY, ROAD_END, 14.0), ROAD_END), np.array((30.0, 41, 48, 55)), lambda x_, y_: 0 * x_ + RZ, asph, C, 2.5)
        for a, b in ((QUAY - 8, BRX - 9), (BRX + 9, 2296.0)):
            grid("quay_walk", np.linspace(a, b, 12), np.array((47.0, 50, 53.6)), lambda x_, y_: 0 * x_ + SZ, pave, C, .3)
    if visible(1920., 41.5, 350):
        x = np.arange(1584, 2250, 9.0); G.boxes(np.concatenate([np.stack([x, np.full(len(x), y), np.full(len(x), RZ + .012)], -1) for y in (39.2, 43.8)]), (3.0, .13, .01), 0)
        G.boxes([(1917, 41.38, RZ + .012), (1917, 41.62, RZ + .012), (1917, 36.6, RZ + .012), (1917, 46.5, RZ + .012)], (664, .12, .01), 0)
    # гранитная стенка и парапет: вдоль дороги и по западному берегу
    Q = Geo(); gr = (.27, .255, .24)
    if visible(2030., 53., 270):
        for a, b in ((QUAY, BRX - 8), (BRX + 8, 2330.0)):
            L = b - a; c = (a + b) / 2
            Q.boxes([(c, 54.1, -7.4)], (L, 1.0, 5.2), STONE, (.20, .19, .18)); Q.boxes([(c, 54.15, -4.74)], (L + .4, 1.4, .16), STONE, gr)
            Q.boxes([(c, 54.0, -4.30)], (L, .34, .72), STONE, gr); Q.boxes([(c, 54.0, -3.88)], (L + .1, .56, .15), STONE, np.array(gr) * 1.15); s = np.arange(a + .6, b, 8.0); Q.boxes(np.stack([s, np.full(len(s), 54.0), np.full(len(s), -4.24)], -1), (.95, .62, 1.05), STONE, np.array(gr) * 1.1)
    if visible(QUAY, 300., 260):
        Q.boxes([(QUAY + .5, 296, -7.4)], (1.0, 486, 5.2), STONE, (.20, .19, .18)); Q.boxes([(QUAY + .3, 296, -4.3)], (.34, 484, .72), STONE, gr); Q.boxes([(QUAY + .3, 296, -3.88)], (.56, 484, .15), STONE, np.array(gr) * 1.15); s = np.arange(58, 538, 8.0); Q.boxes(np.stack([np.full(len(s), QUAY + .3), s, np.full(len(s), -4.24)], -1), (.62, .95, 1.05), STONE, np.array(gr) * 1.1)
    G.build("marks", [marks], C, lamps=False); Q.build("quays", materials_cached(), C, lamps=False)


def grass():
    q = cm.Net("c_lawn"); P = q.node("NewGeometry", out="Position"); t = q.N.new("ShaderNodeTexImage"); t.image = load_img(os.path.join(ASSETS, "textures/leafy_grass/Diffuse.jpg")); q.L.new(q.vec("SCALE", P, scale=1 / 2.2), t.inputs[0])
    q.put(q.b.inputs["Base Color"], q.vec("SCALE", q.vec("MULTIPLY", t.outputs[0], (.62, 1.0, .66)), scale=q.rng(q.noise(P, .3, 5), .3, .7, .26, .55))); q.b.inputs["Roughness"].default_value = .9
    q.put(q.b.inputs["Normal"], q.node("Bump", {"Strength": .8, "Distance": .06, "Height": t.outputs[0]}))
    return q.m


def park(C, rng, T, items):
    """За мостом дорога кончается: сквер спускается к валунам, и город плавно переходит в дикий берег."""
    x, y = np.arange(2430.0, 2280, -4), None
    zf = lambda X, Y: np.interp(X, [2290, 2330, 2400, 2440, 2480], [SZ - .02, -4.9, -5.3, -5.62, -6.5]) + .10 * tr.fbm(X / 9, Y / 9, 3, 7) - 2.6 * tr.ss(52.5, 57, Y + 1.2 * tr.fbm(X / 6, Y / 6, 2, 9)) * tr.ss(2320, 2336, X)
    if visible(2360., 40., 90):
        grid("lawn", np.arange(2296, 2482, 2.5), np.concatenate([np.arange(16, 50, 3.0), np.arange(50, 59, 1.0)]), zf, grass(), C, .8)
        # от конца дороги до сквера: бортовой камень и газон, дальняя сторона занята тротуаром набережной
        grid("lawn_start", np.linspace(ROAD_END, 2296, 7), np.append(np.arange(16, 47, 3.0), 47.0), zf, grass(), C, .8)
        grid("road_kerb", np.array((ROAD_END - 1.2, ROAD_END + .1)), np.arange(28, 48, 3.0), lambda X, Y: 0 * X + SZ, bpy.data.materials.get("c_pave") or cm.street_ground("c_pave", "pave"), C, .3)
        grid("path", np.arange(2294, 2420, 6.0), np.array((44.0, 45.2, 46.4)), lambda X, Y: zf(X, Y) + .05, bpy.data.materials.get("c_pave") or cm.street_ground("c_pave", "pave"), C)
        lib = library("lib_cityrock", [("namaqualand_boulders_01", [o for o in _boulders()])])
        n = 60; bx = np.sort(rng.uniform(2326, 2446, n)); by = 55.2 + rng.uniform(-1.6, 1.8, n); k = len(lib.objects)
        if k:
            scatter("city_rocks", np.stack([bx, by, zf(bx, by) - .25], -1), rng.uniform(-.4, .4, (n, 3)) + np.array([0, 0, 1]) * rng.uniform(0, 6.28, (n, 1)), rng.uniform(.5, 1.5, n), rng.integers(0, k, n), lib, C)
    for x, y, s, i in ((2306, 50.0, 1.05, 1), (2322, 37.5, 1.2, 0), (2338, 50.5, .95, 2), (2357, 39, 1.25, 1), (2371, 51, 1.0, 0), (2392, 48.5, 1.1, 1), (2409, 38, .9, 2)):
        T.append((x, y, float(zf(np.array(x), np.array(y))) - .05, x * 1.7, s, i))
    for x in (2304.0, 2328, 2352, 2376, 2400):
        items.append((x, 47.6, float(zf(np.array(x), np.array(47.6))), 0, 1.0, LANTERN))


def _boulders():
    p = os.path.join(ASSETS, "models/namaqualand_boulders_01/namaqualand_boulders_01.blend")
    with bpy.data.libraries.load(p) as (src, dst):
        names = list(src.objects)
    lod = [n for n in names if "LOD1" in n] or [n for n in names if "LOD" in n] or names
    return lod[:6]


def furniture(C, rng, X):
    """Расставляет мебель, деревья, прохожих и припаркованные машины; возвращает точки фонарей для ламп."""
    I, T, P, lamps = [], [], [], []
    z0 = lambda x, y: float(gz(x, y)) + .15 if x < QUAY else SZ
    for x in np.arange(1590, 2246, 27.0):                    # дорожные фонари
        I.append((x, 48.0, z0(x, 48.), 0, 1.0, LAMP)); lamps.append((x, 45.6, SZ + 7.3, "road"))
    for x in np.arange(1583, 1766, 20.0):                    # фонари у домов
        if min(abs(x - c) for c in (1639, 1707)) > 7:
            I.append((x, 66.0, z0(x, 66.), 0, 1.15, LANTERN)); lamps.append((x, 66.0, SZ + 4.4, "walk"))
    for x in np.arange(QUAY + 8, BRX - 12, 24.0):            # фонари на парапете
        I.append((x, 54.0, -3.8, 0, .8, LANTERN)); lamps.append((x, 54.0, -.75, "quay"))
    for y in np.arange(70, 540, 22.0):
        I.append((QUAY + .3, y, -3.8, 1.57, .8, LANTERN))
    for y in np.arange(92, 320, 26.0):
        for x in (1574.0, 1636.6, 1711.4, 1767.0):
            I.append((x, y, z0(x, y), 0, 1.15, LANTERN))
            if y < 130: lamps.append((x, y, z0(x, y) + 4.4, "walk"))
    # в глубине улиц одна лампа двойной силы стоит за два фонаря: видно только общее пятно света
    lamps += [(QUAY + .3, y, -.75, "quay") for y in (70.0, 92, 114)] + [(QUAY + .3, y, -.75, "quay2") for y in (147.0, 191, 235, 279)]
    lamps += [(x, y, z0(x, y) + 4.4, "walk2") for y in (157.0, 209.0) for x in (1574.0, 1636.6, 1711.4, 1767.0)]
    # деревья: редкий ряд на тротуаре, бульвар, набережные, край полей
    for x in np.arange(1588, 1764, 13.5):
        if min(abs(x - c) for c in (1639, 1707)) > 6 and rng.random() < .62: T.append((x + rng.uniform(-1, 1), 68.5, z0(x, 68.5), rng.uniform(0, 6), rng.uniform(.68, .92), int(rng.integers(0, 3))))
    for x in np.arange(1596, 1776, 25.0):
        if rng.random() < .55: T.append((x + 13, 51.8, z0(x, 52.), rng.uniform(0, 6), rng.uniform(.72, .9), int(rng.integers(0, 3))))
        for q in range(4):
            T.append((x + 2.2 * q, 52.6, z0(x, 52.), 0, 1.0, 3))
        I.append((x + 5, 50.2, z0(x, 50.), 0, 1.0, BENCH)); I.append((x + 7.2, 50.4, z0(x, 50.), 0, 1.0, BIN))
    for y in np.arange(64, 545, 11.0):
        T.append((1780.5, y + rng.uniform(-1, 1), SZ, rng.uniform(0, 6), rng.uniform(.75, 1.0), int(rng.integers(0, 3))))
    for x, y, s in ((1553, 58, 1.3), (1549, 74, 1.5), (1554, 92, 1.2), (1545, 110, 1.6), (1552, 131, 1.4), (1541, 48, 1.1), (1551, 156, 1.6), (1538, 90, 1.5)):
        T.append((x, y, float(tr.height(np.array(x * 1.), np.array(y * 1.))) - .1, x, s, int(x) % 3))
    for x in np.arange(1812, 2240, 61.0):
        x = 1600.75 + 27 * min(round((x - 1600.75) / 27), 23)   # последняя пара не ближе 20 м к мосту; пара деревьев посередине между дорожными фонарями: в упор лампа делала крону кислотной
        for d in (0, 5.5): T.append((x + d, 49.6, SZ, rng.uniform(0, 6), rng.uniform(.7, .85), int(rng.integers(0, 3))))
    for x in np.arange(1806, 2240, 24.0):                    # набережная: скамейки лицом к воде, урны
        I.append((x + rng.uniform(-3, 3), 52.0, SZ, math.pi, 1.0, BENCH)); I.append((x + 5, 52.4, SZ, 0, 1.0, BIN))
    # между домами и дорогой
    for x, y, r, k in ((1604, 65.4, 0, SHELTER), (1722, 65.4, 0, SHELTER), (1660, 67.2, 0, KIOSK), (1747, 67.0, 0, KIOSK), (1633.5, 65.0, 0, LIGHTS), (1645.0, 47.8, math.pi, LIGHTS), (1701.4, 65.0, 0, LIGHTS), (1713.0, 47.8, math.pi, LIGHTS), (1766.0, 47.8, math.pi, LIGHTS), (1597, 65, 0, SIGNPOST), (1689, 65, 0, SIGNPOST), (1757, 65, 0, SIGNPOST)):
        I.append((x, y, z0(x, y), r, 1.0, k))
    for a, m in ((1592, 3), (1612, 4), (1650, 4), (1681, 3), (1716, 3), (1741, 4)):
        for q in range(m):
            I.append((a + q * 2.6, 75.3 + .5 * (q % 2), z0(a, 75.), rng.uniform(-.2, .2), 1.0, TABLES))
            if rng.random() < .7: P.append((a + q * 2.6 + .8, 75.2, z0(a, 75.) - .28, math.pi + rng.uniform(-.4, .4), 1.0, 8))
    for a, b in ((1578, 1630), (1648, 1698), (1716, 1762)):
        for x in np.arange(a, b, 5.8):
            I.append((x, 77.2, z0(x, 77.), 0, 1.0, PLANTER)) if rng.random() < .30 else None
        for x in np.arange(a, b, 2.4):
            I.append((x, 64.4, z0(x, 64.4), 0, .95, BOLLARD))
        for x in rng.uniform(a, b, 4):
            I.append((x, 65.6, z0(x, 65.6), 1.45 + rng.uniform(-.1, .1), 1.0, BIKE)); I.append((x + .7, 65.6, z0(x, 65.6), 1.5, 1.0, BIKE))
        n = 24                                               # прохожие
        for x, y in zip(rng.uniform(a, b, n), 66 + 10.5 * rng.random(n) ** .8):
            i = int(rng.choice(10, p=[.13] * 7 + [.03] * 3)); P.append((x, y, z0(x, y), rng.choice([0, math.pi]) + rng.normal(0, .35), 1.0, i))
    for x in np.sort(rng.uniform(1800, 2240, 44)):
        P.append((x, rng.uniform(48.2, 52.8), SZ, rng.choice([0, math.pi]) + rng.normal(0, .25), 1.0, int(rng.choice(10))))
    for y in rng.uniform(58, 330, 34):
        P.append((rng.uniform(1782, 1789), y, SZ, rng.choice([1.57, -1.57]) + rng.normal(0, .3), 1.0, int(rng.choice(10))))
    for x, y, z, r, k in X.people:                           # посетители и манекены за витринами
        P.append((x, y, z, r, 1.0, 10 + int(abs(x * 7.3 + y)) % 2 if k == "doll" else 7 + int(abs(x * 5.1 + y)) % 3))
    return I, T, P, lamps


def parked(rng):
    """Припаркованные машины вдоль местного проезда и на набережной: (x, y, z, поворот, масштаб, номер модели)."""
    R = []
    for y, r, xa, xb in ((55.3, 0, 1580, 1762), (62.7, math.pi, 1580, 1762)):
        x = xa
        while x < xb:
            x += rng.uniform(5.3, 6.4)
            if rng.random() < .80 and min(abs(x - c) for c in (1639, 1707, 1604, 1722)) > 6.5:
                R.append((x, y, float(gz(x, y)), r, 1.0, int(rng.integers(0, 10))))
    for y in np.arange(66, 330, 6.0):
        if rng.random() < .7: R.append((1776.4, y, RZ, 1.57, 1.0, int(rng.integers(0, 10))))
        for x, r in ((1642.0, 1.57), (1709.6, 1.57), (1571.4, -1.57)):
            if y > 84 and rng.random() < .6: R.append((x + 1.2, y, float(gz(x, y)), r, 1.0, int(rng.integers(0, 10))))
    return R
