"""Шум на сфере и многопоточные операции над большими картами (без bpy, чтобы карты считались отдельно от рендера)."""
from concurrent.futures import ThreadPoolExecutor
import numpy as np

POOL = ThreadPoolExecutor(14)
F = np.float32


def par(fn, *arrs, block=1 << 16):
    """Поэлементная функция по кускам: numpy отпускает GIL, а куски помещаются в кэш процессора."""
    sh = arrs[0].shape
    fl = [np.ascontiguousarray(a, F).reshape(-1) for a in arrs]
    n = fl[0].size
    r = list(POOL.map(lambda i: fn(*[a[i:i + block] for a in fl]), range(0, n, block)))
    return np.concatenate(r).reshape(sh)


def _h(ix, iy, iz, seed):
    h = ix * np.uint32(374761393) + iy * np.uint32(668265263) + iz * np.uint32(2147483647) + np.uint32(seed * 1442695041 & 0xFFFFFFFF)
    h = (h ^ (h >> np.uint32(13))) * np.uint32(1274126177)
    return h ^ (h >> np.uint32(16))


def n3(x, y, z, seed=0):
    """Градиентный шум примерно в [-1, 1]."""
    x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z)
    fx, fy, fz = x - x0, y - y0, z - z0
    ix, iy, iz = (q.astype(np.int32).astype(np.uint32) for q in (x0, y0, z0))
    u, v, w = (t * t * t * (t * (t * 6 - 15) + 10) for t in (fx, fy, fz))
    k, m = F(1 / 511.5), np.uint32(1023)

    def g(a, b, c):
        h = _h(ix + np.uint32(a), iy + np.uint32(b), iz + np.uint32(c), seed)
        return ((h & m).astype(F) * k - 1) * (fx - a) + ((h >> np.uint32(10) & m).astype(F) * k - 1) * (fy - b) + ((h >> np.uint32(20) & m).astype(F) * k - 1) * (fz - c)

    def lx(b, c):
        a0 = g(0, b, c)
        return a0 + u * (g(1, b, c) - a0)
    a = lx(0, 0); a = a + v * (lx(1, 0) - a)
    b = lx(0, 1); b = b + v * (lx(1, 1) - b)
    return ((a + w * (b - a)) * F(1.55)).astype(F)


def _fbm(x, y, z, f, octv, seed, gain, lac, kind):
    s, a, n, w = 0, 1.0, 0, 1
    x, y, z = x * F(f), y * F(f), z * F(f)
    for o in range(octv):
        v = n3(x + F(13.7 * o), y - F(7.9 * o), z + F(3.3 * o), seed + o)
        if kind == "r":
            v = np.clip(1 - np.abs(v) * F(1.25), 0, 1) ** 2 * w
            w = np.clip(v * F(1.7), 0, 1)
        s = s + F(a) * v
        n += a; a *= gain
        x, y, z = x * F(lac), y * F(lac), z * F(lac)
    return s / F(n)


def fbm3(p, f, octv=8, seed=0, gain=.5, lac=2.03, kind="f"):
    """kind: f — обычный, r — гребневый. p = (x, y, z)."""
    return par(lambda x, y, z: _fbm(x, y, z, f, octv, seed, gain, lac, kind), *p)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return (t * t * (3 - 2 * t)).astype(F)


def norm(p):
    r = 1 / np.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2)
    return [q * r for q in p]


def advect(p, f, steps, eps, seed=0, octv=3, extra=None):
    """Сносит точки сферы бездивергентным течением: из этого получаются завитки и волокна, а не пятна."""
    e = F(.02 / f)
    p = [np.asarray(q, F) for q in p]
    for i in range(steps):
        n0 = fbm3(p, f, octv, seed)
        g = [(fbm3([p[j] + (e if j == k else 0) for j in range(3)], f, octv, seed) - n0) / e for k in range(3)]
        d = [p[1] * g[2] - p[2] * g[1], p[2] * g[0] - p[0] * g[2], p[0] * g[1] - p[1] * g[0]]
        if extra:
            d = [a + b for a, b in zip(d, extra(p))]
        p = norm([q + F(eps) * v for q, v in zip(p, d)])
    return p


def bilin(a, y, x, wrapx=False):
    """Выборка из карты a (H, W[, C]) по дробным координатам пикселей."""
    H, W = a.shape[:2]

    def f(y, x):
        y = np.clip(y, 0, H - 1.001)
        x = np.mod(x, W) if wrapx else np.clip(x, 0, W - 1.001)
        y0, x0 = y.astype(np.int32), np.minimum(x.astype(np.int32), W - 1)
        fy, fx = y - y0, x - x0
        x1 = (x0 + 1) % W if wrapx else x0 + 1
        if a.ndim == 3:
            fy, fx = fy[:, None], fx[:, None]
        return ((a[y0, x0] * (1 - fx) + a[y0, x1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x1] * fx) * fy).astype(F)
    if a.ndim == 2:
        return par(f, y, x)
    sh = y.shape
    y, x = np.ravel(y).astype(F), np.ravel(x).astype(F)
    b = 1 << 17
    return np.concatenate(list(POOL.map(lambda i: f(y[i:i + b], x[i:i + b]), range(0, y.size, b)))).reshape(*sh, a.shape[2])


def upres(a, H, W):
    """Увеличение карты до размера (H, W), узлы — по краям."""
    y, x = np.meshgrid(np.linspace(0, a.shape[0] - 1, H, dtype=F), np.linspace(0, a.shape[1] - 1, W, dtype=F), indexing="ij")
    return bilin(a, y, x)
