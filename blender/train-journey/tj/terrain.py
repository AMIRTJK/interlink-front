"""Рельеф: шумы, гидравлическая эрозия и сводная карта высот вдоль всей трассы."""
import hashlib
import os
import numpy as np

ROOT = os.environ.get("TJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _hash(ix, iy, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF).astype(np.float64) / 4294967295.0


def gnoise(x, y, seed=0):
    x0, y0 = np.floor(x), np.floor(y)
    fx, fy = x - x0, y - y0
    u, v = fx * fx * fx * (fx * (fx * 6 - 15) + 10), fy * fy * fy * (fy * (fy * 6 - 15) + 10)

    def g(ox, oy):
        a = _hash(x0 + ox, y0 + oy, seed) * 2 * np.pi
        return np.cos(a) * (fx - ox) + np.sin(a) * (fy - oy)
    return ((g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v) * 1.5


def fbm(x, y, octaves=6, seed=0, gain=.5, lac=2.03):
    s, a, n = 0, 1, 0
    for o in range(octaves):
        s = s + a * gnoise(x + 17.3 * o, y - 9.1 * o, seed + o)
        n += a
        a *= gain
        x, y = x * lac, y * lac
    return s / n


def ridged(x, y, octaves=7, seed=0, gain=.5, lac=2.07):
    s, a, w, n = 0, 1, 1, 0
    for o in range(octaves):
        r = np.clip(1 - np.abs(gnoise(x + 7.7 * o, y + 3.1 * o, seed + o)), 0, 1) ** 2.2
        s = s + a * r * w
        w = np.clip(r * 1.6, 0, 1)
        n += a
        a *= gain
        x, y = x * lac, y * lac
    return s / n


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def _blur(a, n=1):
    for _ in range(n):
        a = (np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1) + 4 * a) / 8
    return a


def erode(b, cell, batches=170, drops=16000, steps=46, seed=1):
    """Капельная эрозия: потоки дождевых капель размывают склоны и откладывают наносы в долинах."""
    h = b.astype(np.float64) / cell
    ny, nx = h.shape
    rng = np.random.default_rng(seed)
    inertia, cap, dep, ero, evap, grav, mins = .06, 5.5, .28, .32, .018, 4.0, .012
    for k in range(batches):
        x, y = rng.uniform(2, nx - 3, drops), rng.uniform(2, ny - 3, drops)
        dx, dy = np.zeros(drops), np.zeros(drops)
        v, w, s = np.ones(drops), np.ones(drops), np.zeros(drops)
        delta = np.zeros_like(h)
        for i in range(steps):
            x0, y0 = x.astype(int), y.astype(int)
            fx, fy = x - x0, y - y0
            a, c, d, e = h[y0, x0], h[y0, x0 + 1], h[y0 + 1, x0], h[y0 + 1, x0 + 1]
            gx, gy = (c - a) * (1 - fy) + (e - d) * fy, (d - a) * (1 - fx) + (e - c) * fx
            h0 = a * (1 - fx) * (1 - fy) + c * fx * (1 - fy) + d * (1 - fx) * fy + e * fx * fy
            dx, dy = dx * inertia - gx * (1 - inertia), dy * inertia - gy * (1 - inertia)
            n = np.hypot(dx, dy) + 1e-9
            dx, dy = dx / n, dy / n
            x1, y1 = np.clip(x + dx, 1, nx - 2.01), np.clip(y + dy, 1, ny - 2.01)
            u, q = x1.astype(int), y1.astype(int)
            gx, gy = x1 - u, y1 - q
            h1 = (h[q, u] * (1 - gx) + h[q, u + 1] * gx) * (1 - gy) + (h[q + 1, u] * (1 - gx) + h[q + 1, u + 1] * gx) * gy
            dh = h1 - h0
            C = np.maximum(-dh, mins) * v * w * cap
            put = np.where(dh > 0, np.minimum(dh, s), np.where(s > C, (s - C) * dep, -np.minimum((C - s) * ero, np.maximum(-dh, 0) * .9)))
            s = s - put
            for oy, ox, ww in ((0, 0, (1 - fx) * (1 - fy)), (0, 1, fx * (1 - fy)), (1, 0, (1 - fx) * fy), (1, 1, fx * fy)):
                np.add.at(delta, (y0 + oy, x0 + ox), put * ww)
            v = np.sqrt(np.maximum(v * v - dh * grav, .01))
            w = w * (1 - evap)
            x, y = x1, y1
        lim = .35
        h += np.clip(.55 * delta + .45 * _blur(delta, 2), -lim, lim)
        if k % 5 == 0:                                       # осыпание слишком крутых склонов
            for ax in (0, 1):
                df = h - np.roll(h, 1, ax)
                m = np.sign(df) * np.clip(np.abs(df) - 1.35, 0, None) * .25
                h = h - m + np.roll(m, -1, ax)
    return h * cell


MX0, MX1, MY0, MY1, CELL = -1500, 1900, 90, 2700, 4.0


def crag(x, y, octaves=9, seed=0):
    """fBm с затуханием по накопленному уклону: острые гребни и гладкие долины, как у выветренных гор."""
    a, b, dx, dy, n = 0, 1.0, 0, 0, 0
    c_, s_ = .8, .6
    for o in range(octaves):
        e = .01
        v = gnoise(x, y, seed + o)
        gx, gy = (gnoise(x + e, y, seed + o) - v) / e, (gnoise(x, y + e, seed + o) - v) / e
        dx, dy = dx + gx * .85, dy + gy * .85
        a = a + b * v / (1 + dx * dx + dy * dy)
        n += b
        b *= .5
        x, y = 2.02 * (c_ * x + s_ * y) + 3.7, 2.02 * (-s_ * x + c_ * y) - 1.9
    return a


# вершины: x, y, высота, радиус, число рёбер, фаза
PEAKS = ((-430, 1250, 420, 520, 5, .3), (-60, 1500, 400, 460, 6, 1.1), (210, 1330, 520, 560, 5, 2.0), (520, 1520, 380, 460, 6, .7),
         (820, 1450, 330, 480, 5, 1.6), (-820, 1500, 440, 560, 5, 2.6), (-1250, 1350, 400, 520, 6, .2), (1180, 1750, 200, 520, 5, .9))


def mountains():
    p = os.path.join(ROOT, "gen", "mountains.npy")
    if os.path.exists(p):
        return np.load(p)
    xs, ys = np.arange(MX0, MX1, CELL), np.arange(MY0, MY1, CELL)
    X, Y = np.meshgrid(xs, ys)
    wx, wy = 70 * fbm(X / 330, Y / 330, 5, 11), 70 * fbm(X / 330, Y / 330, 5, 23)
    cr = crag((X + wx * .6) / 420, (Y + wy * .6) / 420, 9, 5)
    rg = ridged((X + wx) / 520, (Y + wy) / 520, 7, 31, gain=.48)
    pk = np.zeros_like(X)
    for cx, cy, h, w, k, ph in PEAKS:
        dx, dy = X + 1.3 * wx - cx, Y + 1.3 * wy - cy
        r, a = np.hypot(dx, dy) / w, np.arctan2(dy, dx)
        rib = np.abs(np.sin(a * k / 2 + ph + .9 * r)) ** .8            # рёбра, расходящиеся от вершины
        pk = np.maximum(pk, h * np.clip(1 - r * (1.0 + .55 * rib), 0, 1) ** 1.25)
    fade = 1 - ss(700, 1650, X + .25 * (Y - 900) + 140 * fbm(X / 500, Y / 500, 3, 9))
    env = ss(190, 1000, Y)
    H = env * (.12 + .88 * fade) * (pk * (.82 + .5 * rg) + 150 * rg * (.3 + .7 * fade) + 190 * cr * (.35 + pk / 400))
    H += 26 * ss(120, 420, Y) * (fbm(X / 210, Y / 210, 5, 41) + .35)
    H *= .56
    H = erode(H, CELL, batches=70)
    H += 3.0 * ss(300, 900, Y) * crag(X / 38, Y / 38, 4, 61)
    np.save(p, H.astype(np.float32))
    return H


_M = None


def sample_mountains(x, y):
    global _M
    if _M is None:
        _M = mountains()
    px, py = np.clip((x - MX0) / CELL, 0, _M.shape[1] - 1.001), np.clip((y - MY0) / CELL, 0, _M.shape[0] - 1.001)
    x0, y0 = px.astype(int), py.astype(int)
    fx, fy = px - x0, py - y0
    h = (_M[y0, x0] * (1 - fx) + _M[y0, x0 + 1] * fx) * (1 - fy) + (_M[y0 + 1, x0] * (1 - fx) + _M[y0 + 1, x0 + 1] * fx) * fy
    # скальные рёбра и расщелины мельче сетки эрозии: растут вместе с высотой, внизу склоны остаются мягкими
    k = ss(35, 150, h)
    m = k > 0
    if np.any(m):
        a, b, km = np.broadcast_to(x, h.shape)[m], np.broadcast_to(y, h.shape)[m], k[m]
        u, v = a + 16 * fbm(a / 60, b / 60, 3, 83), b + 16 * fbm(a / 60, b / 60, 3, 87)
        h = np.array(h, float)
        h[m] += km * (46 * (ridged(u / 88, v / 150, 6, 71, gain=.56) - .42) + 9 * (ridged(u / 21, v / 34, 4, 77, gain=.55) - .42))
    return h * ss(MY0, MY0 + 60, y)


def river_c(x):
    return 66 + 17 * np.sin(x / 150) + 9 * np.sin(x / 61 + 1.3)


def river_w(x):
    """Полуширина реки; к полям она уходит в сторону от пути и сужается."""
    return (21 + 6 * np.sin(x / 95 + .5)) * (1 - ss(620, 900, x)) + .01


WATER_Z = -7.4


def _height_town(x, y):
    """Рельеф города и лагуны (x > 1500): на него опираются соседние локации, поэтому формула заморожена."""
    plain = -4.6 + (1.1 - .75 * ss(700, 900, x)) * fbm(x / 60, y / 60, 4, 3) + .22 * fbm(x / 7, y / 7, 3, 4)
    city = ss(1480, 1640, x)
    roll = (1 - city) * ss(700, 1000, x) * (9 * fbm(x / 340, y / 260, 3, 31) + 2) * ss(40, 260, y)
    far = (1 - .8 * city) * ss(700, 1100, x) * 46 * ss(500, 1800, y) * (.5 + fbm(x / 800, y / 500, 4, 35))
    h = plain * (1 - city) + city * (-5.6 + .1 * fbm(x / 40, y / 40, 2, 3)) + roll + far + sample_mountains(x, y)
    # склон, развёрнутый к пути: на нём видно лоскуты полей
    h = h + (1 - city) * ss(720, 980, x) * (30 * ss(90, 620, y) + 9 * ss(60, 420, y) * fbm(x / 300, y / 200, 3, 64))
    # залив перед панорамой города переходит в лагуну фантастического мира
    bay = np.maximum(ss(1770, 1800, x) * (1 - ss(535, 550, y)) * ss(53.0, 54.2, y), ss(2420, 2560, x + .1 * y) * ss(30.0, 34.0, y))
    h = h * (1 - bay) - 9.5 * bay
    d = (y - river_c(x) - 4 * fbm(x / 23, y / 23, 3, 8)) / river_w(x)
    bed = WATER_Z - 2.2
    bank = np.clip((np.abs(d) - .8) / .75, 0, 1)
    bank = bank * bank * (3 - 2 * bank)
    k = 1 - ss(700, 900, x)
    h = np.where(np.abs(d) < 1.6, h * (1 - k * (1 - bank)) + bed * k * (1 - bank), h)
    emb = -1.5 - .42 * np.clip(y - 3.2, 0, None)          # откос насыпи
    return np.maximum(h, np.where(y < 14, emb, -1e9))


XT = (1400.0, 1496.0)                                       # здесь новый рельеф природы перетекает в прежний городской

# скальные массивы в предгорьях: центр, радиусы, высота стены, зерно
BUTTES = ((-620, 1480, 300, 150, 92, 1), (-190, 1800, 210, 130, 78, 2), (130, 1290, 140, 80, 40, 3), (470, 1700, 330, 160, 118, 4),
          (900, 1440, 210, 110, 66, 5), (-1080, 1900, 330, 180, 125, 6), (1240, 2050, 330, 180, 105, 7), (740, 2380, 330, 170, 118, 8), (-330, 2330, 340, 160, 112, 9))


def butte(x, y, cx, cy, rx, ry, h, sd):
    """Скальный уступ: к долине обрывается стеной с контрфорсами, назад полого уходит в склон. Возвращает высоту и долю стены."""
    wx = 58 * fbm(x / 210, y / 210, 3, 300 + sd) + 17 * fbm(x / 47, y / 47, 3, 320 + sd)
    wy = 58 * fbm(x / 210, y / 210, 3, 340 + sd) + 17 * fbm(x / 47, y / 47, 3, 360 + sd)
    dx, dy = x + wx - cx, y + wy - cy
    r = np.hypot(dx / rx, dy / np.where(dy > 0, ry * 3.4, ry))
    lip = h * (1 - .62 * ss(-.45, 1.0, np.abs(dx) / rx) * (.7 + .6 * fbm(x / 160, sd, 2, 400 + sd)))      # верхняя кромка снижается к краям
    back = 1 - ss(-.3, 3.2, dy / ry)
    wall = ss(1.0, .76, r)
    top = ss(.82, .60, r + .10 * fbm(x / 60, y / 60, 2, 380 + sd))
    apron = np.clip(1.6 - r, 0, .66) / .66
    z = lip * back * (.62 * wall + .38 * top) + .26 * h * back * apron ** 2
    return z, wall * (1 - ss(.86, 1.0, wall)) * back


def butte_list(x, y):
    """Номера массивов, задевающих область точек: лишние не считаем."""
    x0, x1, y0, y1 = np.min(x), np.max(x), np.min(y), np.max(y)
    return [b for b in BUTTES if b[0] + 1.6 * b[2] + 70 > x0 and b[0] - 1.6 * b[2] - 70 < x1 and b[1] + 5.2 * b[3] + 70 > y0 and b[1] - 1.6 * b[3] - 70 < y1]


def to_fields(x, y):
    """0 — горная долина, 1 — поля."""
    return ss(700, 1010, x - .10 * np.minimum(y, 1500) + 60 * fbm(x / 400, y / 400, 2, 391))


def _valley(x, y):
    z = -4.7 + .9 * fbm(x / 70, y / 70, 3, 3) + .16 * fbm(x / 9, y / 9, 2, 4)
    z = z + 30 * ss(170, 640, y) + 74 * ss(480, 1500, y) + 40 * ss(1500, 3000, y)
    z = z + ss(240, 900, y) * 30 * fbm(x / 420, y / 300, 4, 31) + ss(200, 420, y) * 5 * fbm(x / 95, y / 80, 3, 33)
    z = z + ss(900, 1900, y) * 52 * (ridged(x / 780, y / 560, 5, 37) - .25)
    b = np.zeros_like(z)
    for q in butte_list(x, y):
        b = np.maximum(b, butte(x, y, *q)[0])
    return z + b


def _farmland(x, y):
    """Пологие волны без мелкой ряби: поле за сто лет пахоты выравнивается."""
    z = -4.9 + .30 * fbm(x / 90, y / 90, 2, 3)
    z = z + 27 * ss(120, 950, y) + 11 * ss(70, 420, y) * fbm(x / 520, y / 430, 2, 131) + 4.5 * ss(110, 400, y) * fbm(x / 230, y / 210, 2, 135)
    return z + ss(800, 2400, y) * (34 + 46 * fbm(x / 900, y / 700, 3, 139))


GX0, GX1, GY0, GY1, GC = -1500.0, 1500.0, 170.0, 3100.0, 3.0
_G, GRID_ID = None, ""


def _grid():
    """Склоны считаются один раз на всю трассу: формула дорогая, а сетка 3 м — это пиксель на полутора километрах."""
    global _G, GRID_ID
    if _G is None:
        src = open(os.path.abspath(__file__), "rb").read()
        src = src[src.index(b"BUTTES = "):src.index(b"GX0, GX1")]
        GRID_ID = hashlib.md5(src).hexdigest()[:8]
        p = os.path.join(ROOT, "gen", "nature_foot_%s.npy" % GRID_ID)
        if not os.path.exists(p):
            X, Y = np.meshgrid(np.arange(GX0, GX1 + 1, GC), np.arange(GY0, GY1 + 1, GC))
            z = np.concatenate([_slope_exact(X[i:i + 40], Y[i:i + 40]) for i in range(0, len(X), 40)])
            np.save(p + f".{os.getpid()}.npy", z.astype(np.float32))
            os.replace(p + f".{os.getpid()}.npy", p)
        _G = np.load(p).astype(float)
    return _G


def _slope_exact(x, y):
    k = to_fields(x, y)
    return _valley(x, y) * (1 - k) + _farmland(x, y) * k


def _slope_z(x, y):
    z = np.empty(len(x))
    far = (y > GY0 + 6) & (x > GX0 + 4)
    if far.any():
        g = _grid()
        px, py = np.clip((x[far] - GX0) / GC, 0, g.shape[1] - 1.001), np.clip((y[far] - GY0) / GC, 0, g.shape[0] - 1.001)
        i, j = px.astype(int), py.astype(int)
        u, v = px - i, py - j
        z[far] = (g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v
    if not far.all():
        z[~far] = _slope_exact(x[~far], y[~far])
    return z


def _height_nature(x, y):
    z = _slope_z(x, y)
    d = (y - river_c(x) - 4 * fbm(x / 23, y / 23, 3, 8)) / river_w(x)
    kr = 1 - ss(700, 900, x)
    # подмытый берег обрывист, намытый — пологая галечная коса
    out = np.tanh(1.6 * np.sin(x / 150) * np.sign(d) + .8 * fbm(x / 60, y / 60, 2, 12))
    q = np.clip((np.abs(d) - (.80 + .10 * out)) / (.75 - .38 * out), 0, 1)
    bank = q ** (1.25 - .45 * out) * (3 - 2 * q) ** .6 / (1 ** .6)
    bank = np.clip(bank, 0, 1)
    z = np.where(np.abs(d) < 1.9, z * (1 - kr * (1 - bank)) + (WATER_Z - 2.2) * kr * (1 - bank), z)
    emb = -1.5 - .42 * np.clip(y - 3.2, 0, None)          # откос насыпи
    return np.maximum(z, np.where(y < 14, emb, -1e9))


def height(x, y):
    """Высота относительно пола вагона (z=0). Полотно идёт по насыпи."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    sh = x.shape
    x, y = np.atleast_1d(x).ravel(), np.atleast_1d(y).ravel()
    w = ss(*XT, x)
    h = np.zeros(len(x))
    a, b = w < 1, w > 0
    if a.any():
        h[a] += (1 - w[a]) * _height_nature(x[a], y[a])
    if b.any():
        h[b] += w[b] * _height_town(x[b], y[b])
    return h.reshape(sh)


def slope(x, y, e=3.0):
    return np.hypot(height(x + e, y) - height(x - e, y), height(x, y + e) - height(x, y - e)) / (2 * e)


if __name__ == "__main__":
    import time
    p = os.path.join(ROOT, "gen", "mountains.npy")
    if os.path.exists(p):
        os.remove(p)
    t = time.time()
    H = mountains()
    print("sec", time.time() - t, H.shape, H.min(), H.max(), np.isnan(H).any())
    gx, gy = np.gradient(H, CELL, axis=1), np.gradient(H, CELL, axis=0)
    n = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    sh = np.clip((gx * .6 + gy * .5 + .55) * n, 0, 1)
    im = (np.clip(sh * .8 + .2 * H / H.max(), 0, 1) * 255).astype(np.uint8)[::-1]
    open(os.path.join(ROOT, "gen", "hill.raw"), "wb").write(im.tobytes())
