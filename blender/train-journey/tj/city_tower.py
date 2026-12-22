"""Небоскрёбы дальнего берега: оболочка из этажей, простенков и стеклопакетов, двенадцать силуэтов, техника и подсветка верхов."""
from city_plan import *
from city_house import plain

OFFICE = np.array([(1, .90, .74), (.94, .97, 1.0), (1, .80, .56), (1, .95, .86)])
HOME = np.array([(1, .52, .22), (1, .64, .34), (1, .76, .50), (1, .88, .72), (.6, .75, 1.0)])


def night(rng, F, m, kind, lit):
    """Рисунок горящих окон: офис горит этажами и зонами, жильё — вразброс и разным светом."""
    if kind == "office":
        tone = OFFICE[rng.integers(0, 4)]
        fl = rng.random(F) < lit * 1.25; cut = np.cumsum(rng.random((F, m)) < .20, 1)
        z = rng.random((F, m + 1))[np.arange(F)[:, None], cut] < .72
        on = (fl[:, None] & z) | (rng.random((F, m)) < .05)
        return on[..., None] * tone * (rng.uniform(.55, 1.15, (F, 1)) * rng.uniform(.8, 1.1, (F, m)))[..., None]
    q = rng.choice(5, (F, m), p=[.24, .36, .22, .13, .05])
    on = rng.random((F, m)) < lit * (.6 + .8 * rng.random((1, m)))
    return (on * np.clip(np.exp(rng.normal(-.2, .5, (F, m))), .2, 1.8))[..., None] * HOME[q]


