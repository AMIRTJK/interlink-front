"""Зелень полей: хлеба, живые изгороди, лиственные деревья, рощи."""
from world import *
import nature_plants as pl
import fields_map as fm

G = (560, 1500)


def trees_lib():
    """0–2 дубы и липы, 3–4 тополя, 5–6 подробные для ближнего плана, 7–9 рощицы для дальнего."""
    M = [pl.foliage("oak", (.020, .032, .008), (.092, .108, .026), .13, .035, .42, (1.7, 1.55, .5)), pl.bark("oakbark", (.075, .058, .042))]
    r = np.random.default_rng(21)
    out = []
    for i in range(3):
        S = pl.Soup(); pl.add_broad(S, r, 10, 8.4 + i, 40, 330, .36, crown=.33); out.append(S.obj(f"oak{i}", M))
    for i in range(2):
        S = pl.Soup(); pl.add_broad(S, r, 10, 2.1, 46, 230, .24, "poplar"); out.append(S.obj(f"poplar{i}", M))
    for i in range(2):
        S = pl.Soup(); pl.add_broad(S, r, 10, 7.4 + i, 48, 620, .19, crown=.38); out.append(S.obj(f"oakn{i}", M))
    for i in range(3):
        S = pl.Soup()
        for q in range(6):
            a, d = r.uniform(0, 6.28), 11 * math.sqrt(r.random())
            h = r.uniform(8, 14)
            pl.add_broad(S, r, h, h * r.uniform(.7, 1.0), 13, 110, 1.05, at=(d * math.cos(a), d * math.sin(a), 0))
        out.append(S.obj(f"grove{i}", M))
    return pl.palette("lib_oak", out)


def crops(C, rng):
    """Колосья в ближних наделах: стебли с колосом, поле с неровной кромкой."""
    r0 = np.random.default_rng(22)
    wheat = pl.foliage("wheat", (.17, .125, .055), (.45, .365, .195), .06, .010, .35, (1.15, 1.02, .75))
    green = pl.foliage("winter", (.030, .055, .012), (.105, .165, .040), .08, .02, .35)
    out = []
    for i in range(3):
        S = pl.Soup(); pl.add_tufts(S, r0, 300, 3.0, .92, 8, .011, .07, lean=.16)
        n = 1500                                                                       # колосья — отдельные утолщения на верхушках
        x, y, a = r0.uniform(-1.5, 1.5, n), r0.uniform(-1.5, 1.5, n), r0.uniform(0, 6.28, n)
        z = .78 * r0.uniform(.8, 1.15, n)
        p = np.stack([x, y, z], -1); d = np.stack([np.cos(a) * .5, np.sin(a) * .5, 0 * a + .85], -1) * .10
        s = np.stack([-np.sin(a), np.cos(a), 0 * a], -1) * .013
        nn = np.stack([np.cos(a), np.sin(a), 0 * a + .6], -1)
        S.tris(p - s, p + s, p + d, nn, .8, .8, 1.0); S.tris(p + s, p - s, p - d * .35, nn, .8, .8, .7)
        out.append(S.obj(f"wheat{i}", [wheat]))
    for i in range(2):
        S = pl.Soup(); pl.add_tufts(S, r0, 260, 3.0, .26, 8, .012, .08, lean=.4); out.append(S.obj(f"wint{i}", [green]))
    lib = pl.palette("lib_crop", out)
    X, Y = np.meshgrid(np.arange(*G, 2.3), np.arange(15, 210, 2.3))
    x, y = (X + rng.uniform(-.5, .5, X.shape)).ravel(), (Y + rng.uniform(-.5, .5, X.shape)).ravel()
    _, _, d, _, crop = fm.parcel(x, y)
    w = np.isin(crop, (fm.WHEAT, fm.BARLEY)); g = (crop == fm.WINTER) & (y < 120)
    k = (w | g) & (d > 1.9 + .9 * tr.fbm(x / 8, y / 8, 2, 501)) & (fm.zone(x, y) > .7) & (fm.road_dist(x, y) > 3.4)
    x, y, w = x[k], y[k], w[k]
    n = len(x)
    lodge = tr.fbm(x / 13, y / 9, 3, 503)                                             # полёглые места и гребни ветра
    s = rng.uniform(.9, 1.1, n) * (1 + .25 * lodge)
    scatter("crops", np.stack([x, y, tr.height(x, y) - .03], -1), np.stack([.10 * lodge + rng.normal(0, .02, n), .05 + .14 * lodge, rng.choice([0, np.pi], n)], -1),
            np.stack([0 * s + 1.05, 0 * s + 1.05, s], -1), np.where(w, rng.integers(0, 3, n), rng.integers(3, 5, n)), lib, C)
    print("crops", n)


