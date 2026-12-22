"""Окна ближних домов: проём, рама, стекло, комната с мебелью, шторы, балконы."""
from city_geo import *
from city_mats import *

# температура ламп: от старой лампочки до телевизора
HUES = np.array([(1, .47, .16), (1, .56, .24), (1, .64, .34), (1, .75, .50), (1, .90, .76), (.48, .64, 1.0)])
HUE_P = [.16, .34, .28, .13, .06, .03]
PAPER = np.array([(.72, .68, .60), (.70, .60, .42), (.52, .58, .46), (.62, .46, .40), (.50, .56, .62), (.66, .66, .64), (.45, .22, .16)])


def apartments(rng, nb, nf, lit):
    """Квартиры по 1–3 окна: у соседних окон одна лампа и одни привычки."""
    on, hue, gain, cur = np.zeros((nf, nb), bool), np.zeros((nf, nb, 3)), np.zeros((nf, nb)), np.zeros((nf, nb), int)
    for j in range(nf):
        i = 0
        while i < nb:
            n = int(rng.integers(1, 4)); s = slice(i, i + n); w = len(range(*s.indices(nb)))
            home = rng.random() < lit * 1.35
            on[j, s] = home & (rng.random(w) < .74)
            hue[j, s] = HUES[rng.choice(6, p=HUE_P)]
            gain[j, s] = np.clip(np.exp(rng.normal(-.35, .6)), .14, 1.8) * rng.uniform(.8, 1.2, w)
            cur[j, s] = rng.choice(5, p=[.27, .33, .16, .16, .08])     # тюль, портьеры, рулонная штора, открыто, жалюзи
            i += n
    return on, hue, gain, cur


def drape(F, s0, s1, o, h0, h1, col, em, lamp, folds=7, amp=.05):
    """Ткань складками: зигзаг из узких полос."""
    q = np.linspace(0, 1, folds + 1)
    for k in range(folds):
        a, b = s0 + (s1 - s0) * q[k], s0 + (s1 - s0) * q[k + 1]
        oa, ob = o + amp * (1 if k % 2 else -1), o + amp * (-1 if k % 2 else 1)
        F.G.quads(np.stack([F.at(a, oa, h0), F.at(b, ob, h0), F.at(b, ob, h1), F.at(a, oa, h1)], 1), CLOTH, col * (1.0 if k % 2 else .82), em, lamp)


def frames(F, cx, h0, hh, ww, o, kind, col):
    """Переплёт: внешняя рама и рисунок средников по эпохе дома."""
    n = len(cx); full = np.full(n, 1.); ww = np.broadcast_to(np.asarray(ww, float), (n,))
    for sg in (-1, 1):
        F.box(cx + sg * (ww / 2 - .04), o, h0 + hh / 2, .08, .09, hh, PAINT, col)
    for q in (0, 1):
        F.box(cx, o, h0 + (hh - .08) * q + .04, ww, .09, .08, PAINT, col)
    if kind == "casement":
        F.box(cx, o + .01, h0 + hh * .37, .09 * full, .08, hh * .74, PAINT, col); F.box(cx, o, h0 + hh * .74, ww, .08, .07, PAINT, col)
        for sg in (-1, 1):
            F.box(cx + sg * ww * .25, o, h0 + hh * .42, ww * .5, .05, .035, PAINT, col)
    elif kind == "sash":
        F.box(cx, o + .02, h0 + hh * .5, ww, .09, .08, PAINT, col)
        F.box(cx, o, h0 + hh * .5, .04, .05, hh, PAINT, col)
    elif kind == "steel":
        for q in (-.25, 0, .25):
            F.box(cx + q * ww, o, h0 + hh * .5, .045, .05, hh, PAINT, col)
        for q in (.25, .5, .75):
            F.box(cx, o, h0 + hh * q, ww, .05, .045, PAINT, col)
    else:
        F.box(cx - ww * .18, o, h0 + hh * .5, .07, .08, hh, PAINT, col)


