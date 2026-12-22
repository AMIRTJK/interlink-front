"""Дальний берег: стенка с прогулочной аллеей, ряд домов у воды, собор, часовая башня, причалы, панорама башен, мыс с маяком."""
from city_tower import *
from city_props import LANTERN, IRON

# доминанты: x, y, высота, силуэт, ширина
HEROES = ((1702, 780, 128, "deco", 34), (1772, 700, 100, "box", 34), (1826, 800, 160, "oval", 40), (1866, 1010, 214, "obelisk", 44), (1909, 705, 112, "arch", 32), (1950, 880, 178, "chisel", 40), (1992, 770, 122, "notch", 34),
          (2022, 980, 206, "needle", 44), (2064, 715, 98, "wedge", 36), (2098, 850, 150, "twist", 40), (2140, 690, 84, "twin", 34), (2176, 900, 176, "deco", 44), (2222, 760, 116, "oval", 36), (2270, 850, 104, "chisel", 32), (2318, 740, 66, "box", 30))
PZ = -4.0


def base_z(x, y):
    return max(float(tr.height(np.array(x * 1.), np.array(y * 1.))), PZ) - 2.0


def skyline(C):
    """Доминанты расставлены вручную, между ними — рядовая застройка ниже их плеч."""
    G = Geo()
    for i, (x, y, h, f, w) in enumerate(HEROES):
        if visible(x, y, 50): z = base_z(x, y); tower(G, np.random.default_rng(300 + i), x, y, z, h - z, f, w)
    rng = np.random.default_rng(43)
    for y0, dx, hs in ((602, 31, 1.0), (648, 36, 1.25), (712, 42, 1.5), (800, 50, 1.75), (905, 58, 2.1), (1040, 70, 2.5), (1230, 90, 2.9)):
        x = 1640 - .10 * (y0 - 600)
        while x < 2420:
            x += dx * rng.uniform(.75, 1.3); y = y0 + rng.uniform(-12, 12); sd, u, f, w = int(rng.integers(1 << 30)), rng.random(), rng.random(), rng.uniform(20, 31)
            env = 14 + 34 * math.exp(-((x - 1880) / 130) ** 2) + 30 * math.exp(-((x - 2130) / 110) ** 2)
            h = env * hs * (.55 + .75 * u) * (1 - .85 * float(tr.ss(2230, 2400, np.array(x + .1 * (y - 600)))))
            if h < 9 or any(abs(x - q[0]) < (q[4] + w) * .52 and abs(y - q[1]) < 34 for q in HEROES): continue
            if not visible(x, y, 40): continue
            z = base_z(x, y); r = np.random.default_rng(sd)
            if h < 34: plain(G, r, (x - w / 2, y - 8, z + 2), (1, 0, 0), (0, -1, 0), w, 16, max(3, int(h / 3.2)))
            else: tower(G, r, x, y, z, h, "box" if f < .55 else "notch" if f < .70 else "deco" if f < .80 else "oval" if f < .90 else "wedge", w)
    return G


