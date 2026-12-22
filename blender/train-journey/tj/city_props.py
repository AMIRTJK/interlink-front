"""Уличная мебель: фонари, скамейки, остановка, киоск, кафе, велосипеды, светофоры. Все модели — для расстановки экземплярами."""
from city_tree import *

IRON, STEEL = (.03, .035, .035), (.20, .21, .22)
(LAMP, LANTERN, BENCH, BIN, SHELTER, KIOSK, TABLES, BIKE, LIGHTS, PLANTER, SIGNPOST, BOLLARD) = range(12)


def _obj(name, G):
    return bpy.data.objects.new(name, G.mesh(name, materials_cached(), lamps=False))


def lamp():
    """Дорожный фонарь 7.6 м: конический ствол, вылет над проезжей частью (в сторону -Y), светодиодная головка."""
    G = Geo(); G.lathe((0, 0, 0), [(.24, 0), (.24, .10), (.17, .14), (.16, 1.15), (.12, 1.25), (.065, 7.2)], METAL, STEEL, k=12)
    t = np.linspace(0, 1, 9); P = np.stack([0 * t, -2.1 * t ** .9, 7.1 + .55 * np.sin(t * math.pi / 2)], 1); G.rods(P[:-1], P[1:], .055, .045, METAL, STEEL, k=8)
    G.boxes([(0, -2.35, 7.66)], (.34, .95, .11), METAL, STEEL); G.boxes([(0, -2.38, 7.59)], (.27, .72, .035), SIGN, em=(30, 19.5, 9.5))
    return _obj("lamp", G)


def lantern():
    """Чугунный фонарь набережной с матовым плафоном."""
    G = Geo(); G.lathe((0, 0, 0), [(.26, 0), (.26, .16), (.18, .22), (.15, .75), (.19, .82), (.09, .95), (.07, 2.9), (.10, 2.95), (.06, 3.05), (.05, 3.35), (.13, 3.42)], METAL, IRON, k=14)
    G.lathe((0, 0, 0), [(.12, 3.44), (.23, 3.62), (.25, 3.80), (.20, 3.98), (.10, 4.06)], SIGN, em=(9.5, 6.2, 3.1), k=16); G.lathe((0, 0, 0), [(.27, 4.0), (.16, 4.10), (.05, 4.22), (.02, 4.40)], METAL, IRON, k=14)
    G.rods([(-.36, 0, 2.95)], [(.36, 0, 2.95)], .02, .02, METAL, IRON)
    return _obj("lantern", G)


def bench():
    G = Geo(); w = (.24, .13, .07)
    for i in range(4):
        G.boxes([(0, -.18 + i * .12, .45)], (1.9, .10, .035), PAINT, w)
    for i in range(3):
        G.boxes([(0, .26 + i * .025, .60 + i * .13)], (1.9, .03, .10), PAINT, w)
    for x in (-.8, .8):
        G.rods([(x, -.2, 0), (x, .22, 0), (x, .22, .42), (x, -.22, .42)], [(x, -.2, .42), (x, .22, .42), (x, .33, .92), (x, .24, .42)], .025, .022, METAL, IRON)
    return _obj("bench", G)


def bin_():
    G = Geo(); G.lathe((0, 0, 0), [(.20, .06), (.24, .10), (.26, .80), (.28, .84), (.22, .90), (.10, .93)], METAL, (.05, .08, .06), k=16)
    return _obj("bin", G)


