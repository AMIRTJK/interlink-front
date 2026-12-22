"""Карты Земли для подлёта: рельеф, цвет, огни городов, облака. Считаются один раз и лежат в gen/.

Развёртка привязана к трассе подлёта: a — градусы вдоль меридиана назад от конечной точки, c — поперёк трассы.
Плотность пикселей выше там, где камера пролетает близко, поэтому хватает одной карты без подкачки деталей.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import OpenImageIO as oiio
import space_geo as geo
from space_noise import F, fbm3, ss, norm, advect, bilin, upres

ROOT = os.environ.get("TJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, "gen")
LAT0, LON0 = 33.0, 20.0                       # точка под зенитом в конце подлёта; камера смотрит на юг
NU, NV = 5120, 3584
A0, A1, C1 = -22.0, 112.0, 88.0


def _table(lo, hi, w):
    x = np.linspace(lo, hi, 4001)
    s = np.concatenate([[0], np.cumsum(.5 * (w(x)[1:] + w(x)[:-1]))])
    return x, s / s[-1]


_TA = _table(A0, A1, lambda a: .30 + 1.5 * np.exp(-((a - 17) / 17) ** 2))
_TC = _table(-C1, C1, lambda c: .28 + 1.5 * np.exp(-(c / 17) ** 2))


def a_of_u(u): return np.interp(u, _TA[1], _TA[0])
def c_of_v(v): return np.interp(v, _TC[1], _TC[0])
def u_of_a(a): return np.interp(a, _TA[0], _TA[1])
def v_of_c(c): return np.interp(c, _TC[0], _TC[1])


def grid(nv, nu):
    """Единичные векторы узлов карты в осях сцены: +Z — конечная точка, -Y — север, +X — запад."""
    a, c = np.radians(a_of_u(np.linspace(0, 1, nu))), np.radians(c_of_v(np.linspace(0, 1, nv)))
    a, c = np.meshgrid(a.astype(F), c.astype(F))
    return [np.sin(c), -np.sin(a) * np.cos(c), np.cos(a) * np.cos(c)]


def latlon(p):
    la = np.radians(LAT0)
    up, no = p[2], -p[1]
    lat = np.degrees(np.arcsin(np.clip(up * np.sin(la) + no * np.cos(la), -1, 1)))
    lon = LON0 + np.degrees(np.arctan2(-p[0], up * np.cos(la) - no * np.sin(la)))
    return lat.astype(F), ((lon + 180) % 360 - 180).astype(F)


def vec(lon, lat):
    la, lo, l0 = np.radians(lat), np.radians(np.asarray(lon) - LON0), np.radians(LAT0)
    x, y, z = np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)
    return np.stack([-y, -(z * np.cos(l0) - x * np.sin(l0)), z * np.sin(l0) + x * np.cos(l0)], -1)


def box(lat, lon, la0, la1, lo0, lo1, w):
    return ss(la0 - w, la0 + w, lat) * (1 - ss(la1 - w, la1 + w, lat)) * ss(lo0 - w, lo0 + w, lon) * (1 - ss(lo1 - w, lo1 + w, lon))


def mountains(p):
    """Огибающая хребтов в километрах на грубой сетке."""
    q = np.stack(p, -1)
    r = np.zeros(p[0].shape, F)
    for line, h, w in geo.RANGES:
        v = vec(*np.array(line, float).T).astype(F)
        d = np.full(r.shape, 9.0, F)
        for a, b in zip(v[:-1], v[1:]):
            ab = b - a
            t = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1)
            d = np.minimum(d, np.linalg.norm(q - (a + t[..., None] * ab), axis=-1))
        r = np.maximum(r, h * np.exp(-(np.degrees(d) / w) ** 2 * .9))
    return r


def save(name, a, half):
    a = np.ascontiguousarray(a)
    s = oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], oiio.HALF if half else oiio.UINT8)
    if half:
        s.attribute("compression", "zip")
    p = os.path.join(GEN, name)
    o = oiio.ImageOutput.create(p); o.open(p, s); o.write_image(a); o.close()


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x < .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)


def surface(p, lat, lon):
    H, W = lat.shape
    sdf = np.clip(geo.signed_dist(geo.land_mask(.1), .1), -12, 12)
    sd = bilin(sdf, (90 - lat) / F(.1) - F(.5), (lon + 180) / F(.1) - F(.5), wrapx=True)
    n = fbm3(p, 26, 11, 3, gain=.60)                                # изрезанный берег: фьорды, мысы, мелкие острова
    north = ss(50, 62, lat)
    d = sd + n * (F(.75) + F(.9) * north) * np.exp(-np.abs(sd) / F(1.6))
    land = ss(-.012, .012, d)
    lo = grid(512, 768)
    env = upres(mountains(lo), H, W)
    rid = fbm3(p, 46, 9, 11, gain=.55, kind="r")
    hill = fbm3(p, 20, 9, 21, gain=.55)
    h = (env * (F(.25) + F(1.35) * rid) + np.clip(hill + F(.25), 0, 1) * F(.45)) * np.clip(d * 2.5, 0, 1)
    lat2, lon2 = latlon(lo)
    m = fbm3(lo, 5, 6, 31)
    dry = np.maximum(box(lat2 + m * 5, lon2, 12, 32.5, -25, 62, 1.6), .75 * box(lat2 + m * 6, lon2, 34, 47, 46, 95, 4))
    dry = np.maximum(dry, .45 * box(lat2 + m * 4, lon2, 32, 41.5, -9, 47, 2.0))
    cold = ss(56, 69, lat2 + m * 9)
    dry, cold = upres(dry, H, W), upres(cold, H, W)
    var = fbm3(p, 60, 8, 41, gain=.62)
    big = fbm3(p, 9, 6, 47)
    C = lambda *c: np.array(c, F)
    k = lambda x: x[..., None]
    forest, farm, steppe = C(.028, .045, .020), C(.085, .095, .046), C(.17, .145, .085)
    sand, rock, tundra, snow = C(.44, .325, .20), C(.21, .155, .11), C(.10, .092, .070), C(.70, .73, .78)
    g = forest + (farm - forest) * k(ss(-.30, .32, var + big * F(.6) - env * F(.35)))
    g = g + (steppe - g) * k(np.clip(dry * F(1.7) + var * F(.35), 0, 1))
    s = rock + (sand - rock) * k(ss(-.32, .22, big + var * F(.45) - env * F(.5)))
    g = g + (s - g) * k(ss(.50, .90, dry + var * F(.12)))
    g = g + (tundra - g) * k(cold * F(.7))
    g = g * k(F(.80) + F(.40) * rid)
    sn = np.maximum(ss(1.5, 2.6, h + var * F(.7) + (lat - 45) * F(.06)) * ss(30, 38, lat), ss(.55, .95, cold + var * F(.45)) * F(.85))
    ice = box(lat, lon, 60, 84, -72, -20, 2)
    g = g + (snow - g) * k(np.maximum(sn, ice) * F(.92))
    deep, shelf = C(.0035, .010, .028), C(.008, .032, .046)
    w = deep + (shelf - deep) * k(np.exp(np.minimum(d, 0) / F(.45)) * F(.8))
    floe = fbm3(p, 90, 7, 65, gain=.66)                             # льды Арктики: поля, разводья, рваная кромка
    pack = ss(-.05, .45, ss(73, 86, lat) - F(.20) + fbm3(p, 14, 8, 61, gain=.62) * F(1.1) + floe * F(.55)) * ss(70, 77, lat)
    w = w + (snow * k(F(.58) + F(.5) * floe) - w) * k(pack)
    col = w + (g - w) * k(land)
    return col, np.maximum(land, pack), h * land, d


def towns(land_d):
    """Огни: города пятнами, вокруг них россыпь посёлков — плотнее там, где много людей."""
    r = np.random.default_rng(12)
    L = np.zeros((NV, NU), F)
    pts = []
    for lon, lat, w in geo.CITIES:
        n = int(16 * w)
        s = .16 * w ** .5
        pts.append(np.stack([lon + r.normal(0, s, n) / np.cos(np.radians(lat)), lat + r.normal(0, s, n), .5 + 1.1 * r.random(n) ** 2], 1))
        n = int(55 * w ** .7)
        s = 1.7
        pts.append(np.stack([lon + r.standard_t(2.2, n) * s / 1.6 / np.cos(np.radians(lat)), lat + r.standard_t(2.2, n) * s / 1.6, .10 + .5 * r.random(n) ** 4], 1))
    q = np.concatenate(pts)
    q = q[(q[:, 1] > -20) & (q[:, 1] < 72)]
    v = vec(q[:, 0], q[:, 1])
    c, a = np.degrees(np.arcsin(v[:, 0])), np.degrees(np.arctan2(-v[:, 1], v[:, 2]))
    k = (a > A0 + 1) & (a < A1 - 1) & (abs(c) < C1 - 2)
    x, y, w = u_of_a(a[k]) * (NU - 1), v_of_c(c[k]) * (NV - 1), q[k, 2]
    on = land_d[y.astype(int), x.astype(int)] > .0
    x, y, w = x[on], y[on], w[on]
    for j in range(-3, 4):
        for i in range(-3, 4):
            X, Y = np.round(x).astype(int) + i, np.round(y).astype(int) + j
            g = np.exp(-((X - x) ** 2 + (Y - y) ** 2) / 2.2)
            ok = (X >= 0) & (X < NU) & (Y >= 0) & (Y < NV)
            np.add.at(L, (Y[ok], X[ok]), (w * g)[ok].astype(F))
    return np.minimum(L, 3.0)


def clouds(p, lat, lon):
    H, W = lat.shape
    lo = grid(768, 1152)
    # циклоны умеренных широт: центр (долгота, широта), сила, радиус в радианах
    storms = [(vec(o, a).astype(F), k, r) for o, a, k, r in ((-14, 58, 2.6, .10), (34, 64, 2.0, .085), (12, 71, 1.6, .06), (62, 55, 1.8, .09), (-34, 47, 2.2, .10))]

    def swirl(q):
        s = [0, 0, 0]
        for c, k, r in storms:
            dd = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2
            f = F(k * 80) * np.exp(-dd / F(2 * r * r))
            for i in range(3):
                s[i] = s[i] + f * (c[(i + 1) % 3] * q[(i + 2) % 3] - c[(i + 2) % 3] * q[(i + 1) % 3])
        return s
    q = advect(lo, 3.2, 14, .0008, 71, 3, swirl)
    q = advect(q, 11, 6, .00016, 75, 3)
    la, lg = latlon(lo)
    la2 = la + fbm3(lo, 4, 4, 81) * 8
    cover = -.02 + .24 * ss(45, 58, la2) - .22 * ss(66, 76, la2) - .30 * box(la2, lg, 12, 37, -20, 62, 4) + .10 * box(la2, lg, -12, 10, -40, 60, 5)
    base = fbm3(q, 4.2, 7, 91, gain=.55)
    cover, base = upres(cover + base * F(1.05), H, W), None
    Q = [upres(v, H, W) for v in q]
    # мелочь почти не сносится течением: растянутая, она превращается в древесный узор
    fine = fbm3(norm([a + F(.22) * (b - a) for a, b in zip(p, Q)]), 30, 8, 95, gain=.60)
    puff = fbm3(p, 150, 5, 99, gain=.6)
    x = cover + fine * F(.62) + puff * F(.16)
    dens = ss(.02, .55, x)
    # рваные кучевые поля там, где сплошного слоя нет
    cu = ss(.16, .42, puff * F(.8) + fine * F(.5) + cover * F(.45) - F(.03))
    dens = np.maximum(dens, cu * F(.75) * ss(-.30, .02, cover))
    return dens, np.clip(x + F(.10), 0, 1.2) * dens


def build(force=False):
    if not force and os.path.exists(os.path.join(GEN, "space_earth_b.exr")):
        return
    p = grid(NV, NU)
    lat, lon = latlon(p)
    col, land, h, d = surface(p, lat, lon)
    save("space_earth_a.png", np.concatenate([(srgb(col) * 255 + .5).astype(np.uint8), (land[..., None] * 255 + .5).astype(np.uint8)], -1), False)
    del col
    li = towns(d)
    cd, ch = clouds(p, lat, lon)
    save("space_earth_b.exr", np.stack([cd, li, h, ch], -1).astype(np.float32), True)
    np.savez(os.path.join(GEN, "space_earth_h.npz"), h=_down(h), c=_down(ch))


def _down(a, k=4):
    H, W = a.shape[0] // k * k, a.shape[1] // k * k
    return a[:H, :W].reshape(H // k, k, W // k, k).mean((1, 3)).astype(np.float16)


if __name__ == "__main__":
    import time
    t = time.time(); build("force" in sys.argv); print("EARTH MAPS", round(time.time() - t, 1))