def rooms(F, rng, cx, h0, hh, ww, bw, zb, fh, th, on, hue, gain, cur, lod=0):
    """Комнаты за окнами: стены, мебель, светильник, шторы. Лампа каждой комнаты задаётся точкой."""
    n = len(cx); ww = np.broadcast_to(np.asarray(ww, float), (n,))
    dim = np.array((.006, .008, .013))
    E = np.where(on[:, None], hue * gain[:, None], dim)
    lp = F.at(cx + rng.uniform(-.4, .4, n), -th - rng.uniform(1.2, 2.2, n), zb + fh - .62)
    dp, r0, r1, f0, f1 = 3.7, cx - bw / 2 + .08, cx + bw / 2 - .08, zb + .06, zb + fh - .24
    pap = PAPER[rng.integers(0, len(PAPER), n)] * rng.uniform(.8, 1.1, (n, 1))
    F.panel(r0, r1, -dp, f0, f1, ROOM, pap, E, lp)
    F.side(r0, -th, -dp, f0, f1, ROOM, pap, E, lp); F.side(r1, -th, -dp, f0, f1, ROOM, pap * .95, E, lp)
    F.slab(r0, r1, -th, -dp, f1, ROOM, (.78, .76, .72), E, lp); F.slab(r0, r1, -th, -dp, f0, ROOM, (.28, .17, .10), E, lp)
    ids = np.nonzero(on | (rng.random(n) < .25))[0]
    kind = rng.integers(0, 6, n); jx = rng.uniform(-.25, .25, n) * bw
    def put(m, dx, o, h, w, d, t, col, mat=ROOM, em=None):
        k = ids[np.isin(kind[ids], m)]
        if len(k):
            c = col[k] if isinstance(col, np.ndarray) and col.ndim == 2 else col
            F.box(cx[k] + jx[k] + dx, o, zb[k] + h, w, d, t, mat, c, E[k] if em is None else np.minimum(E[k] * em, 9), lp[k])
    tint = rng.uniform(.08, .6, (n, 3))
    dark, white = (.13, .075, .04), (.70, .69, .66)
    put((0,), 0, -dp + .55, .42, 1.9, .85, .8, tint * .7); put((0, 3, 5), .1, -dp + .05, 1.72, .95, .05, .62, dark); put((0, 3, 5), .1, -dp + .09, 1.72, .82, .04, .50, tint)
    put((0,), 1.0, -dp + .7, .75, .05, .05, 1.5, dark); put((0,), 1.0, -dp + .7, 1.60, .36, .36, .34, white, SIGN, 5)
    put((1,), 0, -dp + .22, 1.15, 1.9, .36, 2.2, dark)
    if lod == 0:
        for r in range(5):
            for q in range(6):                              # корешки книг
                put((1,), -.78 + .31 * q, -dp + .41, .32 + .42 * r, .27 - .03 * ((q * 7 + r) % 3), .05, .27 + .04 * ((q + r * 3) % 3), rng.uniform(.05, .6, (n, 3)))
    put((2,), 0, -dp + .30, .47, 2.2, .6, .92, white); put((2,), 0, -dp + .20, 1.80, 2.2, .36, .72, tint * .5 + .3); put((2,), 0, -dp + .30, 1.41, 2.0, .06, .03, white, SIGN, 5); put((2,), .95, -dp + .36, 1.0, .65, .66, 1.95, (.62, .63, .64))
    put((3,), -.5, -dp + .35, 1.1, 1.3, .6, 2.2, (.42, .30, .18)); put((3,), .7, -dp + .35, .5, .9, .1, 1.0, dark)
    put((4,), 0, -2.0, .74, 1.4, .9, .06, dark); put((4,), 0, -2.0, 2.0, .02, .02, .9, dark); put((4,), 0, -2.0, 1.62, .46, .46, .22, white, SIGN, 6)
    k = np.nonzero(on & (kind != 4))[0]                     # люстра
    F.G.boxes(lp[k] + UP * .16, (.44, .44, .16), SIGN, em=np.minimum(E[k] * 5.5, 8), axes=F.ax)
    # шторы
    sheer = np.array((.86, .82, .74))
    fab = np.array([(.80, .74, .62), (.55, .30, .20), (.42, .46, .36), (.72, .70, .66), (.34, .36, .44)])[rng.integers(0, 5, n)]
    t0 = h0 + hh; w2 = ww / 2
    k = np.nonzero(cur == 0)[0]
    if len(k):
        drape(F, cx[k] - w2[k], cx[k] + w2[k], -th - .16, h0[k], t0[k], sheer, E[k] * .62, lp[k], 12 if lod == 0 else 6)
    k = np.nonzero(cur == 1)[0]
    if len(k):
        wd = ww[:, None] * rng.uniform(.16, .40, (n, 2))
        for sg in (0, 1):
            a = cx[k] - w2[k] if sg == 0 else cx[k] + w2[k] - wd[k, 1]
            drape(F, a, a + wd[k, sg], -th - .16, h0[k], t0[k], fab[k], E[k] * .72, lp[k], 5 if lod == 0 else 3)
    k = np.nonzero(cur == 2)[0]
    if len(k):
        dr = hh[k] * rng.uniform(.25, .92, len(k)); F.panel(cx[k] - w2[k], cx[k] + w2[k], -th - .06, t0[k] - dr, t0[k], CLOTH, sheer * .92, E[k] * .66, lp[k])
    k = np.nonzero(cur == 4)[0]
    if len(k):
        m = 9
        for q in range(m):
            F.box(cx[k], -th - .08, h0[k] + hh[k] * (q + .5) / m, ww[k], .05, hh[k] / m * .62, CLOTH, (.72, .72, .70), E[k] * .75, lp[k])