def shell(G, rng, poly, z0, z1, poly2=None, taper=1.0, twist=0.0, fh=3.7, bay=3.0, depth=.35, slab=.9, pier=.45, wall=CONCR, col=(.4, .4, .4), tint=(.6, .72, .85), kind="office", lit=.5, gain=1.7, wash=None, band=0):
    """Оболочка по контуру poly (против часовой), плавно переходящему в poly2 или сужающемуся; wash — цвет заливающего света."""
    poly = np.asarray(poly, float); c = poly.mean(0); K = len(poly)
    F = max(1, int(round((z1 - z0) / fh))); q = np.linspace(0, 1, F + 1)[:, None, None]; zz = np.linspace(z0, z1, F + 1)
    A = poly - c; B = (np.asarray(poly2, float) - c) if poly2 is not None else A * taper
    R = A * (1 - q) + B * q
    if twist:
        a = twist * q[:, :, 0]; R = np.stack([R[..., 0] * np.cos(a) - R[..., 1] * np.sin(a), R[..., 0] * np.sin(a) + R[..., 1] * np.cos(a)], -1)
    R = R + c; col = np.asarray(col, float)
    P3 = lambda xy, z: np.concatenate([xy, np.broadcast_to(np.asarray(z, float)[..., None], (*xy.shape[:-1], 1))], -1)
    wm, we = wall, (0, 0, 0)
    if wash is not None: wm, we = ROOM, np.asarray(wash, float) * 5
    for k in range(K):
        a, b = R[:, k], R[:, (k + 1) % K]; e = b - a; L = np.linalg.norm(e, axis=1, keepdims=True) + 1e-9; n = np.stack([e[:, 1], -e[:, 0]], -1) / L
        if np.min(n[:, 1] - .36 * np.abs(n[:, 0])) > 0:      # грани, отвёрнутые от поезда, не строим
            continue
        nb = max(1, int(round(L.max() / (bay * .66)))); t = np.linspace(0, 1, nb + 1)

        pt = a[:, None] + e[:, None] * t[None, :, None]; inn = pt - n[:, None] * depth
        lo, hi = zz[:-1, None] + 0 * t[:-1], zz[1:, None] + 0 * t[:-1]
        em = night(rng, F, nb, kind, lit) * gain
        G.quads(np.stack([P3(inn[:-1, :-1], lo), P3(inn[:-1, 1:], lo), P3(inn[1:, 1:], hi), P3(inn[1:, :-1], hi)], 2), GLASS, tint, em.reshape(-1, 3), rng.random((F * nb, 3)))
        # перекрытия: лента на всю грань, полка и нижняя плоскость
        s = np.full(F + 1, slab)
        if band: s[::band] = slab * 2.6                      # технические этажи
        h0, h1 = zz - s / 2, zz + s / 2; mid = (a + b) / 2 + n * 7
        lp = P3(mid, np.full(F + 1, z0 - 2.0)) if wash is not None else (0, 0, -999)
        ia, ib = a - n * depth, b - n * depth
        G.quads(np.stack([P3(a, h0), P3(b, h0), P3(b, h1), P3(a, h1)], 1), wm, col, we, lp)
        G.quads(np.stack([P3(ia, h0), P3(ib, h0), P3(b, h0), P3(a, h0)], 1), wm, col * .8, we, lp); G.quads(np.stack([P3(a, h1), P3(b, h1), P3(ib, h1), P3(ia, h1)], 1), wm, col, we, lp)
        # простенки: сквозные вертикали
        if pier > 0:
            u = (e / L)[:, None] * pier * .72 / 2; o = pt + n[:, None] * .16; j0 = np.arange(F) if (twist or poly2 is not None or taper != 1.0) and F > 6 else np.array([0]); j1 = j0 + 1 if len(j0) > 1 else np.array([F])
            Z0, Z1 = zz[j0][:, None] + 0 * t, zz[j1][:, None] + 0 * t; m = len(j0) * (nb + 1)
            lp2 = np.broadcast_to(P3((pt[:1] + n[:1, None] * 7), np.full((1, nb + 1), z0 - 2.0)), (len(j0), nb + 1, 3)).reshape(-1, 3) if wash is not None else (0, 0, -999)
            for p, r in ((o - u, o + u), (inn - u, o - u), (o + u, inn + u)):
                G.quads(np.stack([P3(p[j0], Z0), P3(r[j0], Z0), P3(r[j1], Z1), P3(p[j1], Z1)], 2), wm, col * 1.04, we, lp2)
    top, ctr = P3(R[-1], np.full(K, z1 + slab / 2)), np.array([*c, z1 + slab / 2]); nx = np.roll(top, -1, 0)
    G.quads(np.stack([top, nx, np.broadcast_to(ctr, top.shape), np.broadcast_to(ctr, top.shape)], 1), ROOF, (.09, .09, .095)); G.quads(np.stack([top, nx, nx + UP * 1.4, top + UP * 1.4], 1), wall, col)


def rect(x, y, w, d, a=0.0, dx=0.0, dy=0.0):
    c, s = math.cos(a), math.sin(a)
    return [(x + (p + dx) * c - (q + dy) * s, y + (p + dx) * s + (q + dy) * c) for p, q in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]


def oval(x, y, rx, ry, p=.6, n=28):
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    return np.stack([x + rx * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** p, y + ry * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** p], -1)


GLASSY = [dict(wall=METAL, col=(.10, .11, .12), tint=(.62, .76, .90), slab=.55, pier=.16, bay=3.0, depth=.12), dict(wall=METAL, col=(.17, .16, .14), tint=(.86, .74, .56), slab=.7, pier=.18, bay=3.0, depth=.15), dict(wall=METAL, col=(.32, .33, .35), tint=(.70, .80, .88), slab=.8, pier=.30, bay=2.8, depth=.25), dict(wall=METAL, col=(.03, .035, .04), tint=(.42, .54, .60), slab=.5, pier=.14, bay=3.2, depth=.10)]
STONY = [dict(wall=STONE, col=(.50, .45, .37), tint=(.5, .56, .62), slab=1.5, pier=1.25, bay=3.0, depth=.45, fh=3.5), dict(wall=BRICK, col=(.27, .13, .095), tint=(.5, .56, .62), slab=1.55, pier=1.45, bay=3.1, depth=.40, fh=3.2), dict(wall=CONCR, col=(.52, .51, .48), tint=(.55, .62, .70), slab=1.2, pier=.95, bay=3.3, depth=.60, fh=3.3), dict(wall=STONE, col=(.40, .34, .27), tint=(.5, .55, .6), slab=1.4, pier=1.3, bay=2.8, depth=.45, fh=3.5), dict(wall=CONCR, col=(.36, .35, .34), tint=(.5, .6, .7), slab=1.0, pier=.7, bay=3.0, depth=.5, fh=3.4)]
WARMW, COOLW = (1, .72, .42), (.80, .90, 1.0)