def shelter():
    """Остановка: стеклянные стенки, скамья, световая реклама и подсвеченная крыша."""
    G = Geo(); W, D = 4.6, 1.5
    G.boxes([(0, 0, 2.52)], (W + .3, D + .3, .10), METAL, (.10, .10, .11)); G.boxes([(0, 0, 2.45)], (W - .4, .16, .03), SIGN, em=(6.5, 6.2, 5.6))
    for x in (-W / 2, 0, W / 2):
        G.boxes([(x, D / 2, 1.25)], (.07, .07, 2.5), METAL, (.10, .10, .11))
    G.quads([[(-W / 2, D / 2, .15), (W / 2, D / 2, .15), (W / 2, D / 2, 2.3), (-W / 2, D / 2, 2.3)]], PANE); G.boxes([(-.4, D / 2 - .3, .48)], (2.6, .38, .06), PAINT, (.22, .13, .07))
    x = W / 2 + .08; G.boxes([(x, 0, 1.25)], (.18, 1.35, 2.3), METAL, (.08, .08, .09))
    for sg in (-1, 1):                                       # плакат: небо, силуэт бутылки, текстовая плашка
        o = x + sg * .10; q = lambda y0, y1, z0, z1: [[(o, y0, z0), (o, y1, z0), (o, y1, z1), (o, y0, z1)]]
        G.quads(q(-.58, .58, .28, 2.28), SIGN, em=(.55, .95, 1.25)); o += sg * .004; G.quads(q(-.16, .16, .55, 1.55), SIGN, em=(1.5, .55, .20)); G.quads(q(-.45, .45, 1.78, 2.05), SIGN, em=(1.7, 1.7, 1.6))
    return _obj("shelter", G)


def kiosk():
    """Газетный киоск с навесом, прилавком и светом внутри."""
    G = Geo(); c = (.035, .085, .065)
    for a, b, s in (((0, .85, 1.35), 0, (2.8, .10, 2.7)), ((-1.35, 0, 1.35), 0, (.10, 1.7, 2.7)), ((1.35, 0, 1.35), 0, (.10, 1.7, 2.7)), ((0, -.80, .50), 0, (2.8, .12, 1.0))):
        G.boxes([a], s, PAINT, c)
    G.boxes([(0, -.25, 2.78)], (3.4, 2.7, .10), PAINT, c); G.lathe((0, 0, 0), [(1.5, 2.82), (.9, 3.15), (.12, 3.35), (.05, 3.7)], METAL, c, k=8); G.boxes([(0, -.98, 1.02)], (2.7, .55, .06), PAINT, (.25, .16, .09))
    G.quads([[(-1.3, .78, 1.0), (1.3, .78, 1.0), (1.3, .78, 2.7), (-1.3, .78, 2.7)]], SIGN, em=(.85, .55, .28)); G.boxes([(0, 0, 2.66)], (2.0, .14, .05), SIGN, em=(7, 5.2, 3.2)); G.boxes([(0, -1.62, 2.66)], (2.4, .05, .26), SIGN, em=(1.7, 1.25, .6))
    rng = np.random.default_rng(4); x, z = np.meshgrid(np.linspace(-1.1, 1.1, 9), np.linspace(1.2, 2.3, 4)); n = x.size
    G.boxes(np.stack([x.ravel(), np.full(n, .70), z.ravel()], -1), (.20, .03, .24), SIGN, em=rng.uniform(.05, .8, (n, 3)) * rng.uniform(.4, 1, (n, 1))); G.boxes(np.stack([np.linspace(-1.1, 1.1, 8), np.full(8, -1.0), np.full(8, 1.10)], -1), (.22, .34, .10), PAINT, rng.uniform(.1, .7, (8, 3)))
    return _obj("kiosk", G)


def tables():
    """Столик уличного кафе: два стула, зонт, свеча."""
    G = Geo(); G.lathe((0, 0, 0), [(.22, 0), (.22, .03), (.03, .05), (.03, .72), (.36, .73), (.36, .76), (0, .77)], METAL, STEEL, k=14); G.lathe((0, 0, 0), [(.045, .77), (.05, .88)], SIGN, em=(6, 3.0, .9), k=8)
    for sg in (-1, 1):
        G.boxes([(sg * .68, 0, .45)], (.42, .42, .04), PAINT, (.22, .12, .06)); G.boxes([(sg * .88, 0, .72)], (.04, .42, .36), PAINT, (.22, .12, .06))
        for a, b in ((-.18, -.18), (.18, -.18), (.18, .18), (-.18, .18)):
            G.rods([(sg * .68 + a, b, 0)], [(sg * .68 + a, b, .45)], .015, .015, METAL, IRON, k=4)
    G.rods([(0, .5, 0)], [(0, .5, 2.55)], .03, .03, PAINT, (.3, .2, .12)); G.lathe((0, .5, 0), [(1.45, 2.12), (1.42, 2.18), (.05, 2.72)], CLOTH, (.60, .50, .34), k=8)
    return _obj("tables", G)


