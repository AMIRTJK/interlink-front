"""Ближние дома: шесть архитектурных типов с карнизами, балконами, мансардами, пожарными лестницами и техникой на крышах."""
from city_window import *
from city_shop import Extras, shopfront, entrance

IRON = (.035, .035, .04)
CREAM, WHITE = (.60, .53, .42), (.66, .64, .59)
STYLES = {
    # доходный дом: светлый камень, сплошные балконы на 2-м и последнем этажах, мансарда
    "paris": dict(wall=STONE, cols=[(.58, .50, .39), (.62, .56, .46), (.54, .48, .40)], trim=1.12, gh=4.5, fh=3.35, bay=2.5, ww=1.20, wh=2.35, sill=.22, frame="casement", fcol=(.50, .48, .44), th=.34, roof="mansard", cont=True, surround="cap", quoin=True),
    # кирпичный лофт: широкие окна в мелкой расстекловке, железный карниз, пожарная лестница
    "loft": dict(wall=BRICK, cols=[(.30, .125, .088), (.25, .105, .08), (.36, .19, .125)], trim=0, tcol=(.42, .36, .28), gh=4.8, fh=3.75, bay=3.1, ww=2.0, wh=2.35, sill=.72, frame="steel", fcol=(.045, .055, .05), th=.36, roof="flat", surround="lintel", escape=True, pier=True),
    # оштукатуренный дом со ставнями под черепицей
    "town": dict(wall=PLASTER, cols=[(.62, .43, .20), (.58, .33, .25), (.66, .56, .33), (.42, .47, .38), (.42, .49, .55), (.64, .60, .52)], trim=0, tcol=(.68, .66, .60), gh=4.1, fh=3.15, bay=2.35, ww=1.08, wh=1.75, sill=.82, frame="casement", fcol=(.66, .64, .60), th=.28, roof="tile", surround="frame", shutters=True),
    # современный дом: тёмный кирпич или белая штукатурка, большие окна со сдвигом, стеклянные балконы
    "modern": dict(wall=BRICK, cols=[(.17, .145, .13), (.50, .47, .43)], trim=0, tcol=(.10, .10, .105), gh=4.2, fh=3.2, bay=3.5, ww=2.5, wh=2.45, sill=.12, frame="modern", fcol=(.035, .035, .04), th=.24, roof="pent", surround=None, shift=True, glass=True),
    # панельный дом с лоджиями
    "slab": dict(wall=CONCR, cols=[(.50, .48, .44), (.46, .47, .48), (.54, .49, .41)], trim=0, tcol=(.40, .39, .37), gh=3.8, fh=2.9, bay=3.2, ww=2.0, wh=1.55, sill=.85, frame="modern", fcol=(.60, .60, .58), th=.22, roof="flat", surround=None, solid=True, joints=True),
    # ар-деко: сквозные вертикали, ступенчатый верх, подсветка снизу
    "deco": dict(wall=STONE, cols=[(.56, .52, .46), (.50, .45, .38)], trim=1.15, gh=5.0, fh=3.35, bay=2.6, ww=1.45, wh=1.95, sill=.70, frame="sash", fcol=(.06, .06, .06), th=.36, roof="flat", surround="spandrel", pier=True, uplight=True),
}


