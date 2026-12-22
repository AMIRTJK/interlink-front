"""Первые этажи: витрины с товарами, маркизы, вывески, подъезды. Настоящий свет витрин отдаётся списком ламп."""
from city_geo import *
from city_mats import *


class Extras:
    """Всё, что дома просят поставить рядом: лампы, буквы вывесок, фигуры людей."""

    def __init__(self):
        self.area, self.spot, self.text, self.people, self.point = [], [], [], [], []


NAMES = ["CAFÉ", "BOOKS", "BAKERY", "MARKET", "PHARMACY", "GALLERY", "BISTRO", "FLOWERS", "WINE BAR", "OPTICS", "TAILOR", "RECORDS"]
SHOP_HUE = {"cafe": (1, .60, .28), "books": (1, .72, .44), "market": (.92, .97, 1.0), "fashion": (1, .90, .76), "bar": (1, .44, .20), "bank": (.80, .90, 1.0)}
FASCIA = [(.05, .10, .08), (.16, .04, .035), (.03, .045, .08), (.05, .05, .05), (.24, .19, .12), (.30, .29, .27), (.10, .07, .05)]


def goods(rng, n):
    """Цвета товаров: в основном приглушённые упаковки, изредка яркое пятно."""
    g = rng.uniform(.10, .62, (n, 1)); c = rng.uniform(.05, .75, (n, 3)); k = np.where(rng.random((n, 1)) < .25, .75, .28)
    return g * (1 - k) + c * k


def interior(F, rng, a0, a1, gh, kind, E, th, lod):
    """Торговый зал глубиной 5 м: полки, прилавок, подвесные лампы, столики."""
    dp, w, c = 5.2, a1 - a0, (a0 + a1) / 2
    lamp = F.at(c, -2.0, gh - .95)
    wallc = {"cafe": (.46, .30, .20), "books": (.40, .30, .20), "market": (.74, .76, .76), "fashion": (.74, .71, .66), "bar": (.30, .12, .09), "bank": (.60, .64, .68)}[kind]
    F.panel(a0 - .3, a1 + .3, -dp, .3, gh - .4, ROOM, wallc, E, lamp)
    for s in (a0 - .3, a1 + .3):
        F.side(s, -th, -dp, .3, gh - .4, ROOM, wallc, E, lamp)
    F.slab(a0 - .3, a1 + .3, -th, -dp, gh - .5, ROOM, (.72, .71, .69), E, lamp); F.slab(a0 - .3, a1 + .3, -th, -dp, .3, ROOM, (.34, .26, .19), E, lamp)
    m = max(2, int(w / 1.3)); sx = a0 + (np.arange(m) + .5) * w / m
    for o in (-1.4, -3.2):                                   # потолочные светильники рядами
        if kind in ("market", "bank"):
            F.box(sx, o, gh - .56, w / m * .7, .16, .05, SIGN, em=np.minimum(np.array(E) * 4.5, 7), skip=())
        else:
            F.box(sx, o, gh - 1.30, .26, .26, .20, SIGN, em=np.minimum(np.array(E) * 6, 8), skip=()); F.box(sx, o, gh - .85, .02, .02, .75, ROOM, (.05, .05, .05), E, lamp)
    if kind in ("market", "books", "bar"):
        rows, per = (5, max(4, int(w / .42)))
        for o, hmax in ((-dp + .3, 2.5), (-2.9, 1.55)):
            F.box(c, o, .3 + hmax / 2, w * .92, .34, hmax, ROOM, (.20, .15, .11), E, lamp)
            for r in range(int(hmax / .46)):
                s = a0 + w * .06 + (np.arange(per) + .5) * w * .88 / per
                cc = goods(rng, per) if kind != "bar" else rng.uniform(.05, .5, (per, 3)) * [1, .6, .3]
                F.box(s, o + .19, .52 + r * .46, w * .88 / per * rng.uniform(.6, .95, per), .08, rng.uniform(.2, .36, per), ROOM, cc, E, lamp)
    if kind in ("cafe", "bar"):
        F.box(c, -3.6, .85, w * .7, .7, 1.1, ROOM, (.18, .09, .05), E, lamp)
        for s in a0 + (np.arange(max(1, int(w / 1.7))) + .5) * 1.7:
            F.box(s, -1.0, 1.02, .75, .75, .05, ROOM, (.40, .25, .14), E, lamp); F.box(s, -1.0, .65, .08, .08, .7, ROOM, (.05, .05, .05), E, lamp)
            for sg in (-1, 1):
                F.box(s + sg * .62, -1.0, .75, .40, .42, .05, ROOM, (.10, .06, .04), E, lamp); F.box(s + sg * .82, -1.0, 1.05, .05, .40, .55, ROOM, (.10, .06, .04), E, lamp)
    if kind == "fashion":
        F.box(c, -.85, .42, w * .9, 1.1, .24, ROOM, (.66, .64, .60), E, lamp)
        F.box(a0 + w * rng.uniform(.1, .9, 6), -dp + .5, 1.4, .5, .3, 1.1, ROOM, rng.uniform(.05, .6, (6, 3)), E, lamp)
    if kind == "bank":
        F.box(c, -2.6, .85, w * .5, .7, 1.1, ROOM, (.5, .5, .52), E, lamp)
        F.box(c, -dp + .1, 2.1, w * .4, .06, .9, SIGN, em=(.10, .34, .75))


