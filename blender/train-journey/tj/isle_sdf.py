"""Объёмные формы скал лагуны: поле расстояний из лопастей с шумом и извлечение сетки. Только numpy."""
import numpy as np

_P = np.random.default_rng(1234).permutation(256).astype(np.int32)
_G = np.random.default_rng(77).normal(size=(256, 3)).astype(np.float32)
_G /= np.linalg.norm(_G, axis=1, keepdims=True)


def noise3(p, seed=0):
    """Градиентный шум в точках p (N,3), примерно в пределах ±1."""
    p = np.asarray(p, np.float32) + np.float32(seed * 13.71)
    i = np.floor(p).astype(np.int32)
    f = p - i
    w = f * f * f * (f * (f * 6 - 15) + 10)
    r = np.zeros(len(p), np.float32)
    for a in (0, 1):
        ha = _P[(i[:, 0] + a) & 255]
        wa = w[:, 0] if a else 1 - w[:, 0]
        for b in (0, 1):
            hb = _P[(ha + i[:, 1] + b) & 255]
            wb = wa * (w[:, 1] if b else 1 - w[:, 1])
            for c in (0, 1):
                g = _G[_P[(hb + i[:, 2] + c) & 255]]
                r += wb * (w[:, 2] if c else 1 - w[:, 2]) * (g[:, 0] * (f[:, 0] - a) + g[:, 1] * (f[:, 1] - b) + g[:, 2] * (f[:, 2] - c))
    return r * 1.7


def _smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def field(p, spec, seed):
    """Отрицательно внутри. spec: lobes [(x, y, r, верх, низ, острота низа, наклон)], bridges [(a, b, r)], ground."""
    q = p.copy()
    for fr, am, o in ((1.15, .15, 0), (2.9, .055, 3)):
        for k in range(3):
            q[:, k] += am * (.55 if k == 2 else 1) * noise3(p * fr, seed + o + k)
    x, y, z = q.T
    d = None
    cut = np.random.default_rng(seed + 900)
    for cx, cy, r, zt, zb, pw, tilt in spec["lobes"]:
        rho = np.hypot(x - cx - tilt * z, (y - cy) * 1.08)
        u = np.clip((z - zb) / (zt - zb), 0, 1)
        dh = min(.85 * r, .8 * (zt - zb))
        t = np.clip((z - (zt - dh)) / dh, 0, 1)
        bot = (1 + .22 * np.exp(-np.clip(z, 0, None) / .16)) if spec.get("ground") else u ** pw
        rr = r * bot * np.sqrt(np.clip(1 - t ** 1.9, 0, 1))
        out = np.maximum(np.maximum(z - zt, zb - z), 0)
        e = np.where(out > 0, np.hypot(rho, out), rho - rr)
        # плоские сколы: у настоящих скал стены гранёные, а не круглые
        for k in range(5):
            al, tz, of = cut.uniform(0, 2 * np.pi), cut.uniform(-.30, .22), cut.uniform(.62, .88)
            e = np.maximum(e, ((x - cx - tilt * z) * np.cos(al) + (y - cy) * np.sin(al) + tz * (z - .5 * (zt + zb) * .4)) / np.sqrt(1 + tz * tz) - of * r)
        d = e if d is None else _smin(d, e, .07)
    for a, b, r in spec.get("bridges", ()):
        a, b = np.array(a, np.float32), np.array(b, np.float32)
        ab = b - a
        h = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1)
        d = _smin(d, np.linalg.norm(q - a - h[:, None] * ab, axis=1) - r * (1 + .5 * (2 * h - 1) ** 2), .10)
    # вертикальные борозды и столбы, затем пласты-карнизы, затем мелкая бугристость
    rg = 1 - np.abs(noise3(q * np.float32([2.7, 2.7, .75]), seed + 20))
    rg2 = 1 - np.abs(noise3(q * np.float32([6.1, 6.1, 1.6]), seed + 21))
    d = d - .115 * (rg ** 2 - .55) - .045 * (rg2 ** 2 - .55)
    wv = z * 3.4 + 2.4 * noise3(p * np.float32([.8, .8, 1.7]), seed + 22)
    d = d + .045 * (np.abs(wv % 1 - .42) * 2 - .5) * np.clip(.6 + 1.2 * noise3(p * 1.1, seed + 25), 0, 1.3)
    d = d - .040 * noise3(p * 4.7, seed + 23) - .022 * noise3(p * 10.5, seed + 24)
    if spec.get("ground"):                                   # подмытый прибоем цоколь у воды
        d = d + .05 * np.exp(-((z - .03) / .035) ** 2)
    return d