def facade(F, X, rng, st, col, trim, floors, front, lod, shops, lit=.46):
    """Один фасад: стена вокруг проёмов, наличники, пояса, окна с комнатами, балконы, первый этаж."""
    L, gh, fh, th, wall = F.L, st["gh"], st["fh"], st["th"], st["wall"]
    H = gh + floors * fh
    nb = max(1, int(round(L / st["bay"]))); bw = L / nb
    ww = min(st["ww"], bw - .55)
    i, j = [q.ravel() for q in np.meshgrid(np.arange(nb), np.arange(floors))]
    n = len(i); cx = (i + .5) * bw; zb = gh + j * fh
    sill, hh = np.full(n, st["sill"]), np.full(n, st["wh"])
    if st["roof"] == "mansard":                              # верхний этаж ниже остальных
        hh = np.where(j == floors - 1, hh - .35, hh)
    if st.get("shift"):
        cx = cx + np.where((i + j * 2) % 3 == 0, .38, np.where((i + j) % 3 == 0, -.34, 0.)) * min(1, (bw - ww) / 1.0)
    balc = np.zeros(n, bool)
    if front and not st.get("cont") and not st.get("escape") and not st.get("uplight"):
        ph = int(rng.integers(0, 5)); balc = ((i * 7 + ph) % 5 < 2) & (j > 0) | (st.get("solid", False) & (i % 3 == ph % 3))
        sill, hh = np.where(balc, .10, sill), np.where(balc, sill + hh - .10, hh)
    full = lambda v: np.full(n, float(v))
    # простенки одной высоты с домом; при сдвинутых окнах — отдельные куски на каждом этаже
    if st.get("shift"):
        for q in range(floors):
            m = np.nonzero(j == q)[0]; e = np.concatenate([[0], (cx[m][:, None] + np.array([-ww / 2, ww / 2])).ravel(), [L]]).reshape(-1, 2)
            F.box(e.mean(1), -th / 2, gh + (q + .5) * fh, e[:, 1] - e[:, 0], th, fh, wall, col)
    else:
        s = np.arange(nb + 1) * bw; pw = bw - ww; w_ = np.where((s < .01) | (s > L - .01), pw / 2, pw)
        F.box(np.clip(s, pw / 4, L - pw / 4), -th / 2, (gh + H) / 2, w_, th, H - gh, wall, col)
    F.box(cx, -th / 2, zb + sill / 2, ww, th, sill, wall, col)
    t0 = sill + hh; F.box(cx, -th / 2, zb + (t0 + fh) / 2, ww, th, fh - t0, wall, col)
    stone = STONE if wall != PLASTER else PLASTER
    nob = ~balc; F.box(cx[nob], .07, zb[nob] + sill[nob] - .05, ww + .24, .30, .10, stone, trim, skip=())
    sur = st.get("surround")
    if sur in ("cap", "frame"):
        for sg in (-1, 1):
            F.box(cx + sg * (ww / 2 + .10), .03, zb + sill + hh / 2, .20, .10, hh, stone, trim)
        F.box(cx, .035, zb + t0 + .11, ww + .40, .11, .22, stone, trim)
        if sur == "cap":
            F.box(cx, .13, zb + t0 + .29, ww + .62, .30, .12, stone, trim, skip=())
            k = j < 2; F.box(cx[k], .10, zb[k] + t0[k] + .10, .22, .20, .30, stone, trim * 1.05)
    elif sur == "lintel":
        F.box(cx, .02, zb + t0 + .16, ww + .36, .08, .32, stone, trim)
    elif sur == "spandrel":
        F.box(cx, -.22, zb + .32, ww * .8, .10, .50, METAL, (.10, .12, .11))
        for q in (-.3, -.1, .1, .3):
            F.box(cx + q * ww, -.17, zb + .32, .06, .06, .46, METAL, (.20, .17, .10))
    if st.get("pier"):
        k = np.arange(0, nb + 1, 1 if st.get("uplight") else 2) * bw
        F.box(np.clip(k, .22, L - .22), .09, (gh + H) / 2, .44, .18, H - gh, wall, col * 1.03)
    if st.get("quoin"):
        m = np.arange(int(H / .5))
        for s in (.26, L - .26):
            F.box(s, .025, .25 + m * .5, np.where(m % 2, .50, .36), .06, .44, STONE, col * 1.06)
    if st.get("joints"):
        F.box(np.arange(1, nb) * bw, .0, (gh + H) / 2, .035, .02, H - gh, METAL, (.10, .10, .10)); F.box(np.full(floors, L / 2), .0, gh + np.arange(floors) * fh, L, .02, .035, METAL, (.10, .10, .10))
    # межэтажные пояса и венчающий карниз
    if not st.get("shift"):
        lev = [gh, gh + fh * (floors - 1)] if sur != "lintel" else [gh]
        for z in lev:
            F.box(L / 2, .12, z - .10, L + .1, .28, .26, stone, trim, skip=()); F.box(L / 2, .20, z + .05, L + .2, .42, .07, stone, trim, skip=())
        ccol = trim if st["roof"] != "flat" or wall != BRICK else np.array((.075, .10, .085))
        cm = stone if ccol is trim else PAINT
        for o, z, t, d in ((.10, -.42, .34, .26), (.24, -.05, .16, .52), (.36, .10, .16, .76)):
            F.box(L / 2, o, H + z, L + 2 * o, d, t, cm, ccol, skip=())
        if lod == 0:
            s = np.arange(.35, L, .72); F.box(s, .30, H - .27, .20, .46, .28, cm, ccol * .96, skip=())
    state = [q.reshape(n, *q.shape[2:]) for q in apartments(rng, nb, floors, lit)]
    windows(F, rng, cx, zb + sill, hh, np.full(n, ww), bw, zb, fh, th, st["frame"], st["fcol"], state, lod)
    if st.get("shutters") and lod == 0:
        sc = np.array([(.06, .13, .09), (.16, .09, .05), (.09, .13, .19), (.32, .31, .28)])[rng.integers(0, 4)]
        k = np.nonzero(nob & (rng.random(n) < .88))[0]; sw = min(.52, (bw - ww) / 2 - .06)
        for sg in (-1, 1):
            s = cx[k] + sg * (ww / 2 + .22 + sw / 2); F.box(s, .06, zb[k] + sill[k] + hh[k] / 2, sw, .06, hh[k], PAINT, sc)
            for q in (.27, .73):
                F.box(s, .095, zb[k] + sill[k] + hh[k] * q, sw * .74, .02, hh[k] * .38, PAINT, sc * .62)
    if st.get("cont") and front:
        for q in (1, floors - 1):
            z = gh + q * fh + .10; s = np.arange(.6, L, 1.25)
            balcony(F, .25, L - .25, .85, z, STONE, trim, IRON, lod); F.box(s, .30, z - .38, .20, .56, .46, STONE, trim, skip=())
        k = np.nonzero((j != 1) & (j != floors - 1))[0]
        railing(F, cx[k] - ww / 2, cx[k] + ww / 2, .10, zb[k] + sill[k], IRON, lod, height=.75)
    if balc.any():
        k = np.nonzero(balc)[0]; half = bw * .47
        sol = np.array([(.52, .20, .10), (.20, .30, .34), (.56, .50, .36), (.55, .54, .50)])[rng.integers(0, 4)] if st.get("solid") else None
        balcony(F, cx[k] - half, cx[k] + half, 1.25, zb[k] + .06, CONCR, np.asarray(trim) * .9 + .03, IRON if sol is None else (.3, .3, .3), lod, st.get("glass", False), sol)
        k = k[rng.random(len(k)) < .55]                      # ящики с цветами и стулья
        F.box(cx[k] + rng.uniform(-.7, .7, len(k)), 1.02, zb[k] + .42, .75, .26, .34, LEAF, (.07, .12, .04)); F.box(cx[k] - .5, .62, zb[k] + .42, .42, .42, .06, PAINT, (.34, .22, .12))
    if not st.get("shift"):                                  # кондиционеры и водосточные трубы
        k = np.nonzero(nob & (rng.random(n) < (.13 if st.get("solid") or sur == "lintel" else .05)))[0]
        F.box(cx[k] + bw * .5, .24, zb[k] + .62, .82, .36, .60, PAINT, (.52, .52, .50), skip=()); F.box(cx[k] + bw * .5 - .1, .43, zb[k] + .62, .46, .02, .46, PAINT, (.10, .10, .10))
        for s in (.12, L - .12):
            F.box(s, .16, H / 2, .11, .11, H, METAL, (.16, .16, .16))
    # первый этаж
    if shops:
        ns = max(1, int(round(L / 5.4))); sw = L / ns; dr = int(rng.integers(0, ns)) if ns > 1 else -1
        for q in range(ns):
            if q == dr:
                entrance(F, X, rng, q * sw, q * sw + 3.0, gh, wall, col, trim); shopfront(F, X, rng, q * sw + 3.0, (q + 1) * sw, gh, wall, col, trim, lod) if sw > 5.2 else F.box(q * sw + 3 + (sw - 3) / 2, -.17, gh / 2, sw - 3, .34, gh, wall, col)
            else:
                shopfront(F, X, rng, q * sw, (q + 1) * sw, gh, wall, col, trim, lod)
    else:                                                    # боковая улица: глухой цоколь и окна первого этажа
        k = np.arange(nb) * bw + bw / 2; w1, h1 = min(ww, 1.3), 1.7
        F.box(np.clip(np.arange(nb + 1) * bw, .2, L - .2), -th / 2, gh / 2, np.where((np.arange(nb + 1) % nb) == 0, (bw - w1) / 2 + .2, bw - w1), th, gh, wall, col * .92)
        F.box(k, -th / 2, .65, w1, th, 1.3, wall, col * .92); F.box(k, -th / 2, (1.3 + h1 + gh) / 2, w1, th, gh - 1.3 - h1, wall, col * .92); F.box(L / 2, .03, .45, L, .10, .9, STONE, (.24, .23, .22))
        s1 = [q.reshape(nb, *q.shape[2:]) for q in apartments(rng, nb, 1, lit)]
        windows(F, rng, k, np.full(nb, 1.3), np.full(nb, h1), np.full(nb, w1), bw, np.full(nb, .55), gh - .6, th, st["frame"], st["fcol"], s1, max(lod, 1))
    if st.get("uplight") and front:                          # архитектурная подсветка снизу по пилястрам
        for s in np.arange(0, nb + 1, 2) * bw:
            X.spot.append((F.at(np.clip(s, .4, L - .4), .75, gh + .25), F.at(np.clip(s, .4, L - .4), .1, H), (1, .70, .38), 260.0, 42))