def shopfront(F, X, rng, s0, s1, gh, wallm, wallc, trim, lod=0, closed=.16, ground=True):
    """Одна витрина между двумя пилонами."""
    th, c = .34, (s0 + s1) / 2
    a0, a1 = s0 + .38, s1 - .38
    fas = np.array(FASCIA[int(rng.integers(0, len(FASCIA)))])
    kind = str(rng.choice(list(SHOP_HUE), p=[.24, .14, .18, .20, .14, .10]))
    shut = rng.random() < closed
    lit = .05 if shut else rng.uniform(.75, 1.25)
    E = np.array(SHOP_HUE[kind]) * lit
    top = gh - 1.05
    # пилоны с каннелюрами и цоколем, фризовая доска под вывеску
    for s in (s0 + .19, s1 - .19):
        F.box(s, -th / 2 + .06, gh / 2, .38, th + .12, gh, wallm, wallc); F.box(s, .08, .32, .46, .14, .64, STONE, (.20, .19, .18)); F.box(s, .06, gh - .22, .46, .16, .22, wallm, trim)
    F.box(c, -.06, gh - .55, a1 - a0, .26, .72, PAINT, fas); F.box(c, .10, gh - .16, s1 - s0, .22, .12, PAINT, fas * 1.3 + .02); F.box(c, .07, gh - .93, a1 - a0, .10, .06, PAINT, fas * 1.3 + .02)
    F.box(c, -.10, .24, a1 - a0, .22, .48, PAINT, fas * .8)
    if shut:                                                 # закрытая ставня
        m = 26
        F.box(np.full(m, c), -.14 + .015 * (np.arange(m) % 2), .5 + (np.arange(m) + .5) * (top - .5) / m, a1 - a0, .05, (top - .5) / m * .9, METAL, (.26, .27, .28))
    else:
        fr = (.04, .04, .045) if rng.random() < .6 else tuple(fas * 1.2 + .03)
        nd = max(2, int(round((a1 - a0) / 1.5))); dw = (a1 - a0) / nd; door = int(rng.integers(0, nd))
        F.panel(a0, a1, -.14, .48, top, PANE, lamp=(rng.random(), rng.random(), .5))
        F.box(a0 + np.arange(nd + 1) * dw, -.12, (top + .4) / 2, .07, .10, top - .4, PAINT, fr); F.box(c, -.12, top - .75, a1 - a0, .08, .06, PAINT, fr); F.box(c, -.12, .50, a1 - a0, .12, .07, PAINT, fr)
        F.box(a0 + (door + .5) * dw, -.08, (top - .7) / 2, dw * .82, .06, top - .75, PAINT, np.array(fr) * 1.1); F.panel(a0 + (door + .22) * dw, a0 + (door + .78) * dw, -.04, .9, top - .95, PANE, lamp=(.4, .6, .5))
        F.box(a0 + (door + .72) * dw, .0, 1.25, .03, .06, .45, METAL, (.6, .5, .3))
        interior(F, rng, a0, a1, gh, kind, E, .16, lod)
        L = float(E.max()) * (a1 - a0) * (top - .5)
        X.area.append((F.at(c, .30, top * .62), F.n, a1 - a0, top * .7, tuple(np.array(SHOP_HUE[kind]) ** 1.1), 20.0 * L))
        if kind == "fashion":
            for s in np.linspace(a0 + .7, a1 - .7, max(1, int((a1 - a0) / 1.5))):
                X.people.append((*F.at(s, -.8, .54), math.atan2(F.n[1], F.n[0]) + rng.normal(0, .4), "doll"))
        elif rng.random() < .8:
            X.people.append((*F.at(rng.uniform(a0 + .5, a1 - .5), -rng.uniform(1.6, 2.6), .30), rng.uniform(0, 6.28), "in"))
    # вывеска: объёмные буквы на фризе либо световой короб
    glow_c = np.array([(1, .74, .42), (1, .90, .74), (1, .25, .14), (.35, .75, 1.0), (.45, 1.0, .62)])[rng.choice(5, p=[.42, .26, .12, .12, .08])]
    X.text.append((NAMES[int(rng.integers(0, len(NAMES)))], F.at(c, .09, gh - .72), F.u, F.n, .40, tuple(glow_c * (2.6 if not shut else .25))))
    if lod == 0 and not shut:
        for s in np.linspace(a0 + .5, a1 - .5, max(2, int((a1 - a0) / 1.6))):         # подсветка вывески
            F.box(s, .34, gh + .02, .10, .34, .05, METAL, (.04, .04, .04)); F.box(s, .50, gh - .02, .14, .10, .05, SIGN, em=(5, 3.6, 2.0))
    if rng.random() < .55:                                   # маркиза в полоску
        c1 = np.array([(.40, .05, .045), (.05, .16, .11), (.05, .09, .20), (.45, .38, .26), (.08, .08, .08)])[rng.integers(0, 5)]; c2 = np.array((.62, .59, .52)) if rng.random() < .6 else c1
        m = max(4, int((a1 - a0) / .38)); q = a0 + (a1 - a0) * np.arange(m + 1) / m; cc = np.where((np.arange(m) % 2 == 0)[:, None], c1, c2)
        h1, h0, o1 = gh - .95, gh - 1.75, 1.45
        F.panel(q[:-1], q[1:], o1, h0, h1, CLOTH, cc, E * .16, F.at(c, .3, 1.8), o2=.05); F.panel(q[:-1], q[1:], o1, h0 - .24, h0, CLOTH, cc, E * .10, F.at(c, .3, 1.8))
        for s in (a0, a1):
            F.box(s, o1 / 2, h0, .03, o1, .03, METAL, (.1, .1, .1))
    if rng.random() < .35 and not shut:                      # кронштейн-вывеска поперёк тротуара
        F.box(s1 - .19, .62, gh - .1, .09, .72, .72, PAINT, fas, skip=())
        for sg in (-1, 1):
            F.side(s1 - .19 + sg * .055, .30, .94, gh - .40, gh + .20, SIGN, em=tuple(glow_c * 1.3))