def waterfront(C, I, T, L):
    """Первый ряд у воды: стенка, аллея с фонарями и деревьями, плотная застройка с витринами."""
    G = Geo(); st = (.30, .28, .25)
    if visible(2070., SHORE, 380):
        G.boxes([(2070, SHORE + .5, -7.5)], (580, 1.0, 7.0), STONE, st, skip=(1,)); G.boxes([(2070, SHORE + .4, PZ + .45)], (580, .5, .95), STONE, np.array(st) * 1.15); G.quads([[(1780, SHORE + 1, PZ), (2360, SHORE + 1, PZ), (2360, 575, PZ), (1780, 575, PZ)]], CONCR, (.18, .175, .17))
        s = np.arange(1790, 2356, 13.0); G.boxes(np.stack([s, np.full(len(s), SHORE - .05), np.full(len(s), -6.0)], -1), (1.2, .5, 4.4), STONE, np.array(st) * .9)
    rng = np.random.default_rng(44); x = 1793.0
    while x < 2352:
        w, fl, sd, gap = float(rng.uniform(13, 27)), int(rng.integers(4, 9)), int(rng.integers(1 << 30)), rng.random() < .10
        if abs(x + w / 2 - 1962) < 38 or abs(x + w / 2 - BRX) < 16: x += 6; continue
        if gap: x += 12; continue
        if visible(x, 556, 40): plain(G, np.random.default_rng(sd), (x, 553 + 3 * (sd % 3), PZ), (1, 0, 0), (0, -1, 0), w, 17, fl)
        x += w + (.05 if rng.random() < .7 else 4.0)
    for x in np.arange(1796, 2350, 14.0):
        if abs(x - BRX) > 10:
            I.append((x, SHORE + 3.2, PZ, 0, 1.45, LANTERN)); T.append((x + 7, SHORE + 9 + (x % 3), PZ, x, .92 + .25 * ((x * 7) % 1), int(x) % 3))
            if int(x / 14) % 3 == 0: L.append((x, SHORE + 5.0, PZ + 6.5, "far"))
    for y in np.arange(562, 620, 9.0):                       # склон террасы просвечивает в разрывах застройки
        for x in np.arange(1800, 2400, 17.0): T.append((x + (y * 3) % 9, y, base_z(x, y) + 1.8, x + y, 1.0, int(x + y) % 3))
    cathedral(G, 1962, 566, PZ); clock_tower(G, 2196, 549, PZ); piers(G, I)
    return G


def flood(G, x, y, z, w, d, h, col, em=WARMW, k=1.0, mat=ROOM):
    """Блок здания в заливающем свете: лампы стоят внизу перед фасадами."""
    c = np.array((x, y, z)); e = np.asarray(em) * 4.5 * k
    n = max(1, int(w / 6)); s = (np.arange(n) + .5) * w / n - w / 2
    G.quads(np.stack([c + np.stack([s + a * w / n / 2, 0 * s - d / 2, 0 * s + b], -1) for a, b in ((-1, 0), (1, 0), (1, h), (-1, h))], 1), mat, col, e, np.stack([x + s, np.full(n, y - d / 2 - 6.5), np.full(n, z - 1)], -1))
    for sg in (-1, 1):
        G.quads([[c + (sg * w / 2, -d / 2, 0), c + (sg * w / 2, d / 2, 0), c + (sg * w / 2, d / 2, h), c + (sg * w / 2, -d / 2, h)]], mat, col, e, (x + sg * (w / 2 + 6.5), y, z - 1))
    G.quads([[c + (-w / 2, -d / 2, h), c + (w / 2, -d / 2, h), c + (w / 2, d / 2, h), c + (-w / 2, d / 2, h)]], ROOF, (.15, .15, .15))