def flat_roof(G, rng, P, u, n, w, d, H, col, wall, tank):
    """Плоская кровля: парапет, лестничная будка, вентиляция, антенны, водонапорный бак."""
    F = Face(G, P, u, n, w); Q = lambda s, o, h: F.at(s, -np.asarray(o, float), h)
    F.slab(0, w, 0, -d, H + .05, ROOF, (.10, .10, .105))
    for s, o, a, b in ((w / 2, .15, w, .3), (w / 2, d - .15, w, .3), (.15, d / 2, .3, d), (w - .15, d / 2, .3, d)):
        F.box(s, -o, H + .55, a, b, 1.0, wall, col * .95, skip=()); F.box(s, -o, H + 1.08, a + .1, b + .1, .08, STONE, (.38, .36, .33), skip=())
    F.box(w * .72, -d * .6, H + 1.6, 3.6, 3.0, 3.2, wall, col * .85, skip=()); F.box(w * .72, -d * .6, H + 3.25, 3.9, 3.3, .12, METAL, (.2, .2, .2), skip=())
    m = 7; F.box(rng.uniform(.1, .9, m) * w, -rng.uniform(.25, .9, m) * d, H + .8, rng.uniform(.7, 2.2, m), rng.uniform(.7, 1.5, m), rng.uniform(1.0, 2.0, m), PAINT, (.34, .34, .33), skip=())
    c = Q(rng.uniform(.1, .9, 5) * w, rng.uniform(.3, .9, 5) * d, H); G.rods(c, c + UP * rng.uniform(1.2, 2.4, (5, 1)), .16, .16, METAL, (.35, .35, .35), k=8, cap=True)
    c = Q(np.array([w * .28, w * .30]), np.array([d * .5, d * .5]), H); G.rods(c, c + UP * np.array([[5.0], [3.4]]), .045, .03, METAL, IRON, k=5)
    a = Q(w * .28, d * .5, H + np.array([3.6, 4.1, 4.6])); G.rods(a - np.asarray(u) * .7, a + np.asarray(u) * .7, .022, .022, METAL, IRON, k=4)
    if tank:                                                 # деревянный бак на стальных ногах
        c = F.at(w * .26, -d * .62, H)
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            q = c + np.array((a * 1.25, b * 1.25, 0)); G.rods([q], [q + UP * 3.4], .09, .09, METAL, IRON)
        G.lathe(c, [(1.9, 3.4), (1.95, 3.45), (1.85, 7.2)], PAINT, (.20, .13, .085), k=22); G.lathe(c, [(2.05, 7.15), (.05, 8.5)], METAL, (.16, .16, .16), k=22)
        for z in (3.9, 4.7, 5.5, 6.3):
            G.lathe(c, [(1.95, z), (1.95, z + .07)], METAL, (.10, .09, .08), k=22)


