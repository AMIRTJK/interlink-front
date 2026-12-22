"""Звёздное небо: положения взяты из карты НАСА, сами звёзды — резкие точки.

Карта неба 4K в окне растянута втрое, поэтому звёзды на ней — пятна. Здесь они найдены как пики и нарисованы заново
на отдельном полотне с запасом разрешения: фон между ними остаётся чёрным, а в движении ничего не мерцает.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import OpenImageIO as oiio
from space_noise import F, ss

ROOT = os.environ.get("TJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(ROOT, "gen", "space_stars6.exr")
PXF = 1706.67                                               # фокус вида из окна в пикселях кадра
SS_ = 2.0                                                   # запас разрешения полотна
X0, X1, Z0, Z1 = -.40, .94, -.215, .27                     # границы полотна в тангенсах углов; справа запас: небо плывёт влево
DRIFT = .028                                                # скорость звёзд мимо окна, тангенс угла в секунду
W, H = int((X1 - X0) * PXF * SS_), int((Z1 - Z0) * PXF * SS_)
ROT = 140.0                                                 # поворот карты неба, как в небе лагуны


def peaks():
    a = oiio.ImageBuf(os.path.join(ROOT, "assets/hdris/starmap/starmap_2020_4k.exr")).get_pixels(oiio.FLOAT)[..., :3]
    h, w = a.shape[:2]
    l = a @ np.array([.2126, .7152, .0722], F)
    nb = np.stack([np.roll(l, (j, i), (0, 1)) for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j])
    k = (l > nb.max(0)) & (l > .02 + 1.25 * nb.mean(0))
    y, x = np.nonzero(k)
    flux = l[y, x] + nb[:, y, x].sum(0) - 8 * np.median(nb[:, y, x], 0)
    # центр тяжести пика: иначе звёзды встают по сетке карты
    dx = (l[y, (x + 1) % w] - l[y, x - 1]) / (l[y, (x + 1) % w] + l[y, x - 1] + l[y, x])
    dy = (l[np.minimum(y + 1, h - 1), x] - l[y - 1, x]) / (l[np.minimum(y + 1, h - 1), x] + l[y - 1, x] + l[y, x])
    ph, th = -((x + .5 + dx) / w - .5) * 2 * np.pi, (.5 - (y + .5 + dy) / h) * np.pi
    d = np.stack([np.cos(th) * np.cos(ph), np.cos(th) * np.sin(ph), np.sin(th)], 1)
    q = math.radians(-ROT)                                  # мир -> карта повёрнут на ROT, обратно — на -ROT
    d = np.stack([d[:, 0] * math.cos(q) - d[:, 1] * math.sin(q), d[:, 0] * math.sin(q) + d[:, 1] * math.cos(q), d[:, 2]], 1)
    return d, flux, a[y, x] / l[y, x][:, None]


def glide(t):
    """Путь мимо звёзд, в секундах полного хода: трогается плавно вместе с отрывом от земли и дальше идёт ровно."""
    q = min(max((t - 58) / 6, 0.0), 1.0)
    return 6 * (q ** 3 - q ** 4 / 2) + max(0.0, t - 64)


def build(force=False):
    if os.path.exists(FILE) and not force:
        return
    d, flux, col = peaks()
    k = d[:, 1] > .5
    d, flux, col = d[k], flux[k], col[k]
    tx, tz = d[:, 0] / d[:, 1], d[:, 2] / d[:, 1]
    k = (tx > X0) & (tx < X1) & (tz > Z0) & (tz < Z1)
    tx, tz, flux, col = tx[k], tz[k], flux[k], col[k]
    o = np.argsort(-flux); rank = np.empty(len(o)); rank[o] = np.arange(len(o))
    # к настоящим звёздам добавлены слабые: их плотность следует слабому свечению Млечного Пути на той же карте
    r = np.random.default_rng(77)
    n = 4350
    fx, fz = r.uniform(X0, X1, n), r.uniform(Z0, Z1, n)
    band = np.exp(-((fz - .10 + .55 * fx) / .085) ** 2)
    q = r.random(n) < .38 + .62 * band
    fx, fz = fx[q], fz[q]
    b = np.concatenate([np.clip(5.2 * (rank * .8 / (X1 - X0) + 1.0) ** -.62, .045, 3.2), .030 + .05 * r.pareto(2.6, len(fx)).clip(0, 3)])
    cold = np.concatenate([np.clip(.55 + .45 * col, .5, 1.3) * np.array([.86, .95, 1.10]), np.tile([.84, .93, 1.08], (len(fx), 1))])
    x, z = (np.concatenate([tx, fx]) - X0) / (X1 - X0) * W - .5, (Z1 - np.concatenate([tz, fz])) / (Z1 - Z0) * H - .5
    img = np.zeros((H, W, 3), F)
    sg = SS_ * (.50 + .16 * np.clip(b / 2.5, 0, 1))
    R = 5
    xi, zi = np.round(x).astype(int), np.round(z).astype(int)
    for j in range(-R, R + 1):
        for i in range(-R, R + 1):
            g = np.exp(-((xi + i - x) ** 2 + (zi + j - z) ** 2) / (2 * sg ** 2)) * b
            ok = (xi + i >= 0) & (xi + i < W) & (zi + j >= 0) & (zi + j < H)
            np.add.at(img, (zi[ok] + j, xi[ok] + i), (cold * g[:, None])[ok].astype(F))
    # ореол вокруг ярких: без него они выглядят обрезанными квадратиками
    for xx, zz, bb, cc in zip(x[b > .5], z[b > .5], b[b > .5], cold[b > .5]):
        i, j = int(round(xx)), int(round(zz))
        if 12 <= i < W - 12 and 12 <= j < H - 12:
            gy, gx = np.mgrid[-12:13, -12:13]
            rr = np.sqrt((gx + i - xx) ** 2 + (gy + j - zz) ** 2) / SS_
            img[j - 12:j + 13, i - 12:i + 13] += (np.exp(-rr / .9) * ss(6, 3, rr) * bb * .09)[..., None].astype(F) * cc.astype(F)
    s = oiio.ImageSpec(W, H, 3, oiio.HALF); s.attribute("compression", "zip")
    o = oiio.ImageOutput.create(FILE); o.open(FILE, s); o.write_image(np.ascontiguousarray(img)); o.close()
    print("STARS", len(tx), len(fx), W, H)


if __name__ == "__main__":
    build("force" in sys.argv)