def cathedral(G, x, y, z):
    """Собор с портиком, барабаном и куполом — тёплое пятно и мера высоты среди башен."""
    if not visible(x, y, 60): return
    s = (.62, .56, .46); flood(G, x, y + 8, z, 62, 30, 15, s); flood(G, x, y, z, 30, 20, 17, s)
    G.quads([[(x - 15.6, y - 10.3, z + 17), (x + 15.6, y - 10.3, z + 17), (x, y - 10.3, z + 22.5), (x, y - 10.3, z + 22.5)]], ROOM, s, np.array(WARMW) * 4.5, (x, y - 17, z + 12))
    q = np.linspace(-13, 13, 8); a = np.stack([x + q, np.full(8, y - 13.0), np.full(8, z + 1.5)], -1); G.rods(a, a + UP * 13.5, .85, .72, ROOM, s, np.array(WARMW) * 4.5, k=8)
    G.boxes([(x, y - 11.6, z + 16)], (31, 5, 2.0), STONE, s); G.boxes([(x, y - 13, z + .7)], (34, 9, 1.4), STONE, (.4, .38, .34))
    for dx in np.concatenate([np.arange(-28, -15, 5.0), np.arange(17, 30, 5.0)]):
        G.boxes([(x + dx, y - 7.1, z + 7)], (1.9, .3, 5.5), GLASS, (.5, .6, .7), em=(1.5, .85, .35)); G.boxes([(x + dx, y - 7.15, z + 7)], (2.6, .15, 6.4), STONE, np.array(s) * .9)
    t = np.linspace(0, 2 * math.pi, 25)[:-1]; ring = lambda r, zz: np.stack([x + r * np.cos(t), y + 8 + r * np.sin(t), np.full(24, zz)], -1)
    def turn(prof, col, em, lz, mat=ROOM):
        for (r0, z0), (r1, z1) in zip(prof[:-1], prof[1:]):
            A, B = ring(r0, z + z0), ring(r1, z + z1); G.quads(np.stack([A, np.roll(A, -1, 0), np.roll(B, -1, 0), B], 1), mat, col, em, np.stack([x + 21 * np.cos(t), y + 8 + 21 * np.sin(t), np.full(24, z + lz)], -1))
    e = np.array(WARMW) * 5.5; turn([(10.6, 15), (10.6, 27), (11.6, 27.2), (11.6, 28.4), (10.4, 28.6)], s, e, 13); a = ring(11.2, z + 17); G.rods(a, a + UP * 9.5, .55, .5, ROOM, s, e, k=6)
    c = np.linspace(0, math.pi / 2 * .94, 9); turn([(10.4 * math.cos(q), 28.6 + 12.5 * math.sin(q)) for q in c], (.22, .34, .30), np.array((.9, .95, .85)) * 6, 24)
    turn([(1.9, 40.5), (1.9, 45), (2.3, 45.2), (.3, 49)], s, np.array(WARMW) * 12, 38); mast(G, x, y + 8, z + 48.5, 6, .2)


def clock_tower(G, x, y, z):
    if not visible(x, y, 30): return
    b = (.36, .17, .11); flood(G, x, y, z, 7.5, 7.5, 34, b, k=1.5); flood(G, x, y, z + 34, 8.6, 8.6, 8, (.60, .54, .44), k=.8); G.boxes([(x, y, z + 42.5)], (9.6, 9.6, 1), STONE, (.5, .46, .38))
    t = np.linspace(0, 2 * math.pi, 25); r = 2.9; P = np.stack([x + r * np.cos(t), np.full(25, y - 4.42), z + 38 + r * np.sin(t)], -1); G.quads(np.stack([P[:-1], P[1:], np.tile((x, y - 4.42, z + 38), (24, 1)), np.tile((x, y - 4.42, z + 38), (24, 1))], 1), SIGN, em=(1.9, 1.7, 1.25))
    G.rods([(x, y - 4.5, z + 38)] * 2, [(x + .9, y - 4.5, z + 39.6), (x - 1.9, y - 4.5, z + 39.2)], .16, .10, METAL, (.02, .02, .02)); p = [(-4.6, -4.6), (4.6, -4.6), (4.6, 4.6), (-4.6, 4.6)]
    for i in range(4):
        a, c = p[i], p[(i + 1) % 4]; G.quads([[(x + a[0], y + a[1], z + 43), (x + c[0], y + c[1], z + 43), (x, y, z + 55), (x, y, z + 55)]], ROOF, (.13, .20, .18))
    mast(G, x, y, z + 55, 5, .15)