def slope_roof(G, X, rng, P, u, n, w, d, H, st, col, trim, tile):
    """Мансарда из цинка либо двускатная черепичная крыша со слуховыми окнами и трубами."""
    F = Face(G, P, u, n, w)
    if tile:
        rise, back = d * .30, d / 2; rc = np.array((.30, .115, .065)) * rng.uniform(.8, 1.15); o = .55
        F.panel(-.1, w + .1, o, H - .05, H + rise, ROOF, rc, o2=-back); F.panel(-.1, w + .1, -d - o, H - .05, H + rise, ROOF, rc, o2=-back)
        m = np.arange(0, w + .2, .42)                        # желобки черепицы видны ребрами
        a, b = F.at(m, o, H), F.at(m, -back, H + rise + .05); G.rods(a, b, .07, .07, ROOF, rc * 1.12, k=4)
        F.box(w / 2, o + .06, H - .02, w + .2, .14, .12, METAL, (.20, .15, .12), skip=())
        for s in (0, w):
            G.quads([[F.at(s, 0, H), F.at(s, -d, H), F.at(s, -back, H + rise), F.at(s, -back, H + rise)]], st["wall"], col)
        dz, do, top = rise * .30, -back * .42, H + rise
    else:
        rise, back, rc = 3.3, 1.55, np.array((.25, .27, .30))
        F.panel(0, w, -.12, H + .15, H + rise, ROOF, rc, o2=-back); F.panel(0, w, -d + .12, H + .15, H + rise, ROOF, rc, o2=-d + back)
        F.slab(0, w, -back, -d + back, H + rise + .02, ROOF, rc * .7); F.box(w / 2, -back, H + rise, w, .22, .20, METAL, rc * .8, skip=())
        m = np.arange(.3, w, .62); G.rods(F.at(m, -.10, H + .15), F.at(m, -back, H + rise), .035, .035, ROOF, rc * 1.15, k=4)
        for s in (0, w):
            G.quads([[F.at(s, -.12, H), F.at(s, -d, H), F.at(s, -d + back, H + rise), F.at(s, -back, H + rise)]], st["wall"], col)
        dz, do, top = .55, -.35, H + rise
    nb = max(1, int(round(w / st["bay"]))); bw = w / nb
    k = (np.arange(nb) + .5) * bw; k = k if not tile else k[1::2]
    if len(k):                                               # слуховые окна
        q, dw, dh = np.full(len(k), 1.), 1.25, 1.75
        for sg in (-1, 1):
            F.box(k + sg * dw / 2, do - .8, H + dz + dh / 2, .18, 1.8, dh, st["wall"] if tile else STONE, col if tile else trim)
        F.box(k, do + .02, H + dz + dh + .08, dw + .5, .30, .18, STONE, trim, skip=()); F.box(k, do - .9, H + dz + dh + .22, dw + .3, 2.0, .12, ROOF, rc, skip=()); F.box(k, do + .05, H + dz + .02, dw + .3, .22, .12, STONE, trim, skip=())
        s = [v.reshape(len(k), *v.shape[2:]) for v in apartments(rng, len(k), 1, .5)]
        windows(F, rng, k, H + dz + .1 * q, (dh - .1) * q, (dw - .18) * q, dw + .1, (H + dz) * q, dh + .4, -do + .05, "casement", st["fcol"], s, 1)
    for s in (.55, w - .55) if w > 12 else (.55,):          # кирпичные трубы с колпаками
        F.box(s, -d * .45, top + .4, .75, 2.4, 2.6, BRICK, (.34, .16, .11), skip=()); F.box(s, -d * .45, top + 1.74, .9, 2.6, .14, STONE, (.36, .34, .31), skip=())
        c = F.at(s, -d * .45 + np.array([-.8, -.3, .3, .8]), top + 1.8); G.rods(c, c + UP * .55, .15, .11, ROOF, (.34, .14, .08), k=8)