def bike():
    G = Geo(); c = (.05, .10, .16)
    for x in (-.52, .52):
        a = np.linspace(0, 2 * math.pi, 19); P = np.stack([x + .34 * np.cos(a), 0 * a, .35 + .34 * np.sin(a)], 1); G.rods(P[:-1], P[1:], .018, .018, BARK, (.02, .02, .02), k=4)
    q = [((-.52, 0, .35), (-.08, 0, .32)), ((-.08, 0, .32), (.36, 0, .74)), ((-.18, 0, .78), (.36, 0, .80)), ((-.08, 0, .32), (-.20, 0, .90)), ((-.52, 0, .35), (-.18, 0, .78)), ((.52, 0, .35), (.36, 0, .95)), ((.36, -.26, .98), (.36, .26, .98))]
    G.rods([a for a, b in q], [b for a, b in q], .018, .018, PAINT, c, k=5); G.boxes([(-.21, 0, .93)], (.24, .13, .05), PAINT, (.03, .02, .02))
    return _obj("bike", G)


def lights():
    """Светофор на консоли."""
    G = Geo(); G.rods([(0, 0, 0)], [(0, 0, 5.6)], .09, .06, METAL, STEEL, k=8); G.rods([(0, 0, 5.4)], [(0, -4.2, 5.7)], .05, .04, METAL, STEEL)
    for y, z in ((-.05, 3.0), (-4.0, 5.25)):
        G.boxes([(.16, y, z)], (.22, .30, .92), METAL, (.02, .02, .02)); G.boxes([(-.16, y, z)], (.22, .30, .92), METAL, (.02, .02, .02))
        for sg in (-1, 1):
            G.boxes([(sg * .275, y, z - .28)], (.02, .19, .19), SIGN, em=(.25, 5.0, 2.4)); G.boxes([(sg * .275, y, z + .28)], (.02, .19, .19), SIGN, em=(.10, .008, .005))
    return _obj("tlight", G)


def planter():
    G = Geo(); G.boxes([(0, 0, .28)], (1.5, .62, .56), CONCR, (.22, .21, .20)); rng = np.random.default_rng(8); n = 900
    P = rng.normal(0, 1, (n, 3)) * [.40, .16, .15] + [0, 0, .74]; u = rng.normal(0, 1, (n, 3)); v = rng.normal(0, 1, (n, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True); v /= np.linalg.norm(v, axis=1, keepdims=True)
    G.quads(np.stack([P - u * .07, P - v * .045, P + u * .07, P + v * .045], 1), LEAF, np.where(rng.random((n, 1)) < .16, np.array((.50, .10, .16)), np.array((.06, .11, .035))) * rng.uniform(.6, 1.3, (n, 1)))
    return _obj("planter", G)


def signpost():
    G = Geo(); G.rods([(0, 0, 0)], [(0, 0, 3.1)], .035, .035, METAL, STEEL, k=8); a = np.linspace(0, 2 * math.pi, 17); P = np.stack([.32 * np.cos(a), np.full(17, -.05), 2.75 + .32 * np.sin(a)], 1)
    G.quads(np.stack([P[:-1], P[1:], np.tile((0, -.05, 2.75), (16, 1)), np.tile((0, -.05, 2.75), (16, 1))], 1), PAINT, (.05, .12, .42)); G.boxes([(0, -.06, 2.75)], (.34, .01, .09), PAINT, (.7, .7, .7)); G.boxes([(0, -.04, 2.2)], (.55, .02, .24), PAINT, (.6, .6, .58))
    return _obj("signpost", G)


def bollard():
    G = Geo(); G.lathe((0, 0, 0), [(.10, 0), (.10, .75), (.07, .82), (.12, .90), (.05, 1.0), (0, 1.01)], METAL, IRON, k=12)
    return _obj("bollard", G)


def library_props():
    return palette("lib_street", [lamp(), lantern(), bench(), bin_(), shelter(), kiosk(), tables(), bike(), lights(), planter(), signpost(), bollard()])