def mast(G, x, y, z, h, r=.7):
    for q, s in ((.40, 1.0), (.75, .6), (1.0, .32)):
        G.rods([(x, y, z)], [(x, y, z + h * q)], r * s, r * s * .8, METAL, (.30, .30, .31), k=6)
    G.boxes([(x, y, z + h)], (1.1, 1.1, 1.1), SIGN, em=(7, .35, .2))


def plant(G, rng, x, y, z, w, d, a):
    """Техэтаж, градирни, краны для мойки окон."""
    ax = ((math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0)); U, V = np.array(ax[0]), np.array(ax[1]); c = np.array((x, y, z))
    G.boxes([c + UP * 2.6], (w * .5, d * .5, 5.2), METAL, (.22, .22, .23), axes=ax); n = 6; o = rng.uniform(-.40, .40, (n, 2)) * [w, d]
    G.boxes(c + o[:, :1] * U + o[:, 1:] * V + UP * 1.4, np.stack([rng.uniform(2, 5, n), rng.uniform(2, 4, n), np.full(n, 2.8)], -1), PAINT, (.30, .30, .30), axes=ax)
    if rng.random() < .5: G.rods([c + U * w * .1], [c + U * w * .1 + UP * rng.uniform(8, 15)], .16, .08, METAL, (.3, .3, .3), k=5)


