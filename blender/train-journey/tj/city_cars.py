"""Автомобили: кузов — лофт по поперечным сечениям с колёсными арками, стёклами и светом; автобус с салоном."""
from city_tree import *

CARPAINT = 14
PAINTS = {"white": (.62, .62, .60), "silver": (.34, .35, .36), "black": (.018, .018, .021), "blue": (.03, .075, .20), "red": (.33, .025, .022), "grey": (.12, .125, .13), "green": (.035, .085, .06), "sand": (.42, .35, .24), "taxi": (.68, .42, .03)}
# профиль: (x, высота верха, высота подоконной линии, полуширина, полуширина крыши); x вперёд, метры
SHAPES = {
    "sedan": dict(p=[(-2.32, .70, .66, .70, .55), (-2.24, .98, .94, .80, .66), (-1.62, 1.04, .99, .885, .70), (-.95, 1.36, 1.00, .90, .60), (-.40, 1.45, .985, .91, .62), (.20, 1.445, .97, .91, .62), (.52, 1.38, .965, .91, .62), (1.28, 1.00, .955, .895, .72), (1.95, .90, .86, .85, .66), (2.22, .76, .72, .77, .60), (2.34, .58, .54, .66, .50)], wx=(-1.36, 1.42), gl=(-1.55, 1.24), rear=(-1.60, -.92), fr=(.54, 1.27), pil=(-.30,), r=.325, zb=.20),
    "hatch": dict(p=[(-1.98, .72, .68, .70, .56), (-1.92, 1.02, .98, .80, .62), (-1.62, 1.36, 1.00, .865, .60), (-1.10, 1.47, .99, .88, .62), (-.30, 1.51, .97, .885, .63), (.35, 1.47, .96, .885, .63), (.62, 1.38, .955, .88, .63), (1.22, 1.03, .95, .87, .70), (1.68, .92, .88, .82, .64), (1.92, .76, .72, .74, .58), (2.02, .58, .54, .64, .48)], wx=(-1.22, 1.24), gl=(-1.55, 1.18), rear=(-1.90, -1.60), fr=(.62, 1.20), pil=(-.28,), r=.315, zb=.20),
    "suv": dict(p=[(-2.30, .78, .74, .76, .60), (-2.24, 1.12, 1.08, .86, .68), (-2.00, 1.58, 1.12, .92, .66), (-1.20, 1.70, 1.11, .94, .69), (-.20, 1.72, 1.09, .945, .70), (.38, 1.68, 1.08, .945, .69), (.62, 1.60, 1.075, .94, .69), (1.20, 1.18, 1.07, .93, .76), (1.90, 1.08, 1.03, .90, .72), (2.20, .94, .90, .82, .66), (2.32, .70, .66, .72, .56)], wx=(-1.36, 1.42), gl=(-1.92, 1.14), rear=(-2.22, -1.98), fr=(.62, 1.18), pil=(-1.18, -.12), r=.37, zb=.26),
    "wagon": dict(p=[(-2.36, .72, .68, .72, .58), (-2.30, 1.00, .96, .82, .64), (-1.98, 1.36, .99, .88, .62), (-1.30, 1.45, .985, .90, .63), (-.40, 1.48, .975, .905, .64), (.22, 1.465, .965, .905, .64), (.52, 1.39, .96, .905, .64), (1.26, 1.00, .95, .89, .72), (1.95, .90, .86, .85, .66), (2.22, .76, .72, .77, .60), (2.34, .58, .54, .66, .50)], wx=(-1.36, 1.42), gl=(-1.90, 1.22), rear=(-2.28, -1.96), fr=(.52, 1.24), pil=(-1.18, -.30), r=.33, zb=.20),
    "van": dict(p=[(-2.62, .84, .80, .84, .74), (-2.58, 2.02, 1.12, .93, .82), (-1.80, 2.10, 1.12, .96, .84), (0.0, 2.12, 1.11, .965, .84), (1.10, 2.08, 1.10, .965, .83), (1.36, 1.96, 1.10, .96, .82), (2.02, 1.24, 1.08, .94, .80), (2.40, 1.05, 1.00, .90, .74), (2.60, .84, .80, .82, .66), (2.68, .60, .56, .72, .56)], wx=(-1.66, 1.72), gl=(.50, 1.96), rear=(9, 9), fr=(1.34, 2.00), pil=(1.0,), r=.35, zb=.25),
}


