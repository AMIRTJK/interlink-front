"""Вантовый мост: бетонные пилоны в заливающем свете, веер вант, полотно с фонарями, пандус от набережной."""
from city_plan import *
from city_props import LAMP

PYL = (170.0, 420.0)


def bridge(C, I, L):
    x = BRX
    if not visible(x, 330., 330): return
    G = Geo(); con = np.array((.56, .55, .53)); y = np.concatenate([np.arange(54, 140, 6.0), np.arange(140, 576, 10.0)]); z = deck_z(y); a, b = slice(None, -1), slice(1, None)
    def strip(x0, x1, dz0, dz1, mat, col, em=(0, 0, 0)):
        P = lambda q, zz, s: np.stack([np.full(len(q), s), q, zz], -1)
        G.quads(np.stack([P(y[a], z[a] + dz0, x + x0), P(y[b], z[b] + dz0, x + x0), P(y[b], z[b] + dz1, x + x1), P(y[a], z[a] + dz1, x + x1)], 1), mat, col, em)
    strip(-6.8, 6.8, 0, 0, STONE, (.05, .05, .052))
    for s in (-1, 1):
        strip(s * 7.4, s * 7.4, -1.5, .35, CONCR, con * .9); strip(s * 6.8, s * 7.4, .35, .35, CONCR, con); strip(s * 6.8, s * 6.8, 0, .35, CONCR, con * .8); strip(s * 7.4, s * 3.0, -1.5, -2.3, CONCR, con * .6)
        strip(s * 7.42, s * 7.42, .95, 1.03, METAL, (.3, .3, .31)); strip(s * 7.42, s * 7.42, .60, .64, METAL, (.3, .3, .31)); strip(s * 7.44, s * 7.44, -1.42, -1.30, SIGN, (0, 0, 0), (2.0, 1.25, .60))
        q = np.arange(56, 574, 3.0); G.boxes(np.stack([np.full(len(q), x + s * 7.42), q, deck_z(q) + .66], -1), (.08, .08, .72), METAL, (.3, .3, .31))
        for yy in np.arange(66, 566, 26.0):
            I.append((x + s * 6.9, yy, float(deck_z(yy)) + .2, math.pi / 2 * s * -1, .95, LAMP))
            if s > 0 and yy < 330: L.append((x, yy, float(deck_z(yy)) + 7.0, "deck"))
    strip(-3.0, 3.0, -2.3, -2.3, CONCR, con * .6)
    q = y[y <= 84]; zq = deck_z(q)                            # устой: стенки поднимаются вместе с пандусом
    for s in (-1, 1):
        P = lambda k, zz: np.stack([np.full(len(k), x + s * 7.35), k, zz], -1)
        G.quads(np.stack([P(q[:-1], 0 * q[:-1] - 9.5), P(q[1:], 0 * q[1:] - 9.5), P(q[1:], zq[1:] - .2), P(q[:-1], zq[:-1] - .2)], 1), STONE, (.30, .28, .26))
    G.quads([[(x - 7.35, q[-1], -9.5), (x + 7.35, q[-1], -9.5), (x + 7.35, q[-1], zq[-1] - .2), (x - 7.35, q[-1], zq[-1] - .2)]], STONE, (.30, .28, .26))
    for yy in (92.0, 112, 132, 215, 260, 305, 350, 465, 505, 545):
        h = float(deck_z(yy)) - 2.2 + 11
        for s in (-3.4, 3.4): G.boxes([(x + s, yy, -11 + h / 2)], (1.7, 2.2, h), CONCR, con * .85)
        G.boxes([(x, yy, float(deck_z(yy)) - 2.7)], (11, 2.6, 1.1), CONCR, con * .85); G.boxes([(x, yy, -6.6)], (11, 4.4, 1.8), CONCR, con * .6)
    for yp in PYL:
        zd = float(deck_z(yp)); T = zd + 56
        def leg(h):                                          # ноги сходятся к вершине, выше — сдвоенный ствол
            return np.interp(h, [-10, zd, zd + 34, T], [10.8, 9.2, 1.9, 1.5])
        hs = np.linspace(-9, T, 22)
        for s in (-1, 1):
            for i in range(21):
                h0, h1 = hs[i], hs[i + 1]; o0, o1 = leg(h0), leg(h1); w0, w1 = np.interp([h0, h1], [-9, T], [1.75, 1.0]); d0, d1 = np.interp([h0, h1], [-9, T], [2.6, 1.6])
                lz = zd + 1; amp = 5 * (1 if h0 > zd - 2 else .12)
                c0, c1 = [np.array([(x + s * o + p * w, yp + q * d, h) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]) for o, w, d, h in ((o0, w0, d0, h0), (o1, w1, d1, h1))]
                for k, nn in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
                    G.quads([[c0[k], c0[(k + 1) % 4], c1[(k + 1) % 4], c1[k]]], ROOM, con, np.array((1, .86, .68)) * amp, (x + s * leg(lz) + nn[0] * 5.5, yp + nn[1] * 6.5, lz))
        for h in (zd - 1.4, zd + 33): G.boxes([(x, yp, h)], (2 * leg(h) + 1, 2.4, 2.4), CONCR, con)
        G.boxes([(x, yp, -7.2)], (30, 10, 3.0), CONCR, con * .55); G.boxes([(x, yp, T + .7)], (1.2, 1.2, 1.2), SIGN, em=(8, .4, .2)); G.boxes([(x + s, yp - 5.1, -5.2) for s in (-14, 14)], (.5, .5, .5), SIGN, em=(8, .4, .2))
        k = np.arange(2, 17); q = np.concatenate([-k, k]); yy = yp + q * 7.4; ok = (yy > 62) & (yy < 562); q, yy = q[ok], yy[ok]
        for s in (-1, 1):
            G.rods(np.stack([np.full(len(q), x + s * .9), np.full(len(q), yp), T - 2 - (16 - np.abs(q)) * 1.45], -1), np.stack([np.full(len(q), x + s * 7.1), yy, deck_z(yy) + .4], -1), .13, .13, METAL, (.62, .62, .64), k=5)
    return G.build("bridge", materials_cached(), C)
