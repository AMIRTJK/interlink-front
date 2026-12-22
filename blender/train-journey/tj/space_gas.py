"""Карты гиганта, колец и лун: облачные пояса со сносом ветром, профиль колец по «Кассини», кратеры с готовыми тенями."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from space_noise import F, fbm3, ss, norm, advect, bilin, upres

ROOT = os.environ.get("TJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(ROOT, "gen", "space_planets.npz")
MOONS = os.path.join(ROOT, "gen", "space_moons.npz")
RING0, RING1 = 1.20, 2.36                        # границы карты колец в радиусах планеты


def sphere(h, w):
    """Узлы равнопромежуточной карты: строка 0 — северный полюс, последний столбец повторяет первый."""
    la, lo = np.meshgrid(np.linspace(math.pi / 2, -math.pi / 2, h, dtype=F), np.linspace(-math.pi, math.pi, w, dtype=F), indexing="ij")
    return [np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]


def giant(h=1024, w=2048):
    p = sphere(h // 2, w // 2)
    r = np.random.default_rng(4)
    jets = [(r.uniform(-1.2, 1.2), r.uniform(.05, .13), r.uniform(-1, 1)) for _ in range(16)]
    ovals = []
    for lat, lon, s, k in ((-.38, -1.9, .085, 7), (.62, -2.3, .04, 6), (.60, -1.7, .032, -6), (-.72, -2.6, .045, 7), (-.70, -1.2, .036, 7), (.18, -2.8, .035, -5), (-.10, -1.4, .03, 5)):
        ovals.append((np.array([math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)], F), s, k))

    def wind(q):
        u = sum(F(a) * np.exp(-((q[2] - math.sin(c)) / b) ** 2) for c, b, a in jets)
        u = u * F(45)
        s = [-q[1] * u, q[0] * u, 0 * u]
        for c, rad, k in ovals:
            f = F(k * 70) * np.exp(-((q[0] - c[0]) ** 2 * .35 + (q[1] - c[1]) ** 2 * .35 + (q[2] - c[2]) ** 2 * 1.6) / (2 * rad * rad))
            for i in range(3):
                s[i] = s[i] + f * (c[(i + 1) % 3] * q[(i + 2) % 3] - c[(i + 2) % 3] * q[(i + 1) % 3])
        return s
    q = advect(p, 7, 16, .00055, 201, 3, wind)
    q = [upres(a, h, w) for a in advect(q, 19, 8, .00016, 205, 3)]
    lat = np.arcsin(np.clip(q[2], -1, 1))
    x = np.linspace(-math.pi / 2, math.pi / 2, 2048)
    prof = np.zeros_like(x)
    for f, a in ((3.1, .32), (6.3, .30), (11.7, .22), (23, .10), (41, .05)):
        prof += a * np.sin(f * x + r.uniform(0, 6.28))
    prof = (prof - prof.min()) / np.ptp(prof)
    b = np.interp(lat, x, prof).astype(F)
    streak = fbm3([q[0] * F(.6), q[1] * F(.6), q[2] * 9], 5, 7, 211, gain=.58)
    fine = fbm3([q[0] * 2, q[1] * 2, q[2] * 14], 9, 6, 215, gain=.6)
    b = np.clip(b + streak * F(.34) + fine * F(.12), 0, 1)
    stops = [0, .22, .45, .66, .85, 1]
    cols = np.array([(.17, .185, .21), (.27, .275, .285), (.36, .335, .30), (.47, .435, .375), (.56, .53, .475), (.62, .61, .58)])
    c = np.stack([np.interp(b, stops, cols[:, i]) for i in range(3)], -1)
    pol = ss(.75, 1.30, np.abs(lat))[..., None]
    c = c * (1 - pol) + pol * np.array([.19, .225, .265]) * (.75 + .6 * b[..., None])
    for o, rad, k in ovals:
        d = np.sqrt((q[0] - o[0]) ** 2 * .35 + (q[1] - o[1]) ** 2 * .35 + (q[2] - o[2]) ** 2 * 1.6) / rad
        c += (np.exp(-(d / .8) ** 2) * .10 - np.exp(-((d - 1.5) / .4) ** 2) * .05)[..., None]
    return np.clip(c, 0, 1).astype(np.float16)


def rings(n=1536):
    """(цвет, оптическая толщина) вдоль радиуса: C, B, деление Кассини, A со щелью Энке, F."""
    x = np.linspace(RING0, RING1, n)
    r = np.random.default_rng(9)

    def ripple(f, k):
        g = r.normal(size=n); s = n / f
        ker = np.exp(-.5 * (np.arange(-int(4 * s), int(4 * s) + 1) / s) ** 2)
        g = np.convolve(g, ker / np.sqrt((ker ** 2).sum()), "same")
        return k * g
    e = lambda a, b, w=.004: 1 / (1 + np.exp(-(x - a) / w)) * (1 - 1 / (1 + np.exp(-(x - b) / w)))
    t = e(1.24, 1.525, .012) * (.10 + .05 * np.clip(ripple(60, 1), -1, 2) + .10 * (x - 1.24) / .28)
    t += e(1.525, 1.95) * np.clip(1.25 + .55 * np.sin((x - 1.52) * 9) + ripple(45, .38) + ripple(140, .25), .35, 3)
    t += e(1.95, 2.027) * (.07 + .08 * np.exp(-((x - 1.992) / .012) ** 2))
    t += e(2.027, 2.269) * np.clip(.55 + .12 * np.cos((x - 2.03) * 18) + ripple(90, .07), .2, 1) * (1 - .95 * np.exp(-((x - 2.214) / .0055) ** 4))
    t += .10 * np.exp(-((x - 2.326) / .005) ** 2)
    c = np.outer(e(1.0, 1.525, .02), (.20, .20, .205)) + np.outer(e(1.525, 1.95, .02), (.50, .475, .435)) + np.outer(e(1.95, 2.027, .01), (.26, .26, .265)) + np.outer(e(2.027, 3, .01), (.40, .395, .385))
    c *= (1 + ripple(70, .09))[:, None]
    return np.concatenate([c, t[:, None]], 1).astype(np.float32)


def moon(seed, light, h=640, w=1280, n=1700):
    """Высота (доли радиуса), светлота и доля солнечного света: тени кратеров посчитаны маршем к солнцу."""
    p = sphere(h, w)
    r = np.random.default_rng(seed)
    base = fbm3(p, 1.6, 5, seed + 300)
    sea = ss(.06, .20, base + .25 * fbm3(p, 5, 6, seed + 310))
    H = fbm3(p, 3, 9, seed + 320, gain=.55) * F(.012) - sea * F(.006)
    A = np.zeros((h, w), F)
    la = np.linspace(math.pi / 2, -math.pi / 2, h)
    for i in range(n):
        rad = min(.0085 * (1 - r.random()) ** (-1 / 1.75), .15)
        c = r.normal(size=3); c /= np.linalg.norm(c)
        young = r.random() < .12
        lat = math.asin(c[2])
        j = np.nonzero(np.abs(la - lat) < 3.2 * rad)[0]
        if len(j) == 0:
            continue
        s = slice(j[0], j[-1] + 1)
        d = np.sqrt((p[0][s] - c[0]) ** 2 + (p[1][s] - c[1]) ** 2 + (p[2][s] - c[2]) ** 2) / rad
        dep = .20 * rad ** .92 * (1.0 if young else r.uniform(.25, .8))
        bowl = np.where(d < 1, np.maximum(d * d - 1, -.75) * dep, 0)
        rim = .24 * dep * np.exp(-((d - 1) / .16) ** 2) + .10 * dep * np.exp(-np.maximum(d - 1, 0) / .45) * (d > 1)
        peak = .30 * dep * np.exp(-(d / .14) ** 2) if rad > .06 else 0
        keep = 1 - .8 * sea[s] * (0 if young else 1)
        H[s] += (bowl + rim + peak) * keep
        if young:
            A[s] += .10 * np.exp(-d / 1.3)
    tone = .50 - .24 * sea + .10 * fbm3(p, 9, 7, seed + 330) + A
    L = np.asarray(light, F) / np.linalg.norm(light)
    lit = np.ones((h, w), F)
    P = [q * (1 + H) for q in p]
    for s in .004 * 1.13 ** np.arange(38):
        Q = [a + F(s) * b for a, b in zip(P, L)]
        ra = np.sqrt(Q[0] ** 2 + Q[1] ** 2 + Q[2] ** 2)
        y = (math.pi / 2 - np.arcsin(np.clip(Q[2] / ra, -1, 1))) / math.pi * (h - 1)
        x = (np.arctan2(Q[1], Q[0]) + math.pi) / (2 * math.pi) * (w - 1)
        lit = np.minimum(lit, np.clip((ra - 1 - bilin(H, y, x)) / F(s * .012) + 1, 0, 1))
    return np.stack([H, np.clip(tone, .08, .9), lit], -1).astype(np.float32)


def _cached(file, ok, make):
    """Карты лежат на диске: тяжёлый расчёт не повторяется в каждом куске рендера."""
    if os.path.exists(file):
        with np.load(file) as f:                             # открытый файл Windows не даст заменить
            z = dict(f)
        if ok(z):
            return z
    d = make()
    tmp = file[:-4] + f"_{os.getpid()}.npz"
    np.savez(tmp, **d); os.replace(tmp, file)
    return d


def load(light0, light1):
    """Рельеф и тени кратеров двух лун: тени зависят от света, поэтому он записан вместе с ними."""
    key = np.array([light0, light1], float)
    m = _cached(MOONS, lambda z: np.allclose(z["light"], key, atol=1e-4), lambda: dict(light=key, moon0=moon(6, light0), moon1=moon(8, light1, 320, 640, 700)))
    return dict(moon0=m["moon0"], moon1=m["moon1"])
