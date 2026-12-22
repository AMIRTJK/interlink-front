"""Дальние хребты: рельеф из модели «поднятие + речная эрозия», его сетка и расстановка скальных стен."""
import os
import numpy as np
import terrain as tr

FILE = os.path.join(tr.ROOT, "gen", "nature_range.npz")
X0, X1, Y0, Y1 = -3000.0, 3600.0, 2500.0, 8100.0       # метры; главный хребет стоит в 5–7 км от пути
CELL = 7.0

# вершины: x, y, вес поднятия, радиус
PEAKS = ((-2350, 6100, .95, 900), (-1500, 5700, .75, 700), (-820, 6300, 1.10, 800), (-150, 5900, .80, 620), (330, 6150, 1.32, 760),
         (1000, 5750, .86, 640), (1560, 6250, 1.12, 780), (2250, 5850, .82, 700), (2850, 6200, 1.0, 800))


def _receivers(z, cell):
    """Каждая клетка стекает в самого низкого из восьми соседей."""
    ny, nx = z.shape
    p = np.pad(z, 1, constant_values=1e9)
    best, rec = np.zeros_like(z), np.arange(ny * nx).reshape(ny, nx)
    ids = rec.copy()
    dist = np.full_like(z, cell)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx or dy:
                d = cell * (1.41421 if dx and dy else 1.0)
                s = (z - p[1 + dy:ny + 1 + dy, 1 + dx:nx + 1 + dx]) / d
                m = s > best
                best[m] = s[m]
                rec[m] = (ids + dy * nx + dx)[m]
                dist[m] = d
    return rec, dist


def _levels(rec):
    n = len(rec)
    ids = np.arange(n)
    roots = rec == ids
    don = ids[~roots]
    don = don[np.argsort(rec[don], kind="stable")]
    cnt = np.bincount(rec[~roots], minlength=n)
    st = np.concatenate([[0], np.cumsum(cnt)[:-1]])
    lv = [ids[roots]]
    while True:
        f = lv[-1]
        c = cnt[f]
        f, c = f[c > 0], c[c > 0]
        if not len(f):
            return lv
        off = np.repeat(st[f] - np.concatenate([[0], np.cumsum(c)[:-1]]), c)
        lv.append(don[off + np.arange(c.sum())])


def fluvial(z, U, cell, steps, K, lim, dt=1.0, m=.45):
    """Неявная схема Брауна — Уиллетта: русла врезаются, водоразделы заостряются сами."""
    ny, nx = z.shape
    edge = np.zeros_like(z, bool)
    edge[0] = edge[-1] = edge[:, 0] = edge[:, -1] = True
    u = np.where(edge, 0, U).ravel() * dt
    for k in range(steps):
        rec, dist = _receivers(z, cell)
        rec = np.where(edge, np.arange(ny * nx).reshape(ny, nx), rec).ravel()
        lv = _levels(rec)
        A = np.full(ny * nx, cell * cell)
        for q in reversed(lv[1:]):
            np.add.at(A, rec[q], A[q])
        C = K * dt * A ** m / dist.ravel()
        top = (lim * dist).ravel()
        f = z.ravel().copy()
        f[lv[0]] += u[lv[0]]
        for q in lv[1:]:
            b = f[rec[q]]
            f[q] = np.minimum((f[q] + u[q] + C[q] * b) / (1 + C[q]), b + top[q])      # круче предела порода осыпается
        z = f.reshape(ny, nx)
    return z, A.reshape(ny, nx)


def talus(z, cell, lim, n):
    """Осыпание круче предельного уклона lim (тангенс, может быть картой)."""
    for _ in range(n):
        for ax in (0, 1):
            df = z - np.roll(z, 1, ax)
            m = np.sign(df) * np.clip(np.abs(df) - lim * cell, 0, None) * .25
            z = z - m + np.roll(m, -1, ax)
    return z


def _grid(cell):
    return np.meshgrid(np.arange(X0, X1 + .1, cell), np.arange(Y0, Y1 + .1, cell))


def _up(z, a, b):
    """Билинейный перенос карты с сетки шага a на сетку шага b."""
    X, Y = _grid(b)
    return bil(z, (X - X0) / a, (Y - Y0) / a)


def bil(z, px, py):
    px, py = np.clip(px, 0, z.shape[1] - 1.001), np.clip(py, 0, z.shape[0] - 1.001)
    x0, y0 = px.astype(int), py.astype(int)
    fx, fy = px - x0, py - y0
    return (z[y0, x0] * (1 - fx) + z[y0, x0 + 1] * fx) * (1 - fy) + (z[y0 + 1, x0] * (1 - fx) + z[y0 + 1, x0 + 1] * fx) * fy


def uplift(X, Y):
    wx, wy = 260 * tr.fbm(X / 1500, Y / 1500, 4, 211), 260 * tr.fbm(X / 1500, Y / 1500, 4, 223)
    x, y = X + wx, Y + wy
    yc = 6050 + 260 * np.sin(x / 900 + .6)
    base = np.exp(-((y - yc) / 1150) ** 2) * .36
    for px, py, h, r in PEAKS:
        base = np.maximum(base, h * np.exp(-(((x - px) / r) ** 2 + ((y - py) / (r * 1.25)) ** 2)))
        base += .16 * h * np.exp(-(((x - px) / (r * 1.6)) ** 2 + ((y - py) / (r * 1.9)) ** 2))
    base += .16 * tr.ss(Y0 + 100, Y0 + 1500, y)                 # предгорья
    return base * (1 + .5 * tr.fbm(X / 420, Y / 420, 4, 231))