class Grid:
    """Поле на решётке: быстрые выборки значения и нормали."""

    def __init__(self, spec, seed, h=.036):
        self.o, hi = np.array(spec["lo"], np.float32), np.array(spec["hi"], np.float32)
        self.h = h
        n = np.ceil((hi - self.o) / h).astype(int) + 1
        ax = [self.o[k] + h * np.arange(n[k], dtype=np.float32) for k in range(3)]
        P = np.stack(np.meshgrid(*ax, indexing="ij"), -1).reshape(-1, 3)
        self.D = np.concatenate([field(P[i:i + 200000], spec, seed) for i in range(0, len(P), 200000)]).reshape(n)
        for k in range(3):                                   # закрываем форму на границах решётки
            s = [slice(None)] * 3
            for e in (0, -1):
                s[k] = e
                self.D[tuple(s)] = np.maximum(self.D[tuple(s)], h)
        b = self.D
        for _ in range(5):
            for k in range(3):
                b = (np.roll(b, 1, k) + 2 * b + np.roll(b, -1, k)) / 4
        self.S = b

    def at(self, p, F=None):
        F = self.D if F is None else F
        g = (p - self.o) / self.h
        n = np.array(F.shape)
        g = np.clip(g, 0, n - 1.001)
        i = g.astype(int)
        f = (g - i).astype(np.float32)
        r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    r = r + np.where(a, f[..., 0], 1 - f[..., 0]) * np.where(b, f[..., 1], 1 - f[..., 1]) * np.where(c, f[..., 2], 1 - f[..., 2]) * F[i[..., 0] + a, i[..., 1] + b, i[..., 2] + c]
        return r

    def normal(self, p, F=None, e=None):
        F = self.S if F is None else F
        e = e or self.h * 1.5
        g = np.stack([self.at(p + e * v, F) - self.at(p - e * v, F) for v in np.eye(3, dtype=np.float32)], -1)
        return g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)

    def mesh(self, shrink=0.0):
        """Наивные surface nets: вершина в каждой ячейке со сменой знака, четырёхугольник на каждом ребре."""
        D = self.D + shrink
        s = D < 0
        C = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
        nx, ny, nz = [q - 1 for q in D.shape]
        cnt = sum(s[a:a + nx, b:b + ny, c:c + nz].astype(np.int8) for a, b, c in C)
        cell = np.argwhere((cnt > 0) & (cnt < 8))
        idx = -np.ones((nx, ny, nz), np.int64)
        idx[tuple(cell.T)] = np.arange(len(cell))
        acc, k = np.zeros((len(cell), 3)), np.zeros(len(cell))
        for i, a in enumerate(C):
            for b in C[i + 1:]:
                if sum(abs(u - v) for u, v in zip(a, b)) != 1:
                    continue
                va, vb = D[tuple((cell + a).T)], D[tuple((cell + b).T)]
                m = (va < 0) != (vb < 0)
                t = np.where(m, va / np.where(m, va - vb, 1), 0)
                acc += m[:, None] * (np.array(a) + t[:, None] * (np.array(b) - np.array(a)))
                k += m
        v = self.o + self.h * (cell + acc / k[:, None])
        F = []
        for ax in range(3):
            u, w = (ax + 1) % 3, (ax + 2) % 3
            sl0, sl1 = [slice(1, -1)] * 3, [slice(1, -1)] * 3
            sl0[ax], sl1[ax] = slice(0, -1), slice(1, None)
            a, b = s[tuple(sl0)], s[tuple(sl1)]
            e = np.argwhere(a != b)
            fl = a[tuple(e.T)]
            e = e + np.array([0 if q == ax else 1 for q in range(3)])
            eu, ew = np.eye(3, dtype=int)[u], np.eye(3, dtype=int)[w]
            quad = np.stack([idx[tuple((e - du * eu - dw * ew).T)] for du, dw in ((1, 1), (0, 1), (0, 0), (1, 0))], -1)
            F.append(np.where(fl[:, None], quad, quad[:, ::-1]))
        return v.astype(np.float32), np.concatenate(F)


