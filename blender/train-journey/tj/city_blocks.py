"""Кварталы ближнего берега: парадный ряд в полной детализации, глубже — проще, на холме — массовая застройка."""
from city_plan import *
from city_house import *

# парадный ряд подобран вручную: ритм высот, материалов и просветов
ROW0 = ([("town", 15, 4, 0), ("paris", 22, 4, 0), ("modern", 19, 4, 0)],
        [("loft", 22, 3, 0), ("town", 13, 3, 1), ("paris", 19, 4, 1)],
        [("slab", 17, 5, 1), ("town", 12, 3, 4), ("deco", 21, 5, 0)])


def build_blocks(C):
    """Возвращает геометрию домов и запросы на свет, вывески и людей."""
    NB, X = Geo(), Extras(); base = 7000
    XV, YV = np.array((1., 0, 0)), np.array((0, 1., 0))
    for c, (xa, xb) in enumerate(COLS):
        x = float(xa)
        for i, (st, w, fl, ci) in enumerate(ROW0[c]):
            sd = base + c * 10 + i
            if visible(x + w / 2, FRONT, w / 2 + 8):
                house(NB, X, np.random.default_rng(sd), (x, FRONT, SZ), XV, -YV, w, 13.0, st, fl, left=i == 0, right=i == len(ROW0[c]) - 1, cidx=ci, side_shops=c == 2)
            x += w
        for r in range(9):
            y0 = FRONT + r * PITCH; yb = y0 + DEPTH
            z = lambda px, py: float(gz(px, py)) + .1
            if r > 0:                                        # ряды в глубине
                x, i = float(xa), 0; rg = np.random.default_rng(base + 1000 + c * 100 + r)
                while x < xb - 6:
                    w = min(float(rg.uniform(14, 24)), xb - x); w = xb - x if xb - x - w < 9 else w
                    fl, sd, st = int(rg.integers(4, 8)) + (1 if r < 3 else 0) + (int(rg.integers(3, 9)) if rg.random() < .22 else 0), int(rg.integers(1 << 30)), str(rg.choice(["paris", "loft", "town", "slab", "deco"]))
                    if visible(x + w / 2, y0, w / 2 + 8) and y0 < 575:
                        if r == 1 and fl < 8: house(NB, X, np.random.default_rng(sd), (x, y0, z(x + w / 2, y0)), XV, -YV, w, 13.0, st, fl, left=i == 0, right=x + w >= xb - .1, lod=1, shops=False)
                        else: plain(NB, np.random.default_rng(sd), (x, y0, z(x + w / 2, y0)), XV, -YV, w, 14.0, fl, True, True)
                    x += w; i += 1
            # дома по боковым улицам и вдоль западной набережной
            for side, (px, n_) in enumerate(((xa, -XV), (xb, XV))):
                y, rg = y0 + (13.0 if r < 2 else 14.0) + .05, np.random.default_rng(base + 5000 + c * 100 + r * 2 + side); q = 0
                while y < yb - 5:
                    w = min(float(rg.uniform(13, 18)), yb - y); w = yb - y if yb - y - w < 9 else w
                    fl, sd = int(rg.integers(3, 7)), int(rg.integers(1 << 30)); bay = c == 2 and side == 1
                    st = str(rg.choice(["paris", "town", "loft", "paris"] if bay else ["town", "loft", "slab"]))
                    if visible(px, y + w / 2, w / 2 + 8) and y < 575:
                        u_ = np.array((-n_[1], n_[0], 0)); o_ = (px, y if side else y + w, z(px, y + w / 2))
                        if r == 0 or (bay and r < 4): house(NB, X, np.random.default_rng(sd), o_, u_, n_, w, 12.0, st, min(fl, 5), left=False, right=y + w >= yb - .1 if side else False, lod=1, shops=bay or r == 0)
                        else: plain(NB, np.random.default_rng(sd), o_, u_, n_, w, 13.0, fl, True, True)
                    y += w; q += 1
    return NB, X