def hardness(X, Y):
    """Предельный уклон породы: крепкие массивы держат стены, рыхлые рассыпаются в осыпи."""
    return np.clip(1.02 + .9 * tr.fbm(X / 520, Y / 520, 4, 251) + .5 * tr.fbm(X / 130, Y / 130, 3, 257), .6, 2.4)


def detail(z, X, Y):
    """Мельче сетки эрозии: рёбра и расщелины по линии падения склона, наклонные пласты с полками."""
    zs = smooth(z, 10)
    gy, gx = np.gradient(zs, CELL)
    sl = np.hypot(gx, gy)
    k = tr.ss(.55, 1.15, sl) * tr.ss(120, 330, z)
    wx, wy = 34 * tr.fbm(X / 140, Y / 140, 4, 261), 34 * tr.fbm(X / 140, Y / 140, 4, 263)
    u, v = X + wx, Y + wy
    rib = tr.ridged(u / 150, v / 260, 5, 271, gain=.55) - .45
    cr = tr.crag(u / 210, v / 210, 5, 275)
    z = z + k * (62 * rib + 46 * cr)
    # пласты: крутая ступень и полка, на полке лежит снег
    s = z + .22 * X - .10 * Y + 26 * tr.fbm(X / 260, Y / 260, 4, 281)
    for per, a in ((92.0, .62), (31.0, .45)):
        q = s / per
        f = q - np.floor(q)
        st = tr.ss(.18, .82, f) - f
        z = z + k * a * per * .5 * st * tr.ss(-.25, .3, tr.fbm(X / 340, Y / 340, 3, 285) + .1)
    return z


def smooth(a, n):
    for _ in range(n):
        a = tr._blur(a)
    return a


def masks(z, A, X, Y):
    """Снег, лёд, осыпи и лес по форме рельефа. Снег ещё и заглаживает собой впадины."""
    z1, z2 = smooth(z, 8), smooth(z, 60)
    gy, gx = np.gradient(z1, CELL)
    sl = np.hypot(gx, gy)
    con = np.clip((z1 - z) / 9, -1.2, 1.2) + np.clip((z2 - z1) / 40, -.8, 1.0)       # > 0 в желобах и чашах
    n1, n2 = tr.fbm(X / 420, Y / 420, 4, 291), tr.fbm(X / 60, Y / 60, 4, 293)
    gul = tr.ss(3.5, 4.3, A) * tr.ss(.7, 1.1, sl)                                      # кулуары: лавины держат в них снег всё лето
    alt = z + 170 * n1 + 50 * n2 + 210 * con + 190 * gul + 60 * tr.ss(-1, 1, gy)                  # склон, обращённый к нам, северный — снега больше
    snow = tr.ss(400, 580, alt) * (1 - tr.ss(.95, 1.45, sl + .25 * n2 - .38 * con - .55 * gul))
    crest = tr.ss(880, 1080, z + 90 * n1) * (1 - tr.ss(1.5, 2.3, sl + .4 * n2))
    snow = np.clip(np.maximum(snow, crest * .9), 0, 1)
    ice = tr.ss(.25, .75, smooth(snow, 6)) * tr.ss(.05, .35, con) * (1 - tr.ss(.7, .95, sl)) * tr.ss(420, 560, z)
    tree = 1 - tr.ss(270, 390, z + 95 * n1 + 45 * n2 + 90 * np.clip(con, -.5, 1))
    tree = tree * (1 - tr.ss(1.05, 1.35, sl + .2 * n2)) * (1 - .9 * tr.ss(4.4, 5.0, A) * tr.ss(.35, .55, sl))
    rock = np.maximum(tr.ss(.92, 1.18, sl + .22 * n2 + .10 * n1), tr.ss(.4, .9, np.abs(z - z1) / 9 - .3) * tr.ss(420, 520, z))
    scree = tr.ss(330, 430, z + 80 * n1) * (1 - rock)
    zs = smooth(z, 5)
    k = np.clip(snow, 0, 1) * tr.ss(-.2, .3, con)
    z = z * (1 - .8 * k) + (zs + 5) * .8 * k                                          # толща снега скрадывает мелкие рёбра
    return z, dict(snow=snow, ice=ice, tree=np.clip(tree, 0, 1), rock=np.clip(rock, 0, 1), scree=np.clip(scree, 0, 1))


def generate():
    """~40 с; результат кэшируется в gen/nature_range.npz."""
    cells = (56.0, 28.0, 14.0, CELL)
    X, Y = _grid(cells[0])
    z = 6 * tr.fbm(X / 300, Y / 300, 4, 201) + 10
    A = None
    for i, (c, n, K) in enumerate(zip(cells, (300, 100, 40, 14), (.0165,) * 4)):
        if i:
            z = _up(z, cells[i - 1], c)
            X, Y = _grid(c)
            z = z + (5.0, 3.5, 2.2)[i - 1] * tr.fbm(X / (c * 3.1), Y / (c * 3.1), 3, 240 + i) * tr.ss(20, 200, z)
        z, A = fluvial(z, uplift(X, Y) * 1.7, c, n, K, hardness(X, Y) * (1 + .9 * tr.ss(330, 760, z)), dt=20.0)
    A = np.log10(A)
    z = smooth(z, 1) * .5 + z * .5                             # зубцы сетки на гребнях
    z = detail(z, X, Y)
    z, m = masks(z, smooth(A, 1), X, Y)
    np.savez(FILE + ".tmp.npz", H=z.astype(np.float32), **{k: (v * 255).astype(np.uint8) for k, v in m.items()})
    os.replace(FILE + ".tmp.npz", FILE)
    return z


if __name__ == "__main__":
    import time
    t = time.time()
    z = generate()
    print("sec", round(time.time() - t, 1), z.shape, z.min(), z.max())