ALL = dict(lo=(-1.55, -1.45, -2.5), hi=(1.55, 1.45, 1.05))
SPECS = [
    # парящие: зуб, массив из ступеней, наклонный осколок, арка, плато, обломок
    dict(ALL, lobes=[(0, 0, .60, .62, -2.3, .55, .03), (.46, .12, .44, .08, -1.35, .62, 0), (-.42, -.12, .38, -.22, -1.15, .7, 0)]),
    dict(ALL, lobes=[(-.05, .05, .66, .18, -1.45, .5, 0), (.70, .12, .46, .58, -1.1, .55, 0), (-.72, .06, .48, .02, -1.75, .6, 0), (.12, -.50, .36, -.26, -1.0, .7, 0), (-.25, .35, .3, .62, -.5, .5, 0)]),
    dict(ALL, lobes=[(.05, 0, .56, .85, -1.9, .6, .24), (-.45, .15, .42, .12, -1.25, .6, .12), (.42, -.20, .32, -.05, -.9, .7, .18)]),
    dict(ALL, lobes=[(-.72, 0, .46, .30, -1.95, .55, 0), (.74, .06, .42, .66, -1.3, .6, -.04), (-.35, .25, .34, -.05, -1.0, .7, 0)], bridges=[((-.7, 0, .02), (.75, .05, .20), .17)]),
    dict(ALL, lobes=[(0, 0, .86, .10, -.80, .42, 0), (.38, .22, .36, .52, -1.35, .6, 0), (-.62, -.05, .42, -.02, -1.45, .7, 0), (.80, -.1, .34, -.12, -.9, .7, 0), (.1, -.4, .3, -.1, -1.7, .7, 0)]),
    dict(ALL, lobes=[(0, 0, .58, .40, -1.0, .6, .1), (.36, -.22, .38, .05, -.75, .6, 0), (-.40, .1, .34, .18, -.6, .6, 0)]),
    # стоящие в воде: столб, низкая гряда, ворота
    dict(lo=(-1.4, -1.3, -.42), hi=(1.4, 1.3, 1.95), ground=1, lobes=[(0, 0, .40, 1.62, -.5, 1, .05), (.44, .10, .34, .78, -.5, 1, 0), (-.42, .14, .36, .42, -.5, 1, 0), (.1, -.4, .30, .22, -.5, 1, 0)]),
    dict(lo=(-1.6, -1.3, -.42), hi=(1.6, 1.3, 1.25), ground=1, lobes=[(0, 0, .55, .42, -.5, 1, 0), (.68, .15, .42, .80, -.5, 1, .06), (-.72, .02, .42, .20, -.5, 1, 0), (.25, -.45, .3, .12, -.5, 1, 0)]),
    dict(lo=(-1.5, -1.2, -.42), hi=(1.5, 1.2, 1.7), ground=1, lobes=[(-.62, 0, .36, 1.28, -.5, 1, .06), (.62, .08, .34, .86, -.5, 1, -.05), (-.95, .2, .28, .45, -.5, 1, 0), (.95, -.1, .26, .30, -.5, 1, 0)], bridges=[((-.6, 0, .72), (.6, .08, .62), .15)]),
]