def wheel(G, x, y, r, sg):
    """Шина с диском и пятью спицами."""
    a = np.linspace(0, 2 * math.pi, 25)[:-1]; b = a + 2 * math.pi / 24; w = .22
    P = lambda q, rr, yy: np.stack([x + rr * np.cos(q), np.full(len(q), y + sg * yy), r + rr * np.sin(q)], -1)
    for (r0, y0), (r1, y1), c, m in (((r, -w), (r, -.02), (.018, .018, .019), BARK), ((r, -.02), (r * .93, .015), (.022, .022, .023), BARK), ((r * .93, .015), (r * .70, .005), (.020, .020, .021), BARK), ((r * .70, .005), (r * .66, -.03), (.34, .35, .36), METAL), ((r * .66, -.05), (.0, -.05), (.03, .03, .03), METAL)):
        G.quads(np.stack([P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1)], 1), m, c)
    t = np.arange(5) * 2 * math.pi / 5 + .3; G.quads(np.stack([P(t - .32, r * .13, -.012), P(t - .13, r * .67, -.022), P(t + .13, r * .67, -.022), P(t + .32, r * .13, -.012)], 1), METAL, (.40, .41, .42))
    G.quads(np.stack([P(a, r * .16, -.008), P(b, r * .16, -.008), P(b, 0, -.004), P(a, 0, -.004)], 1), METAL, (.25, .25, .26))