def tower(G, rng, x, y, z, h, form, w=None, st=None):
    """form: box, deco, oval, twist, notch, obelisk, needle, chisel, arch, wedge, twin."""
    w = w or rng.uniform(24, 36); d, a = w * rng.uniform(.75, 1.0), rng.uniform(-.30, .30)
    st = dict(st or (STONY if form in ("deco", "needle", "arch") or (form == "box" and rng.random() < .55) else GLASSY)[int(rng.integers(0, 4))])
    st["col"] = tuple(np.array(st["col"]) * rng.uniform(.8, 1.15)); st.setdefault("kind", "home" if st["wall"] == BRICK or rng.random() < .30 else "office"); st["lit"] = rng.uniform(.17, .34) if st["kind"] == "office" else rng.uniform(.15, .27)
    S = lambda P, z0, z1, **q: shell(G, rng, P, z0, z1, **{**st, **q}); T = z + h
    if form == "box":
        S(rect(x, y, w * 1.25, d * 1.2, a), z, z + 11, fh=5.0, bay=4.5, lit=.9, gain=1.5, kind="office"); S(rect(x, y, w, d, a), z + 11, T, band=int(rng.choice([0, 14, 18]))); plant(G, rng, x, y, T, w, d, a)
    elif form == "deco":                                     # уступы, пилястры и подсвеченный верх
        lo = 0.
        for q, s, ws in ((.50, 1.12, None), (.74, .84, None), (.89, .60, None), (1.0, .38, np.array(WARMW) * 1.1)):
            S(rect(x, y, w * s, d * s, a), z + h * lo, z + h * q, wash=ws); lo = q
        shell(G, rng, rect(x, y, w * .30, d * .30, a), T, T + h * .06, taper=.25, **{**st, "wash": np.array(WARMW) * 1.4, "bay": 9, "lit": 0}); mast(G, x, y, T + h * .05, h * .20, 1.0)
    elif form == "oval":
        P = oval(x, y, w * .56, d * .56); S(P, z, T, bay=9, band=16); S(oval(x, y, w * .54, d * .54), T, T + 8, bay=9, lit=0, slab=.35, fh=1.6, wash=np.array(COOLW) * .35); plant(G, rng, x, y, T + 1, w * .6, d * .6, a)
    elif form == "twist":
        S(oval(x, y, w * .55, w * .55, .55, 20), z, T, bay=9, taper=.72, twist=1.35, slab=.8); mast(G, x, y, T, h * .08)
    elif form == "notch":
        S(rect(x, y, w, d, a, -w * .28), z, z + h * .84); S(rect(x, y, w * .9, d * .86, a, w * .30), z, T); plant(G, rng, x + w * .28, y, T, w * .7, d * .7, a); plant(G, rng, x - w * .30, y, z + h * .84, w * .7, d * .7, a)
    elif form == "obelisk":
        S(rect(x, y, w * 1.1, w * 1.1, a), z, z + h * .84, taper=.62, band=20); S(rect(x, y, w * .60, w * .60, a), z + h * .84, z + h * .90, lit=.0, wash=np.array(COOLW) * .6, bay=2.2); S(rect(x, y, w * .52, w * .52, a), z + h * .90, T, taper=.12, lit=.0, slab=.5, wash=np.array(COOLW) * .5); mast(G, x, y, T, h * .13, .9)
    elif form == "needle":
        S(rect(x, y, w * .62, w * .62, a), z, T, slab=1.5, pier=1.5, bay=3.4, fh=3.9, wall=CONCR, col=(.60, .59, .56), kind="home", lit=.34, band=12)
    elif form == "chisel":                                   # квадрат, переходящий в повёрнутый квадрат
        s = w * .58; P = rect(x, y, s * 2, s * 2, a); m = [((P[i][0] + P[(i + 1) % 4][0]) / 2, (P[i][1] + P[(i + 1) % 4][1]) / 2) for i in range(4)]
        A = [q for i in range(4) for q in (P[i], m[i])]; B2 = [q for i in range(4) for q in (tuple((np.array(m[i - 1]) + np.array(m[i])) / 2), m[i])]
        S(A, z, z + 18, lit=.0, slab=.4); S(A, z + 18, T, poly2=B2, slab=.5, pier=.0, band=0); S(B2, T, T + 9, lit=.0, slab=.3, wash=np.array(COOLW) * .45, bay=2.0); mast(G, x, y, T + 9, h * .22, 1.2)
    elif form == "arch":                                     # венец из сужающихся ярусов
        S(rect(x, y, w, d, a), z, z + h * .66); S(rect(x, y, w * .74, d * .74, a), z + h * .66, z + h * .84); lo = .84
        for q, s in ((.89, .60), (.93, .48), (.965, .36), (1.0, .23)):
            S(rect(x, y, w * s, d * s, a), z + h * lo, z + h * q, taper=.86, lit=.9, kind="home", gain=1.6, bay=2.4, wash=np.array((1, .80, .55)) * .9, slab=.6, fh=2.6); lo = q
        mast(G, x, y, T, h * .16, .8)
    elif form == "wedge":
        S(rect(x, y, w, d, a), z, z + h * .86); P = np.array(rect(x, y, w, d, a)); zt, zl = T, z + h * .86; q = lambda i, zz: np.array((*P[i], zz))
        G.quads([[q(0, zl), q(1, zl), q(1, zt), q(0, zl + 1)], [q(1, zl), q(2, zl), q(2, zt), q(1, zt)], [q(0, zl + 1), q(1, zt), q(2, zt), q(3, zl + 1)]], METAL, np.array(st["col"]) * 1.3 + .05)
    elif form == "twin":
        for sg in (-1, 1):
            S(rect(x, y, w * .62, d * .8, a, sg * w * .46), z, T - (4 if sg > 0 else 0), pier=.7, bay=1.9, slab=.6); plant(G, rng, x + sg * w * .46, y, T, w * .5, d * .6, a)
        S(rect(x, y, w * .5, d * .4, a), z + h * .55, z + h * .60, lit=.9)
