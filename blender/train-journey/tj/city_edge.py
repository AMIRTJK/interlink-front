"""Окраина: дома с садами на склоне между полями и первой улицей, роща у пути, лес на холмах за мысом."""
from city_plan import *
from city_house import *

XV, YV = np.array((1., 0, 0)), np.array((0, 1., 0))
# ряд домов: y фасада, левый край, этажи, подробный ли дом
ROWS = ((152., 1503., 2, True), (207., 1486., 3, True), (268., 1474., 3, True), (334., 1462., 3, False), (408., 1450., 4, False))
RIGHT = 1548.0
OAK, OAK2, ASH, BUSH, BUSH2, GROVE = range(6)


def ground_z(x, y):
    return tr.height(np.asarray(x, float), np.asarray(y, float))


def wood_lib():
    return palette("lib_citywood", [tree("oak_a", 21, 11.5, 4.9, 2.6, 7000, (.088, .145, .042), .30), tree("oak_b", 22, 14.0, 5.6, 3.2, 8000, (.080, .132, .044), .33), tree("ash", 23, 9.0, 3.6, 2.4, 5200, (.110, .160, .046), .26),
                                    tree("bush_a", 24, 2.0, 1.5, .25, 2600, (.095, .150, .046), .12), tree("bush_b", 25, 3.0, 2.0, .35, 3000, (.105, .150, .044), .15), tree("grove", 26, 15.0, 8.0, 3.0, 3600, (.044, .074, .030), .95)])


def houses(C):
    """Ряды домов поднимаются по склону; каждый стоит на своей отметке. Свет подъездов не заказываем: издали его не видно."""
    G = Geo()
    for r, (y0, xa, fl, fine) in enumerate(ROWS):
        x, i, rg = xa, 0, np.random.default_rng(8100 + r)
        while x < RIGHT - 9:
            w, sd, st, f = float(rg.uniform(11, 15)), int(rg.integers(1 << 30)), str(rg.choice(["town", "town", "paris"])), fl + int(rg.integers(0, 2))
            gap = float(rg.uniform(3, 8)) if rg.random() < .45 else 0.0
            z = float(np.min(ground_z(np.linspace(x, x + w, 5), np.full(5, y0)))) - .15
            if x + w <= RIGHT and visible(x + w / 2, y0, w / 2 + 8):
                if fine: house(G, Extras(), np.random.default_rng(sd), (x, y0, z), XV, -YV, w, 11.0, st, f, left=True, right=True, lod=1, shops=False)
                else: plain(G, np.random.default_rng(sd), (x, y0, z), XV, -YV, w, 12.0, f, True, True)
            x += w + gap; i += 1
    return G


def slope(C, T, I):
    """Склон у первой улицы: дома, живые изгороди перед ними, садовые деревья и кусты до самого пути."""
    if not visible(1500., 260., 260):
        return
    houses(C).build("edge_houses", materials_cached(), C)
    rng, W = np.random.default_rng(81), []
    for y0, xa, fl, fine in ROWS[:3]:
        for x in np.arange(xa - 6, RIGHT, 2.2):
            T.append((x, y0 - 6.5, float(ground_z(x, y0 - 6.5)) - .1, 0, 1.15, 3))
    for y in np.arange(92, 340, 26.0):
        I.append((1558.6, y, float(gz(1558.6, y)), 0, 1.15, 1))
    X, Y = np.meshgrid(np.arange(1432, 1555, 8.5), np.arange(84, 600, 8.5))
    x, y = (X + rng.uniform(-3.6, 3.6, X.shape)).ravel(), (Y + rng.uniform(-3.6, 3.6, X.shape)).ravel()
    p = (.12 + .30 * tr.ss(1440, 1495, x)) * (.45 + .55 * tr.ss(110, 190, y)) * (1 + 1.1 * tr.fbm(x / 34, y / 34, 2, 811)); on = rng.random(len(x)) < p
    for y0, xa, fl, fine in ROWS:
        on &= ~((y > y0 - 8.5) & (y < y0 + 15) & (x > xa - 5)); on &= ~((y > y0 - 26) & (y < y0) & (x > xa - 2) & (rng.random(len(x)) < .55))
    on &= x < 1552; k = rng.choice([OAK, OAK2, ASH, ASH, BUSH2], len(x)); s, a = rng.uniform(.62, 1.05, len(x)), rng.uniform(0, 6.28, len(x))
    W += [(x[i], y[i], float(ground_z(x[i], y[i])) - .2, a[i], s[i], int(k[i])) for i in np.nonzero(on)[0]]
    X, Y = np.meshgrid(np.arange(1470, 1557, 2.6), np.arange(20, 150, 2.6))   # кусты куртинами: вблизи закрывают голую землю
    x, y = (X + rng.uniform(-1.2, 1.2, X.shape)).ravel(), (Y + rng.uniform(-1.2, 1.2, X.shape)).ravel()
    on = (tr.fbm(x / 16, y / 11, 3, 821) + .34 * tr.ss(1478, 1520, x) - .10 > .39) & (rng.random(len(x)) < .62) & (x < 1554 - .05 * np.clip(y - 60, 0, 60)); k, s, a = rng.integers(3, 5, len(x)), rng.uniform(.55, 1.25, len(x)), rng.uniform(0, 6.28, len(x))
    W += [(x[i], y[i], float(ground_z(x[i], y[i])) - .1, a[i], s[i], int(k[i])) for i in np.nonzero(on)[0]]
    print("EDGE", len(W)); put("edge_wood", wood_palette(), W, C)


def hills(C):
    """Холмы за дальним берегом ночью были голыми: сплошной лес даёт спокойный тёмный силуэт."""
    if not visible(2450., 950., 420):
        return
    rng = np.random.default_rng(82)
    X, Y = np.meshgrid(np.arange(2190, 2760, 13.0), np.arange(640, 1330, 15.0))
    x, y = (X + rng.uniform(-6, 6, X.shape)).ravel(), (Y + rng.uniform(-7, 7, X.shape)).ravel(); z = ground_z(x, y)
    on = (z > -3.5) & (rng.random(len(x)) < .55 + 1.2 * tr.fbm(x / 90, y / 110, 3, 831)); k = np.where(rng.random(len(x)) < .7, GROVE, OAK2); s, a = rng.uniform(.6, 1.15, len(x)), rng.uniform(0, 6.28, len(x))
    print("HILLS", int(on.sum())); put("edge_hills", wood_palette(), [(x[i], y[i], z[i] - .6, a[i], s[i], int(k[i])) for i in np.nonzero(on)[0]], C)


def wood_palette():
    return bpy.data.collections.get("lib_citywood") or wood_lib()