def car_mesh(name, kind, paint, on, sign=False):
    sp = SHAPES[kind]; K = np.array(sp["p"]); r, zb = sp["r"], sp["zb"]; ra = r + .055
    xs = np.unique(np.round(np.concatenate([np.linspace(K[0, 0], K[-1, 0], 70), K[:, 0], *[w + ra * np.cos(np.linspace(0, math.pi, 13)) for w in sp["wx"]]]), 3))
    # сглаженная интерполяция профиля: углы кузова скруглены, но линия крыши остаётся чёткой
    fine = np.linspace(K[0, 0], K[-1, 0], 600); ker = np.hanning(33); ker /= ker.sum()
    def prof(i):
        v = np.interp(fine, K[:, 0], K[:, i]); s = np.convolve(np.pad(v, 16, "edge"), ker, "valid"); s[:6], s[-6:] = v[:6], v[-6:]
        return np.interp(xs, fine, s)
    zt, zs, wb, wr = prof(1), prof(2), prof(3), prof(4)
    zs = np.minimum(zs, zt - .015)
    low = np.interp(xs, [K[0, 0], K[0, 0] + .25, K[-1, 0] - .3, K[-1, 0]], [zb + .12, zb, zb, zb + .06])
    arch = np.zeros(len(xs))
    for w in sp["wx"]:
        arch = np.maximum(arch, np.where(np.abs(xs - w) < ra, r + np.sqrt(np.maximum(ra ** 2 - (xs - w) ** 2, 0)), 0))
    cab = np.clip((zt - zs - .05) / .25, 0, 1)
    sec = [(0 * wb, low), (wb * .80, low), (wb * .955, low + .07), (wb * .985, np.full(len(xs), .42)), (wb * 1.0, np.minimum(.66, zs - .06)), (wb * .985, zs - .05), (wb * .955, zs),
           (wb * .92 * (1 - cab) + (wr + .085) * cab, zs + (zt - zs) * (.35 + .43 * cab)), (wb * .80 * (1 - cab) + (wr + .015) * cab, zs + (zt - zs) * (.75 + .20 * cab)), (wr * .62, zt - .004), (0 * wb, zt + .012)]
    Y = np.stack([s[0] for s in sec], 1); Z = np.stack([s[1] for s in sec], 1)
    m = len(sec)
    for j in range(1, 6):
        Z[:, j] = np.maximum(Z[:, j], np.minimum(arch, zs - .03 - .012 * (5 - j)))
    Bd, G = Geo(), Geo()
    xm = (xs[1:] + xs[:-1]) / 2
    for j in range(m - 1):
        for sg in (-1, 1):
            p = lambda i, k: np.stack([xs[i], sg * Y[i, k], Z[i, k]], -1)
            i0, i1 = np.arange(len(xs) - 1), np.arange(1, len(xs))
            Q = np.stack([p(i0, j), p(i1, j), p(i1, j + 1), p(i0, j + 1)], 1); Q = Q if sg < 0 else Q[:, ::-1]
            mat, col = np.full(len(xm), CARPAINT), np.tile(np.array(PAINTS[paint]), (len(xm), 1))
            black = np.zeros(len(xm), bool)
            if j <= 1: black[:] = True                       # днище и порог
            glass = np.zeros(len(xm), bool)
            if j in (6, 7):
                glass = (xm > sp["gl"][0]) & (xm < sp["gl"][1]) & (cab[1:] > .45)
                for w in sp["pil"]:
                    pl = np.abs(xm - w) < .055; black |= pl & glass; glass &= ~pl
                edge = glass & (((xm > sp["fr"][0] - .02) & (xm < sp["fr"][1])) if j == 7 else np.zeros(len(xm), bool)); glass &= ~edge
            if j in (8, 9):
                glass = ((xm > sp["fr"][0]) & (xm < sp["fr"][1])) | ((xm > sp["rear"][0]) & (xm < sp["rear"][1]))
            for k, mt, cl in ((glass, PANE + 100, None), (black & ~glass, BARK, (.016, .016, .017)), (~glass & ~black, CARPAINT, PAINTS[paint])):
                if k.any():
                    Bd.quads(Q[k], 15 if mt == PANE + 100 else mt, cl or (.012, .014, .016))
    for x, k in ((0, 0), (-1, 1)):                           # торцы кузова
        for sg in (-1, 1):
            q = [np.array((xs[x], sg * Y[x, j], Z[x, j])) for j in range(m)]
            for j in range(m - 1):
                c0 = np.array((xs[x], 0, Z[x, j])); c1 = np.array((xs[x], 0, Z[x, j + 1])); Bd.quads([[c0, q[j], q[j + 1], c1]], CARPAINT if j > 2 else BARK, PAINTS[paint] if j > 2 else (.016, .016, .017))
    f, b = K[-1, 0], K[0, 0]; wF, wB = K[-1, 3], K[0, 3]
    for w in sp["wx"]:
        yw = np.interp(w, xs, wb) - .015
        for sg in (-1, 1):
            wheel(G, w, sg * yw, r, sg)
        G.boxes([(w, 0, r + .06)], (ra * 2.0, yw * 1.55, ra * 1.7), BARK, (.006, .006, .006))
    hd = (13, 12, 10.5) if on else (.10, .10, .10); tl = (2.4, .035, .02) if on else (.05, .003, .003)
    zl = np.interp(f - .13, xs, zs) - .05; zr = np.interp(b + .06, xs, zs) - .08
    for sg in (-1, 1):
        G.boxes([(f - .115, sg * (wF + .015), zl - .02)], (.20, .24, .115), SIGN, em=hd); G.boxes([(f - .16, sg * (wF + .10), zl - .015)], (.26, .10, .10), SIGN, em=np.array(hd) * .30)
        G.boxes([(b + .055, sg * (wB + .0), zr)], (.12, .30, .13), SIGN, em=tl); G.boxes([(b + .12, sg * (wB + .11), zr)], (.20, .07, .12), SIGN, em=np.array(tl) * .7)
        xw = sp["gl"][1] - .28; G.boxes([(xw, sg * (np.interp(xw, xs, wb) + .10), np.interp(xw, xs, zs) + .09)], (.13, .20, .14), CARPAINT, PAINTS[paint])
        for x in (-.15, .82) if kind != "van" else (1.0,):
            G.boxes([(x - .45, sg * (np.interp(x, xs, wb) - .004), np.interp(x, xs, zs) - .13)], (.16, .025, .03), METAL, (.3, .3, .3)); G.boxes([(x, sg * (np.interp(x, xs, wb) - .009), .66)], (.012, .02, .64), BARK, (.008, .008, .008))
    G.boxes([(f + .005, 0, zl - .06)], (.05, wF * 1.05, .10), BARK, (.010, .010, .010)); G.boxes([(f + .02, 0, .38)], (.05, wF * 1.5, .16), BARK, (.012, .012, .012)); G.boxes([(b - .005, 0, zr - .06)], (.03, .52, .12), SIGN, em=(.55, .55, .5) if on else (.12, .12, .12))
    if sign:
        G.boxes([(-.1, 0, K[:, 1].max() + .10)], (.22, .62, .16), SIGN, em=(2.6, 1.9, .7))
    return join(name, Bd.mesh("b", car_mats(), lamps=False, smooth=True, weld=True), G.mesh("g", car_mats(), lamps=False))


def join(name, *ms):
    bm = bmesh.new()
    for m in ms:
        bm.from_mesh(m)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in car_mats():
        me.materials.append(m)
    return me


_CM = []


def car_mats():
    if not _CM:
        p = simple("c_carpaint", .30, .35, .5, .03, 1.0)
        g = simple("c_carglass", .03, 0, .9, 0)
        _CM.extend([*materials_cached(), p, g])
    return _CM