def along_row(k, step, rng, off=0.0):
    x = np.arange(G[0], G[1], step)
    x = x + rng.uniform(-.4, .4, len(x)) * step
    return x, fm.bound(k, x) + off


def along_col(k, j, step, rng):
    e = fm.edges(k)[0][j]
    y = np.arange(fm.bound(k, e) + 3, fm.bound(k + 1, e) - 3, step)
    y = y + rng.uniform(-.4, .4, len(y)) * step
    return fm.side_x(k, j, y), y


def hedges(C, rng, trees):
    """Живые изгороди и деревья по межам."""
    r0 = np.random.default_rng(23)
    M = [pl.foliage("hedge", (.020, .032, .009), (.080, .098, .028), .14, .04, .38, (1.7, 1.5, .5)), pl.bark("hedgewood", (.07, .055, .04))]
    out = []
    for i in range(4):
        S = pl.Soup()
        for q in range(5):
            pl.add_broad(S, r0, r0.uniform(.8, 1.15), r0.uniform(.7, 1.0), 7, 95, .13, at=(r0.uniform(-.7, .7), r0.uniform(-.35, .35), 0))
        out.append(S.obj(f"hedge{i}", M))
    lib = pl.palette("lib_hedge", out)
    P, T = [], []
    for k in range(1, 9):
        x, y = along_row(k, 1.25, rng, 2.6 if k == fm.ROAD else 0)
        on = tr.gnoise(x / 90, np.full_like(x, k * 3.7), 511) > (.12 if k <= 2 else -.12)       # изгородь с разрывами
        P.append(np.stack([x[on], y[on]], -1))
        x, y = along_row(k, 11 if k > 2 else 27, rng, 3.4 if k == fm.ROAD else 0)
        t = rng.random(len(x)) < (.24 if k > 2 else .30)
        T.append(np.stack([x[t], y[t]], -1))
        e = fm.edges(k)[0]
        for j in range(len(e)):
            if tr._hash(np.array(k), np.array(j), 5) < (.62 if k > 1 else .30):
                x, y = along_col(k, j, 1.35, rng); P.append(np.stack([x, y], -1))
                x, y = along_col(k, j, 16, rng); t = rng.random(len(x)) < .34; T.append(np.stack([x[t], y[t]], -1))
    x, y = np.concatenate(P).T
    k = (fm.zone(x, y) > .35) & (fm.road_dist(x, y) > 2.4)
    x, y = x[k], y[k]; n = len(x)
    s = rng.uniform(1.2, 2.3, n) * (1 + .5 * tr.fbm(x / 25, y / 25, 2, 513))
    scatter("hedges", np.stack([x, y, tr.height(x, y) - .15], -1), np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), np.stack([s * 1.1, s * 1.1, s], -1), rng.integers(0, 4, n), lib, C)
    print("hedges", n)
    x, y = np.concatenate(T).T
    # одиночные ориентиры вблизи: мелькают мимо окна
    far = y > 105
    x = np.concatenate([x[far], [930, 1050, 1318, 1452]]); y = np.concatenate([y[far], [84, 72, 90, 66]])
    k = (fm.zone(x, y) > .35) & (fm.road_dist(x, y) > 3) & open_view(x, y)
    x, y = x[k], y[k]; n = len(x)
    pop = tr.gnoise(x / 140, y / 140, 515) > .22
    idx = np.where(y < 100, rng.integers(5, 7, n), np.where(pop, rng.integers(3, 5, n), rng.integers(0, 3, n)))
    s = np.where(pop & (y > 100), rng.uniform(1.4, 2.1, n), rng.uniform(.65, 1.55, n))
    s = np.where(y < 100, rng.uniform(.75, 1.15, n), s)
    scatter("hedge_trees", np.stack([x, y, tr.height(x, y) - .2], -1), np.stack([rng.normal(0, .02, n), rng.normal(0, .02, n), rng.uniform(0, 6.28, n)], -1), np.stack([s * rng.uniform(.85, 1.2, n), s * rng.uniform(.85, 1.2, n), s], -1), idx, trees, C)