def windows(F, rng, cx, h0, hh, ww, bw, zb, fh, th, kind, col, state, lod=0):
    n = len(cx)
    frames(F, cx, h0, hh, ww, -th + .06, kind, col)
    F.panel(cx - ww / 2, cx + ww / 2, -th + .05, h0, h0 + hh, PANE, lamp=rng.random((n, 3)))
    rooms(F, rng, cx, h0, hh, ww, bw, zb, fh, th, *state, lod=lod)


def railing(F, s0, s1, o, h, col, lod=0, glass=False, height=1.02, step=.13):
    """Ограждение балкона: кованое (прутья и пояс) либо стеклянное."""
    s0, s1 = np.atleast_1d(np.asarray(s0, float)), np.atleast_1d(np.asarray(s1, float)); h = np.broadcast_to(np.asarray(h, float), s0.shape)
    c, w = (s0 + s1) / 2, s1 - s0
    F.box(c, o, h + height, w, .06, .05, METAL, col, skip=())
    if glass:
        F.panel(s0, s1, o, h + .08, h + height, PANE, lamp=(.5, .5, .5))
        return
    F.box(c, o, h + .10, w, .035, .035, METAL, col, skip=()); F.box(c, o, h + height - .16, w, .03, .03, METAL, col, skip=())
    st = step if lod == 0 else step * 2
    for a, b, z in zip(s0, s1, h):
        s = np.arange(a + .02, b, st)
        F.box(s, o, z + height / 2, .028 if lod == 0 else .045, .028, height - .06, METAL, col, skip=(1,))


def balcony(F, s0, s1, dep, h, slab, col, rail, lod=0, glass=False, solid=None):
    """Плита с консолями и ограждением с трёх сторон."""
    s0, s1, h = np.atleast_1d(s0).astype(float), np.atleast_1d(s1).astype(float), np.atleast_1d(h).astype(float)
    F.box((s0 + s1) / 2, dep / 2, h - .08, s1 - s0, dep, .16, slab, col, skip=())
    F.box((s0 + s1) / 2, dep / 2 + .03, h + .01, s1 - s0 + .08, dep + .06, .05, slab, np.asarray(col) * 1.1, skip=())
    if solid is not None:
        F.box((s0 + s1) / 2, dep - .05, h + .5, s1 - s0, .07, .95, PAINT, solid, skip=())
        F.box((s0 + s1) / 2, dep - .05, h + 1.03, s1 - s0, .09, .06, METAL, rail, skip=())
    else:
        railing(F, s0 + .03, s1 - .03, dep - .05, h, rail, lod, glass)
    for s in (s0 + .04, s1 - .04):
        F.box(s, dep / 2, h + 1.02, .05, dep, .05, METAL, rail, skip=()); F.box(s, dep / 2, h + .10, .035, dep, .035, METAL, rail, skip=())
        if lod == 0 and not glass and solid is None:
            for q in np.arange(.14, dep, .14):
                F.box(s, q, h + .5, .028, .028, .96, METAL, rail)