def bus_mesh(name, color, on=True):
    """Городской автобус 12 м: остекление в пол-борта, освещённый салон с поручнями и пассажирами."""
    G = Geo(); L, W, H = 12.0, 2.55, 3.05; c = np.array(color); hw = W / 2
    for sg in (-1, 1):
        G.boxes([(0, sg * (hw - .04), .82)], (L - .3, .08, .95), CARPAINT, c); G.boxes([(0, sg * (hw - .04), 2.62)], (L - .3, .08, .42), CARPAINT, c)
        s = np.linspace(-L / 2 + .5, L / 2 - 1.2, 8); G.boxes(np.stack([s, np.full(8, sg * (hw - .04)), np.full(8, 1.85)], -1), (.09, .07, 1.15), BARK, (.02, .02, .02))
        G.boxes([(-L * .02, sg * (hw - .02), .52)], (L - .4, .08, .22), BARK, (.02, .02, .02)); G.quads([[(-L / 2 + .3, sg * (hw - .02), 1.29), (L / 2 - .3, sg * (hw - .02), 1.29), (L / 2 - .3, sg * (hw - .02), 2.42), (-L / 2 + .3, sg * (hw - .02), 2.42)]], PANE)
        for x in (-3.1, 3.4):
            wheel(G, x, sg * (hw - .02), .47, sg); G.boxes([(x, sg * (hw - .10), .70)], (1.18, .30, .62), BARK, (.008, .008, .008))
        for x in (-.4, 4.9):                                 # двери
            G.boxes([(x, sg * hw, 1.42)], (1.25, .03, 2.1), BARK, (.03, .03, .03)); G.quads([[(x - .52, sg * (hw + .02), .62), (x + .52, sg * (hw + .02), .62), (x + .52, sg * (hw + .02), 2.35), (x - .52, sg * (hw + .02), 2.35)]], SIGN, em=(.42, .38, .30))
    k = .9 if on else .05
    G.boxes([(0, 0, 2.93)], (L - .2, W - .06, .24), CARPAINT, c * .9); G.boxes([(-1, 0, 3.12)], (3.4, 1.7, .26), CARPAINT, c * .8)
    for x, d in ((L / 2 - .06, 1), (-L / 2 + .06, -1)):
        G.boxes([(x, 0, .78)], (.14, W - .10, .92), CARPAINT, c); G.boxes([(x, 0, 2.70)], (.14, W - .10, .40), BARK, (.02, .02, .02)); G.boxes([(x + d * .075, 0, 2.70)], (.02, 1.5, .20), SIGN, em=(3.2, 1.5, .25)); G.quads([[(x + d * .02, -hw + .1, 1.24), (x + d * .02, hw - .1, 1.24), (x + d * .02, hw - .1, 2.52), (x + d * .02, -hw + .1, 2.52)]], PANE)
        for sg in (-1, 1):
            G.boxes([(x + d * .06, sg * .98, .70)], (.06, .30, .16), SIGN, em=(12, 11, 9.5) if d > 0 else (2.4, .035, .02))
    G.quads([[(-L / 2 + .2, -hw + .1, .62), (L / 2 - .2, -hw + .1, .62), (L / 2 - .2, hw - .1, .62), (-L / 2 + .2, hw - .1, .62)]], SIGN, em=np.array((.16, .15, .14)) * k); G.quads([[(-L / 2 + .2, -hw + .1, 2.44), (L / 2 - .2, -hw + .1, 2.44), (L / 2 - .2, hw - .1, 2.44), (-L / 2 + .2, hw - .1, 2.44)]], SIGN, em=np.array((.80, .78, .72)) * k)
    for sg in (-.62, .62):
        G.boxes([(0, sg, 2.41)], (L - 1, .14, .04), SIGN, em=np.array((4.2, 4.1, 3.8)) * k)
    rng = np.random.default_rng(3); s = np.arange(-L / 2 + 1.0, L / 2 - 1.6, .85)
    for sg in (-.78, .78):
        G.boxes(np.stack([s, np.full(len(s), sg), np.full(len(s), 1.12)], -1), (.12, .85, .85), SIGN, em=np.array((.06, .10, .22)) * k); q = s[rng.random(len(s)) < .55]
        cc = rng.uniform(.03, .22, (len(q), 3)); G.boxes(np.stack([q + .22, np.full(len(q), sg), np.full(len(q), 1.30)], -1), (.28, .46, .62), SIGN, em=cc * k); G.boxes(np.stack([q + .24, np.full(len(q), sg), np.full(len(q), 1.76)], -1), (.20, .18, .26), SIGN, em=np.array((.30, .20, .14)) * k)
    return join(name, G.mesh(name, car_mats(), lamps=False))
