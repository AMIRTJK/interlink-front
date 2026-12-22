"""План полей: ряды наделов вдоль пути, межи, дороги, культуры. Одни и те же границы видят земля, изгороди и посевы."""
import numpy as np
import terrain as tr

V0 = (14, 50, 112, 205, 325, 470, 660, 900, 1220, 1700)      # границы рядов при x = 1150
SKEW = (0, .10, -.12, .18, -.10, .22, -.16, .12, .2, 0)
X0, X1 = 560.0, 1700.0

# культура: цвет (линейный), мелкие ряды, прокосы, технологическая колея, рельеф борозд
CROPS = (((.36, .285, .135), .10, .05, .55, .3),               # спелая пшеница
         ((.36, .285, .135), .30, .16, .20, .5),              # стерня
         ((.105, .070, .045), .55, .06, .10, 1.0),            # пашня
         ((.075, .125, .028), .30, .04, .60, .4),             # озимые всходы
         ((.115, .135, .045), .00, .04, .00, .1),             # выпас
         ((.165, .180, .060), .10, .30, .00, .2),             # скошенный луг
         ((.060, .090, .020), .40, .05, .35, .7),             # кукуруза, свёкла
         ((.30, .235, .10), .15, .08, .45, .3))               # ячмень
WHEAT, STUBBLE, PLOUGH, WINTER, PASTURE, HAY, MAIZE, BARLEY = range(8)

_E = {}


def edges(k):
    """Поперечные межи ряда k и культуры между ними."""
    if k not in _E:
        r = np.random.default_rng(900 + k)
        w = (95, 130, 150, 170, 190, 210, 260, 300, 340, 400)[min(k, 9)]
        e = [X0 - 80 * r.random()]
        while e[-1] < X1 + 200:
            e.append(e[-1] + w * r.uniform(.6, 1.45))
        n = len(e) + 1
        pool = {0: (WHEAT, WHEAT, STUBBLE, WHEAT, BARLEY), 1: (PLOUGH, HAY, STUBBLE, WINTER, PASTURE, WHEAT)}.get(k, (PASTURE, WHEAT, WINTER, HAY, STUBBLE, PLOUGH, MAIZE, BARLEY))
        c, last = [], -1
        for i in range(n):
            q = [p for p in pool if p != last]
            last = q[r.integers(len(q))]
            c.append(last)
        _E[k] = np.array(e), np.array(c)
    return _E[k]


def bound(k, x):
    """Граница между рядами k-1 и k: плавная линия, повторяющая склон."""
    a = (0, 3, 7, 13, 17, 22, 30, 40, 55, 70)[k]
    return V0[k] + a * tr.gnoise(np.asarray(x, float) / 380, np.full_like(np.asarray(x, float), k * 7.31), 88) * 1.6 + (.02 * k) * (np.asarray(x, float) - 1150) * (1 if k % 2 else -.6) * (k > 1)


def side_x(k, j, y):
    """x поперечной межи j ряда k на дальности y."""
    return edges(k)[0][j] + SKEW[k] * (y - V0[k])


def parcel(x, y):
    """Ряд, номер надела, расстояние до ближайшей межи, координата поперёк рядков, культура."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    row = np.zeros(x.shape, int)
    lo, hi = np.full(x.shape, -1e3), np.full(x.shape, 1e4)
    for k in range(len(V0)):
        b = bound(k, x)
        m = y >= b
        row = np.where(m, k, row); lo = np.where(m, b, lo)
        hi = np.where(~m & (hi > 9e3), b, hi)
    d = np.minimum(y - lo, hi - y)
    col, crop, fu = np.zeros(x.shape, int), np.zeros(x.shape, int), np.zeros(x.shape)
    for k in range(len(V0)):
        m = row == k
        if not m.any():
            continue
        e, c = edges(k)
        xs = x[m] - SKEW[k] * (y[m] - V0[k])
        j = np.searchsorted(e, xs)
        dc = np.minimum(np.abs(xs - e[np.clip(j - 1, 0, len(e) - 1)]), np.abs(xs - e[np.clip(j, 0, len(e) - 1)]))
        d[m] = np.minimum(d[m], dc)
        col[m], crop[m] = j, c[np.clip(j, 0, len(c) - 1)]
        # рядки вдоль склона почти параллельны пути, в части наделов — к горизонту
        a = np.where(tr._hash(np.full(j.shape, k), j, 7) < .62, .06 + .10 * tr._hash(np.full(j.shape, k), j, 9), 1.30)
        fu[m] = -x[m] * np.sin(a) + y[m] * np.cos(a)
    return row, col, d, fu, crop


def zone(x, y):
    """Вес полей: появляются из луга и заканчиваются перед городом."""
    return tr.to_fields(x, y) * (1 - tr.ss(1450, 1505, x + 14 * tr.fbm(x / 60, y / 60, 2, 401))) * tr.ss(13, 17, y) * (1 - tr.ss(1100, 1650, y))


ROAD = 2                                                       # грунтовка идёт по этой границе рядов
LANES = ((2, 1010.0, 112, 262), (2, 1262.0, 112, 330))         # подъезды к хуторам: (ряд, x, y начала, y конца)


def lane_x(l, y):
    return l[1] + 10 * np.sin((np.asarray(y, float) - l[2]) / 46.0) + .05 * (y - l[2])


def road_dist(x, y):
    d = np.abs(y - bound(ROAD, x))
    for l in LANES:
        d = np.minimum(d, np.where((y > l[2]) & (y < l[3]), np.abs(x - lane_x(l, y)), 1e3))
    return d