def piers(G, I):
    """Причалы с пакгаузами: свет под навесами ложится дорожками на воду."""
    for x, ln, w in ((1846, 74, 24), (2036, 88, 26), (2128, 60, 20)):
        if not visible(x, SHORE - ln, 50): continue
        G.boxes([(x, SHORE - ln / 2, -4.7)], (w, ln, .7), CONCR, (.28, .27, .25)); q = np.arange(SHORE - ln + 2, SHORE, 7.0)
        for sg in (-1, 1):
            a = np.stack([np.full(len(q), x + sg * (w / 2 - .6)), q, np.full(len(q), -9.5)], -1); G.rods(a, a + UP * 5, .35, .35, BARK, (.10, .08, .06))
        G.rods([(x + p, SHORE - ln + .3, -9.5) for p in np.linspace(-w / 2 + .5, w / 2 - .5, 6)], [(x + p, SHORE - ln + .3, -4.6) for p in np.linspace(-w / 2 + .5, w / 2 - .5, 6)], .35, .35, BARK, (.10, .08, .06))
        F = Face(G, (x - w / 2 + 3, SHORE - ln + 7, -4.35), (1, 0, 0), (0, -1, 0), w - 6); L = w - 6; D = ln - 14
        F.box(L / 2, -D / 2, 3.4, L, D, 6.8, BRICK, (.30, .15, .11)); G.quads([[F.at(0, .6, 6.7), F.at(L, .6, 6.7), F.at(L / 2, .6, 10.2), F.at(L / 2, .6, 10.2)], [F.at(-.8, .6, 6.4), F.at(L / 2, .6, 10.4), F.at(L / 2, -D, 10.4), F.at(-.8, -D, 6.4)], [F.at(L + .8, .6, 6.4), F.at(L / 2, .6, 10.4), F.at(L / 2, -D, 10.4), F.at(L + .8, -D, 6.4)]], METAL, (.16, .19, .19))
        n = 4; c = (np.arange(n) + .5) * L / n; F.box(c, .05, 2.4, L / n * .72, .12, 4.0, PAINT, (.09, .13, .12)); F.panel(c - L / n * .30, c + L / n * .30, .13, .6, 4.1, GLASS, (.5, .55, .6), np.array((1, .66, .32)) * 1.7, np.tile((0, .5, .5), (n, 1)))
        S = Face(G, (x + w / 2 - 3, SHORE - ln + 7, -4.35), (0, 1, 0), (1, 0, 0), D); S2 = Face(G, (x - w / 2 + 3, SHORE - 7, -4.35), (0, -1, 0), (-1, 0, 0), D); m = int(D / 5); c = (np.arange(m) + .5) * D / m
        for f in (S, S2):
            f.panel(c - 1.5, c + 1.5, .06, 1.0, 4.4, GLASS, (.5, .55, .6), np.array((1, .66, .32)) * 1.5, np.tile((0, .5, .5), (m, 1)))
        for q in np.arange(SHORE - ln + 2, SHORE, 12.0):
            for sg in (-1, 1): I.append((x + sg * (w / 2 - .8), q, -4.35, 0, 1.0, LANTERN))


def headland(C, T):
    """Мыс за мостом: виллы среди деревьев и маяк на камнях — граница города и дикой лагуны."""
    G = Geo(); rng = np.random.default_rng(45)
    for _ in range(64):
        x, y = rng.uniform(2330, 2436), rng.uniform(553, 690); T.append((x, y, float(tr.height(np.array(x), np.array(y))) - .2, rng.uniform(0, 6), rng.uniform(.8, 1.35), int(rng.integers(0, 3))))
    for x, y, w, f in ((2352, 566, 14, 3), (2376, 580, 11, 2), (2398, 572, 12, 2), (2364, 612, 15, 4), (2392, 622, 12, 3), (2412, 596, 10, 2)):
        if visible(x, y, 25): plain(G, np.random.default_rng(int(x)), (x - w / 2, y, base_z(x, y) + 2), (1, 0, 0), (0, -1, 0), w, 11, f)
    if visible(2432, 558, 30):
        x, y = 2432.0, 562.0; z = float(tr.height(np.array(x), np.array(y))); c = np.array((x, y, z - 2)); q = [(3.1, 0), (2.9, 4), (2.55, 10), (2.2, 16), (2.0, 21)]
        for i, ((r0, z0), (r1, z1)) in enumerate(zip(q[:-1], q[1:])): G.lathe(c, [(r0, z0), (r1, z1)], PLASTER, (.62, .61, .58) if i % 2 == 0 else (.42, .07, .05), k=18)
        G.lathe(c, [(2.0, 21), (2.9, 21.2), (2.9, 21.6)], METAL, IRON, k=18); G.lathe(c, [(1.35, 21.6), (1.35, 24)], SIGN, em=(11, 8.6, 5.0), k=14); G.lathe(c, [(1.8, 24), (1.5, 24.6), (.2, 26), (.1, 27)], METAL, (.30, .06, .05), k=14)
    return G