def entrance(F, X, rng, s0, s1, gh, wallm, wallc, trim):
    """Парадная: пилястры, тёмная дверь, фрамуга со светом и фонарь."""
    c, w = (s0 + s1) / 2, 1.7
    for a, b in ((s0, c - w / 2), (c + w / 2, s1)):
        F.box((a + b) / 2, -.17, gh / 2, b - a, .34, gh, wallm, wallc)
    F.box(c, -.17, gh - .45, w, .34, .9, wallm, wallc)
    for sg in (-1, 1):
        F.box(c + sg * (w / 2 + .16), .06, (gh - .9) / 2, .30, .16, gh - .9, STONE, trim)
    F.box(c, .12, gh - .82, w + .8, .32, .20, STONE, trim); F.box(c, .06, gh - .55, w * .6, .16, .36, STONE, trim)
    dc = np.array([(.05, .09, .07), (.12, .05, .03), (.03, .04, .07)])[rng.integers(0, 3)]
    F.box(c, -.26, 1.25, w, .08, 2.3, PAINT, dc)
    for sg in (-.25, .25):
        for h, t in ((.62, .7), (1.55, .9)):
            F.box(c + sg * w, -.20, h, w * .36, .05, t, PAINT, dc * 1.5)
    F.panel(c - w / 2, c + w / 2, -.24, 2.45, gh - .9, ROOM, (.8, .7, .5), np.array((1, .56, .24)) * .55, F.at(c, -.9, 2.8)); F.box(c, -.2, 2.45, w, .10, .08, PAINT, dc)
    F.box(c, .35, .09, w + .9, .9, .18, STONE, (.30, .29, .27)); F.box(c, .18, .24, w + .4, .5, .14, STONE, (.30, .29, .27))
    for sg in (-1, 1):
        F.box(c + sg * (w / 2 + .16), .24, 2.55, .16, .16, .30, SIGN, em=(4.2, 2.7, 1.2), skip=())
    X.point.append((F.at(c, .6, 2.6), (1, .66, .34), 45.0))