def fire_escape(F, st, floors, s0, s1):
    """Нью-Йоркская пожарная лестница: решётчатые площадки, перила и косые марши."""
    gh, fh, G = st["gh"], st["fh"], F.G
    z = gh + np.arange(floors) * fh + st["sill"] - .25
    F.box((s0 + s1) / 2, .62, z, s1 - s0, 1.05, .07, METAL, IRON, skip=())
    railing(F, np.full(floors, s0), np.full(floors, s1), 1.12, z, IRON, 0, height=.95, step=.16)
    for s in (s0, s1):
        F.box(np.full(floors, s), .6, z + .95, .04, 1.05, .04, METAL, IRON, skip=()); F.box(np.full(floors, s), .6, z + .5, .03, 1.05, .03, METAL, IRON, skip=())
        G.rods(F.at(s, .1, z - .9), F.at(s, 1.05, z), .03, .03, METAL, IRON, k=4)
    for q in range(floors - 1):
        a, b = (s0 + .5, s1 - .7) if q % 2 else (s1 - .5, s0 + .7)
        for o in (.45, .95):
            G.rods([F.at(a, o, z[q])], [F.at(b, o, z[q + 1])], .035, .035, METAL, IRON, k=4); G.rods([F.at(a, o, z[q] + .8)], [F.at(b, o, z[q + 1] + .8)], .022, .022, METAL, IRON, k=4)
        t = (np.arange(13) + .5) / 13; F.box(a + (b - a) * t, .70, z[q] + (z[q + 1] - z[q]) * t, .24, .5, .03, METAL, IRON, skip=())
    G.rods([F.at(s0 + .4, .9, gh - 1.4)], [F.at(s0 + .4, .9, z[0])], .03, .03, METAL, IRON, k=4)


