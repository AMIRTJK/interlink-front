"""Сборка кадра полосами в несколько потоков. Формулы те же, что в Comp.frame, но данные полосы помещаются в кэш процессора,
а свечение считается одним преобразованием вместо трёх: кадр выходит в разы быстрее."""
import os, math
from concurrent.futures import ThreadPoolExecutor
import numpy as np

POOL = ThreadPoolExecutor(int(os.environ.get("CT", 5)))
ROWS = 32                                                  # кратно 4: столько же строк сводится в одну для свечения


def each(n, fn):
    list(POOL.map(lambda y: fn(y, min(y + ROWS, n)), range(0, n, ROWS)))


def cubic(d):
    n = math.floor(-d); r = -d - n
    return n - 1, [np.float32(v) for v in (-.5 * r**3 + r**2 - .5 * r, 1.5 * r**3 - 2.5 * r**2 + 1, -1.5 * r**3 + 2 * r**2 + .5 * r, .5 * r**3 - .5 * r**2)]


def shifted(a, dx, dy, y0, y1):
    """Строки y0…y1 картинки, сдвинутой бикубикой на dx, dy (края повторяются)."""
    H, W = a.shape[:2]
    if abs(dy) < 1e-4:
        o = a[y0:y1]
    else:
        n, w = cubic(dy); y = np.arange(y0, y1)
        lo, hi = y0 + n, y1 + n + 3
        src = a[lo:hi] if lo >= 0 and hi <= H else a[np.clip(np.arange(lo, hi), 0, H - 1)]
        m = len(y); o = src[:m] * w[0]
        for k in (1, 2, 3): o += src[k:k + m] * w[k]
    if abs(dx) < 1e-4:
        return o
    n, w = cubic(dx); P = abs(n) + 4
    p = np.concatenate([np.repeat(o[:, :1], P, 1), o, np.repeat(o[:, -1:], P, 1)], 1)
    r = p[:, P + n:P + n + W] * w[0]
    for k in (1, 2, 3): r += p[:, P + n + k:P + n + k + W] * w[k]
    return r


_G = {}


def glow(s, parts):
    """Сумма гауссовых размытий (вес, радиус) одним прямым и одним обратным преобразованием."""
    h, w = s.shape[:2]; P = 40; shape = (h + 2 * P, w + 2 * P); key = (shape, parts)
    if key not in _G:
        r2 = np.fft.fftfreq(shape[0])[:, None] ** 2 + np.fft.rfftfreq(shape[1])[None] ** 2
        _G[key] = sum(k * np.exp(-2 * (math.pi * q) ** 2 * r2) for k, q in parts).astype(np.float32)
    a = np.pad(s, ((P, P), (P, P), (0, 0)), mode="edge"); o = np.empty_like(s)
    def one(c): o[..., c] = np.fft.irfft2(np.fft.rfft2(a[..., c]) * _G[key], shape)[P:-P, P:-P]
    list(POOL.map(one, range(3)))
    return o


class Grid:
    """Билинейное увеличение по строкам."""
    def __init__(self, h, w, H, W):
        y, x = np.clip((np.arange(H) + .5) * h / H - .5, 0, h - 1.001), np.clip((np.arange(W) + .5) * w / W - .5, 0, w - 1.001)
        self.y, self.x = y.astype(int), x.astype(int)
        self.fy, self.fx = (y - self.y).astype(np.float32)[:, None, None], (x - self.x).astype(np.float32)[None, :, None]

    def rows(self, a, y0, y1):
        lo, hi = self.y[y0], self.y[y1 - 1] + 2; b = a[lo:hi]
        r = b[:, self.x] * (1 - self.fx) + b[:, self.x + 1] * self.fx
        i, fy = self.y[y0:y1] - lo, self.fy[y0:y1]
        return r[i] * (1 - fy) + r[i + 1] * fy


def frame16(C, f, coeffs, vibration, encode):
    """Готовый кадр в 16 битах. C — Comp; живые предметы рисуются на сайте, поэтому слой невесомости здесь не нужен."""
    H, W, k = C.H, C.W, C.k
    if not hasattr(C, "_buf"):
        C._buf, C._small, C._grid = np.empty((H, W, 3), np.float32), np.empty((H // 4, W // 4, 3), np.float32), Grid(H // 4, W // 4, H, W)
    F, s = C._buf, C._small
    q = (C.V @ (coeffs(C.D, f) / C.sc[:, None])).astype(np.float32)
    ext = C.exterior(f); (vx, vy), (ex, ey) = vibration(f / 60)
    x0, y0, x1, y1 = C.box

    def light(a, b):
        for c in range(3): F[a:b, :, c] = (C.B[c, a * W:b * W] @ q[:, c]).reshape(b - a, W)
        lo, hi = max(a, y0), min(b, y1)
        if lo < hi: F[lo:hi, x0:x1] += (1 - C.alpha[lo:hi, x0:x1])[..., None] * shifted(ext, ex * k, ey * k, lo - y0, hi - y0)
        m = (b - a) // 4
        s[a // 4:a // 4 + m] = np.minimum(F[a:a + m * 4, :W // 4 * 4], 12).reshape(m, 4, W // 4, 4, 3).mean((1, 3))
    each(H, light)
    g = glow(s, ((.55, 3.2 * k), (.30, 14 * k), (.15, 48 * k)))

    def shine(a, b):
        F[a:b] = (F[a:b] * np.float32(.955) + np.float32(.045) * C._grid.rows(g, a, b)) * C.vig[a:b]
    each(H, shine)
    mx, my = int(round(32 * k)), int(round(18 * k)); out = np.empty((H - 2 * my, W - 2 * mx, 3), np.uint16)

    def finish(a, b):
        z = shifted(F, vx * k, vy * k, a + my, b + my)[:, mx:W - mx]
        out[a:b] = (encode(z) * 65535 + .5).astype(np.uint16)
    each(len(out), finish)
    return out