def copses(C, rng, trees):
    """Перелески на склонах между полями."""
    X, Y = np.meshgrid(np.arange(620, 1520, 13.0), np.arange(200, 700, 13.0))
    x, y = (X + rng.uniform(-6, 6, X.shape)).ravel(), (Y + rng.uniform(-6, 6, X.shape)).ravel()
    c = tr.fbm(x / 190, y / 120, 3, 521)
    k = (c > .20 - .0002 * (y - 300)) & (fm.zone(x, y) > .3) & (fm.road_dist(x, y) > 9) & clear_of_farms(x, y, 46) & open_view(x, y)
    n = k.sum()
    s = rng.uniform(.9, 1.7, n)
    scatter("copse", np.stack([x[k], y[k], tr.height(x[k], y[k]) - .3], -1), np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), s, rng.integers(0, 3, n), trees, C)


def groves(C, rng, trees):
    """Сплошной лес на дальних холмах; видны и из горной долины."""
    X, Y = np.meshgrid(np.arange(200, 1900, 21.0), np.arange(700, 2700, 21.0))
    x, y = (X + rng.uniform(-10, 10, X.shape)).ravel(), (Y + rng.uniform(-10, 10, X.shape)).ravel()
    c = tr.fbm(x / 330, y / 260, 4, 523)
    k = (c > .16 - .34 * tr.ss(1000, 2100, y)) & (tr.to_fields(x, y) > .5) & (x < 1480) & (x + .37 * y < 1800)
    n = k.sum()
    s = rng.uniform(.9, 1.4, n)
    scatter("groves", np.stack([x[k], y[k], tr.height(x[k], y[k]) - .8], -1), np.stack([0 * s, 0 * s, rng.uniform(0, 6.28, n)], -1), s, rng.integers(7, 10, n), trees, C)
    print("groves", n)


# хутора: x, y, поворот, набор построек
FARMS = ((1118, 160, .10, 0), (1006, 268, -.18, 1), (1268, 338, .16, 2), (1392, 214, -.12, 3), (1180, 452, .22, 1), (905, 402, -.10, 2), (1452, 505, .12, 0), (1058, 690, .05, 3), (1330, 640, -.2, 1))


def open_view(x, y):
    """Коридор перед каждым хутором, где нет деревьев: иначе постройки не видны из окна."""
    ok = np.ones(np.shape(x), bool)
    for fx, fy, *_ in FARMS:
        ok &= ~((y < fy - 8) & (y > .35 * fy) & (np.abs(x - fx - 14) < 34 + .30 * (fy - y)))
    return ok


def clear_of_farms(x, y, r):
    ok = np.ones(np.shape(x), bool)
    for fx, fy, *_ in FARMS:
        ok &= np.hypot((x - fx - 14) * .75, y - fy - 6) > r
    return ok