def house(G, X, rng, O, u, n, w, d, style, floors, left=False, right=False, back=False, lod=0, shops=True, side_shops=False, cidx=None):
    """Дом от левого нижнего угла фасада O; u — вдоль фасада, n — наружу. left/right — торец выходит на улицу и имеет окна."""
    st = STYLES[style]; O, u, n = np.asarray(O, float), np.asarray(u, float), np.asarray(n, float)
    col = np.array(st["cols"][int(rng.integers(0, len(st["cols"]))) if cidx is None else cidx % len(st["cols"])]) * rng.uniform(.92, 1.08)
    trim = np.minimum(col * st["trim"], .7) if st["trim"] else np.array(st["tcol"])
    gh, fh, th = st["gh"], st["fh"], st["th"]; H = gh + floors * fh
    F = Face(G, O, u, n, w)
    F.box(w / 2, -d / 2 - 2.1, H / 2 - 1.5, w - .1, d - 4.4, H + 2.8, st["wall"], col * .8, skip=())      # глухое тело за комнатами и подвал
    F.box(w / 2, -d / 2, -1.6, w - .02, d - .02, 3.4, STONE, (.20, .19, .18), skip=())
    facade(F, X, rng, st, col, trim, floors, True, lod, shops)
    for flag, P, uu, nn in ((right, O + u * w, -n, u), (left, O - n * d, n, -u)):
        if flag:
            facade(Face(G, P, uu, nn, d), X, rng, st, col, trim, floors, False, lod, side_shops)
        else:                                                # брандмауэр: виден лишь над соседней крышей
            Face(G, P, uu, nn, d).box(d / 2, -.1, H / 2, d - .06, .2, H, BRICK if st["wall"] != CONCR else CONCR, (.30, .20, .15) if st["wall"] != CONCR else col * .9)
    if style == "loft" and floors > 2:
        nb = max(1, int(round(w / st["bay"]))); bw = w / nb; k = max(0, nb // 2 - 1)
        fire_escape(F, st, floors, k * bw + .3, (k + min(2, nb)) * bw - .3)
    r = st["roof"]
    if r in ("mansard", "tile"):
        slope_roof(G, X, rng, O, u, n, w, d, H, st, col, trim, r == "tile")
    elif r == "pent":                                        # остеклённый пентхаус с отступом и террасой
        flat_roof(G, rng, O, u, n, w, d, H, col, st["wall"], False)
        s2 = dict(STYLES["modern"]); s2.update(gh=.15, ww=2.9, wh=2.5)
        f2 = Face(G, O - n * 2.6 + UP * H + u * 1.6, u, n, w - 3.2)
        facade(f2, X, rng, s2, col * .6, trim, 1, True, 1, False, lit=.8); f2.box(f2.L / 2, -2.2, fh + .35, f2.L + 1.6, 6.5, .22, METAL, (.12, .12, .12), skip=())
        railing(F, .2, w - .2, -.15, H + 1.0, (.3, .3, .3), 1, True, height=.5)
    else:
        flat_roof(G, rng, O, u, n, w, d, H, col, st["wall"], style == "loft")
    return H


def plain(G, rng, O, u, n, w, d, floors, left=True, right=True):
    """Дом дальнего ряда: плоские стены, окна с отражением неба, карниз, крыша с техникой."""
    pal = np.array([(.56, .50, .40), (.30, .14, .10), (.58, .42, .24), (.46, .45, .43), (.52, .34, .26), (.60, .57, .50), (.22, .20, .19), (.42, .24, .16)])
    col = pal[rng.integers(0, len(pal))] * rng.uniform(.85, 1.1); wall = [STONE, BRICK, PLASTER, CONCR][int(rng.integers(0, 4))] if col[0] > .4 else BRICK
    fh, gh = rng.uniform(2.95, 3.5), 4.2; H = gh + floors * fh; O, u, n = np.asarray(O, float), np.asarray(u, float), np.asarray(n, float)
    F = Face(G, O, u, n, w); F.box(w / 2, -d / 2, H / 2 - 2, w, d, H + 4, wall, col, skip=(5,))
    trim = np.minimum(col * 1.25, .68); bay, ww, wh = rng.uniform(2.5, 3.4), rng.uniform(1.15, 1.9), rng.uniform(1.55, 2.0)
    for f, P, uu, nn, L in ((True, O, u, n, w), (left, O - n * d, n, -u, d), (right, O + u * w, -n, u, d)):
        if not f: continue
        Q = Face(G, P, uu, nn, L); nb = max(1, int(L / bay)); bw = L / nb
        i, j = [q.ravel() for q in np.meshgrid(np.arange(nb), np.arange(floors))]; cx, zb = (i + .5) * bw, gh + j * fh + .85
        on, hue, gain, cur = [q.reshape(len(i), *q.shape[2:]) for q in apartments(rng, nb, floors, .42)]
        Q.box(cx, .0, zb + wh / 2, ww + .30, .10, wh + .34, PAINT, trim); Q.panel(cx - ww / 2, cx + ww / 2, .06, zb, zb + wh, GLASS, (.62, .70, .80), np.where(on[:, None], hue * gain[:, None] * 1.5, .0), rng.random((len(i), 3)))
        Q.box(cx, .09, zb + wh * .5, .07, .05, wh, PAINT, trim * .9); Q.box(cx, .12, zb - .1, ww + .3, .2, .1, PAINT, trim, skip=())
        for z, o, t in ((gh - .1, .12, .25), (H - .2, .22, .35), (H + .15, .38, .18)):
            Q.box(L / 2, o / 2, z, L + 2 * o, o, t, PAINT, trim, skip=())
        s = (np.arange(nb) + .5) * bw; k = rng.random(nb) < .6
        Q.panel(s - bw * .4, s + bw * .4, .05, .5, gh - .9, GLASS, (.5, .55, .6), np.where(k[:, None], HUES[rng.integers(1, 5, nb)] * 1.7, .01), rng.random((nb, 3)) * [0, 1, 1])
        if rng.random() < .5:
            b = np.nonzero((i % 3 == 1) & (j > 0))[0]; Q.box(cx[b], .5, zb[b] - .85, bw * .86, 1.0, .14, PAINT, trim * .9, skip=()); Q.box(cx[b], .98, zb[b] - .30, bw * .86, .05, .95, PAINT, col * .8, skip=())
    flat_roof(G, rng, O, u, n, w, d, H, col, wall, rng.random() < .12)
