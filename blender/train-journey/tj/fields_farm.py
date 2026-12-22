"""Хутора: подробные дом, амбар, сарай, силос, трактор с прицепом. Каждая постройка — палитра-прототип, во дворе стоят её копии."""
from world import *
from nature_plants import palette

# индексы материалов построек
WALL, STONE, ROOF, WOOD, WHITE, GLASS, DARK, TIN, TRIM, SOIL = range(10)


class Kit:
    """Сборщик граней с индексом материала; все размеры в метрах, фасад смотрит в −Y."""

    def __init__(self):
        self.v, self.f, self.m = [], [], []

    def quad(self, a, b, c, d, m):
        i = len(self.v)
        self.v += [a, b, c, d]; self.f.append((i, i + 1, i + 2, i + 3)); self.m.append(m)

    def box(self, x0, x1, y0, y1, z0, z1, m, top=None):
        p = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        for k, q in enumerate(((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0))):
            self.quad(*[p[i] for i in q], top if (k == 4 and top is not None) else m)

    def beam(self, a, b, w, m, h=None):
        """Брус между двумя точками."""
        a, b = np.asarray(a, float), np.asarray(b, float)
        d = b - a; d /= np.linalg.norm(d)
        s = np.cross(d, [0, 0, 1.0]); s = s / np.linalg.norm(s) if np.linalg.norm(s) > 1e-3 else np.array([1.0, 0, 0])
        u = np.cross(s, d)
        s, u = s * w / 2, u * (h or w) / 2
        A, B = [a - s - u, a + s - u, a + s + u, a - s + u], [b - s - u, b + s - u, b + s + u, b - s + u]
        for i in range(4):
            j = (i + 1) % 4
            self.quad(tuple(A[i]), tuple(A[j]), tuple(B[j]), tuple(B[i]), m)
        self.quad(*[tuple(q) for q in A[::-1]], m); self.quad(*[tuple(q) for q in B], m)

    def tube(self, pts, r, m, n=8, half=False):
        pts = [np.asarray(p, float) for p in pts]
        rr = r if isinstance(r, (list, tuple, np.ndarray)) else [r] * len(pts)
        rings = []
        for i, p in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; d /= np.linalg.norm(d)
            a = np.cross(d, [0, 0, 1.0])
            a = a / np.linalg.norm(a) if np.linalg.norm(a) > 1e-3 else np.array([1.0, 0, 0])
            b = np.cross(a, d)
            an = np.linspace(np.pi, 2 * np.pi, n) if half else np.linspace(0, 2 * np.pi, n, endpoint=False)
            rings.append([tuple(p + (a * np.cos(q) + b * np.sin(q)) * rr[i]) for q in an])
        for A, B in zip(rings, rings[1:]):
            for i in range(n - 1 if half else n):
                j = (i + 1) % n
                self.quad(A[i], A[j], B[j], B[i], m)
        if not half:
            for R, s in ((rings[0], -1), (rings[-1], 1)):
                c = tuple(np.mean(R, 0))
                for i in range(n):
                    j = (i + 1) % n
                    self.quad(c, *((R[i], R[j]) if s > 0 else (R[j], R[i])), c, m)

    def facade(self, L, z0, z1, ops, wall, place, reveal=.18, skirt=None):
        """Стена длиной L с проёмами ops = [(центр, низ, ширина, высота, вид)]: толщина откосов, коробка, стекло, переплёт, наличник."""
        P = place
        xs = sorted({0.0, L, *[o[0] - o[2] / 2 for o in ops], *[o[0] + o[2] / 2 for o in ops]})
        zs = sorted({z0, z1, *[o[1] for o in ops], *[o[1] + o[3] for o in ops]})
        for a, b in zip(xs, xs[1:]):
            for c, d in zip(zs, zs[1:]):
                mx, mz = (a + b) / 2, (c + d) / 2
                if not any(abs(mx - o[0]) < o[2] / 2 and o[1] < mz < o[1] + o[3] for o in ops):
                    self.quad(P(a, 0, c), P(b, 0, c), P(b, 0, d), P(a, 0, d), wall)
        for cx, z, w, h, kind in ops:
            a, b, c, d, r = cx - w / 2, cx + w / 2, z, z + h, reveal
            for q in (((a, c), (a, d)), ((b, d), (b, c)), ((a, d), (b, d)), ((b, c), (a, c))):
                (u0, w0), (u1, w1) = q
                self.quad(P(u0, 0, w0), P(u0, r, w0), P(u1, r, w1), P(u1, 0, w1), wall)
            bx = lambda x0, x1, y0, y1, q0, q1, m: self.obox(P, x0, x1, y0, y1, q0, q1, m)
            if kind == "win":
                self.quad(P(a, r - .03, c), P(b, r - .03, c), P(b, r - .03, d), P(a, r - .03, d), GLASS)
                t = .07
                for q in ((a, a + t, c, d), (b - t, b, c, d), (a, b, c, c + t), (a, b, d - t, d), (cx - .035, cx + .035, c, d), (a, b, c + h * .62, c + h * .62 + .05)):
                    bx(q[0], q[1], r - .08, r - .02, q[2], q[3], WHITE)
                k = .13
                for q in ((a - k, a, c - .02, d + k), (b, b + k, c - .02, d + k), (a, b, d, d + k)):
                    bx(q[0], q[1], -.045, .01, q[2], q[3], TRIM)
                bx(a - k - .04, b + k + .04, -.13, .03, c - .08, c - .01, TRIM)
                bx(a - k - .03, b + k + .03, -.09, .01, d + k, d + k + .05, TRIM)
            elif kind == "door":
                self.quad(P(a, r - .02, c), P(b, r - .02, c), P(b, r - .02, d), P(a, r - .02, d), WOOD)
                for i in range(2):
                    for j in range(3):
                        x0 = a + .1 + i * (w - .2) / 2 + .04
                        bx(x0, x0 + (w - .2) / 2 - .08, r - .05, r - .02, c + .15 + j * (h - .2) / 3, c + .05 + (j + 1) * (h - .2) / 3, DARK if j < 2 else GLASS)
                for q in ((a - .14, a, c, d + .14), (b, b + .14, c, d + .14), (a, b, d, d + .14)):
                    bx(q[0], q[1], -.05, .01, q[2], q[3], TRIM)
            elif kind == "gate":
                self.quad(P(a, r, c), P(b, r, c), P(b, r, d), P(a, r, d), DARK)

    def obox(self, P, x0, x1, y0, y1, z0, z1, m):
        p = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]
        for q in ((0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)):
            self.quad(*[p[i] for i in q], m)

    def tiles(self, a, b, c, d, rows, m, thick=.05, wave=0, sag=.0):
        """Скат a-b (карниз) → d-c (конёк): ряды внахлёст, у каждого ряда виден торец."""
        a, b, c, d = (np.asarray(q, float) for q in (a, b, c, d))
        n = np.cross(b - a, d - a); n /= np.linalg.norm(n)
        if n[2] < 0: n = -n
        nx = 14
        rng = np.random.default_rng(3)
        for i in range(rows):
            t0, t1 = i / rows, min((i + 1.12) / rows, 1)
            for j in range(nx):
                s0, s1 = j / nx, (j + 1) / nx
                P = lambda s, t, up: tuple((a + (b - a) * s) * (1 - t) + (d + (c - d) * s) * t + n * (up - sag * np.sin(np.pi * s) * np.sin(np.pi * t)))
                w = thick * (1 + .35 * rng.random())
                self.quad(P(s0, t0, w), P(s1, t0, w), P(s1, t1, .008), P(s0, t1, .008), m)
                self.quad(P(s0, t0, -.01), P(s1, t0, -.01), P(s1, t0, w), P(s0, t0, w), m)

    def obj(self, name, mats):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(map(float, v)) for v in self.v], [], self.f)
        for m in mats: me.materials.append(m)
        me.polygons.foreach_set("material_index", np.array(self.m, np.int32))
        me.update()
        return bpy.data.objects.new(name, me)


def gable(K, w, d, h, rise, over, rows, wall, roof=ROOF, gutter=True, thick=.05):
    """Двускатная крыша вдоль X с подшивкой, ветровыми досками, коньком и водостоками; фронтоны."""
    e = over * rise / (d / 2)
    for sg in (-1, 1):
        y0 = sg * (d / 2 + over)
        a, b = (-w / 2 - over, y0, h - e), (w / 2 + over, y0, h - e)
        c, q = (w / 2 + over, 0, h + rise), (-w / 2 - over, 0, h + rise)
        K.tiles(*((a, b, c, q) if sg < 0 else (b, a, q, c)), rows, roof, thick, sag=.03)
        dn = .16
        K.quad((a[0], y0, h - e - .02), (b[0], y0, h - e - .02), (b[0], 0, h + rise - .02), (a[0], 0, h + rise - .02), WOOD)
        K.box(-w / 2 - over, w / 2 + over, min(y0, y0 - sg * .04), max(y0, y0 - sg * .04), h - e - dn, h - e + .01, TRIM)
        for s2 in (-1, 1):                                                            # ветровая доска по фронтону
            x = s2 * (w / 2 + over)
            K.beam((x, y0, h - e - .07), (x, 0, h + rise - .07), .05, TRIM, .20)
            K.quad((s2 * w / 2, sg * d / 2, h), (s2 * w / 2, 0, h), (s2 * w / 2, 0, h + rise), (s2 * w / 2, 0, h + rise), wall)
        if gutter:
            g = y0 + sg * .07
            K.tube([(-w / 2 - over, g, h - e - .03), (w / 2 + over, g, h - e - .07)], .075, TIN, 7, half=True)
            x = w / 2 - .12
            K.tube([(x, g, h - e - .1), (x, g, h - e - .22), (x, sg * (d / 2 + .07), h - e - .55), (x, sg * (d / 2 + .07), .25), (x + .05, sg * (d / 2 + .25), .08)], .05, TIN, 6)
        for i in range(int(w / .8) + 1):                                              # концы стропил под свесом
            x = -w / 2 + i * w / int(w / .8)
            K.beam((x, sg * d / 2, h - .10), (x, y0, h - e - .10), .08, WOOD, .12)
    K.tube([(-w / 2 - over, 0, h + rise + .03), (w / 2 + over, 0, h + rise + .03)], .12, roof, 8)


def chimney(K, x, y, z0, z1):
    K.box(x - .36, x + .36, y - .28, y + .28, z0, z1, STONE)
    K.box(x - .43, x + .43, y - .35, y + .35, z1 - .22, z1 - .08, STONE)
    for q in (-.16, .16):
        K.tube([(x + q, y, z1), (x + q, y, z1 + .32)], .10, ROOF, 7)


def side(w, d, k):
    """Система координат стены k: 0 — фасад (−Y), 1 — правый торец, 2 — задняя, 3 — левый торец."""
    if k == 0: return w, lambda x, y, z: (-w / 2 + x, -d / 2 + y, z)
    if k == 1: return d, lambda x, y, z: (w / 2 - y, -d / 2 + x, z)
    if k == 2: return w, lambda x, y, z: (w / 2 - x, d / 2 - y, z)
    return d, lambda x, y, z: (-w / 2 + y, d / 2 - x, z)


def farmhouse(mats, w=12.6, d=8.4, floors=2, name="house"):
    K = Kit()
    h, rise = 2.85 * floors + .75, d * .43
    K.box(-w / 2 - .06, w / 2 + .06, -d / 2 - .06, d / 2 + .06, -1.6, .55, STONE)
    for k in range(4):
        L, P = side(w, d, k)
        n = max(2, int(round(L / 2.6)))
        ops = []
        for fl in range(floors):
            for i in range(n):
                x = (i + .5) * L / n
                if k == 0 and fl == 0 and i == n // 2:
                    ops.append((x, .55, 1.05, 2.15, "door"))
                else:
                    ops.append((x, 1.45 + fl * 2.85, .98, 1.38, "win"))
        K.facade(L, .55, h, ops, WALL, P)
    gable(K, w, d, h, rise, .62, 21, WALL)
    for s2, k in ((1, 1), (-1, 3)):                                                    # чердачное окно на торце
        L, P = side(w, d, k)
        K.obox(P, L / 2 - .42, L / 2 + .42, -.05, .02, h + .55, h + 1.6, TRIM)
        K.obox(P, L / 2 - .31, L / 2 + .31, -.07, .0, h + .66, h + 1.49, GLASS)
    chimney(K, w * .20, .55, h + rise * .55, h + rise + 1.15)
    chimney(K, -w * .30, -.4, h + rise * .6, h + rise + .95)
    # крыльцо: площадка, ступени, столбы, перила и свой навес
    n = max(2, int(round(w / 2.6))); px = -w / 2 + (n // 2 + .5) * w / n
    y1, y0 = -d / 2 - .06, -d / 2 - 2.0
    K.box(px - 1.7, px + 1.7, y0, y1, -.6, .50, STONE, WOOD)
    for i in range(3):
        K.box(px - .8, px + .8, y0 - .30 * (i + 1), y0 - .30 * i, -.6, .50 - .15 * (i + 1), STONE)
    for x in (px - 1.58, px + 1.58):
        K.box(x - .07, x + .07, y0 + .06, y0 + .20, .5, 2.95, WHITE)
        K.beam((x, y0 + .13, 1.35), (x, y1, 1.35), .06, WHITE)
        for q in range(9):
            y = y0 + .3 + q * .19
            K.box(x - .02, x + .02, y, y + .04, .5, 1.33, WHITE)
    K.beam((px - 1.75, y0 + .13, 3.0), (px + 1.75, y0 + .13, 3.0), .14, WHITE)
    K.tiles((px - 2.0, y0 - .25, 2.95), (px + 2.0, y0 - .25, 2.95), (px + 2.0, y1, 3.75), (px - 2.0, y1, 3.75), 7, ROOF)
    K.quad((px - 2.0, y0 - .25, 2.93), (px + 2.0, y0 - .25, 2.93), (px + 2.0, y1, 3.73), (px - 2.0, y1, 3.73), WOOD)
    return K.obj(name, mats)


def barn(mats, w=21.0, d=11.5, name="barn"):
    """Амбар с ломаной крышей, раскосыми воротами и дощатой обшивкой."""
    K = Kit()
    h = 4.6
    K.box(-w / 2 - .08, w / 2 + .08, -d / 2 - .08, d / 2 + .08, -1.8, .5, STONE)
    for k in range(4):
        L, P = side(w, d, k)
        ops = [(L * .5, .5, 4.2, 3.7, "gate")] if k in (0, 2) else [(L * .5, .5, 3.6, 3.5, "gate")]
        if k in (0, 2):
            ops += [(L * f, 1.9, .9, .9, "win") for f in (.10, .24, .76, .90)]
        K.facade(L, .5, h, ops, WALL, P, .14)
        for i in range(int(L / .42)):                                                  # нащельники обшивки
            x = .1 + i * .42
            if not any(abs(x - o[0]) < o[2] / 2 + .15 for o in ops):
                K.obox(P, x, x + .06, -.03, 0, .5, h, WALL)
            else:
                o = next(o for o in ops if abs(x - o[0]) < o[2] / 2 + .15)
                K.obox(P, x, x + .06, -.03, 0, o[1] + o[3] + .16, h, WALL)
        g = ops[0]                                                                     # раздвижные створки, одна приоткрыта
        for s_, off in ((-1, 0), (1, .55 if k == 0 else 0)):
            a = g[0] + (0 if s_ > 0 else -g[2] / 2) + off * s_ * 1.6
            b = a + g[2] / 2
            K.obox(P, a, b, -.13, -.05, g[1] + .05, g[1] + g[3] + .1, WALL)
            z0, z1 = g[1] + .08, g[1] + g[3] + .06
            for q in ((a, a + .16, z0, z1), (b - .16, b, z0, z1), (a, b, z0, z0 + .16), (a, b, z1 - .16, z1), (a, b, (z0 + z1) / 2 - .08, (z0 + z1) / 2 + .08)):
                K.obox(P, q[0], q[1], -.17, -.12, q[2], q[3], WHITE)
            for zz in ((z0, (z0 + z1) / 2), ((z0 + z1) / 2, z1)):
                K.beam(P(a + .08, -.15, zz[0]), P(b - .08, -.15, zz[1]), .05, WHITE, .15)
        K.obox(P, g[0] - g[2] * 1.02, g[0] + g[2] * 1.02, -.2, -.05, g[1] + g[3] + .1, g[1] + g[3] + .22, DARK)
        for x in (0, L):
            K.obox(P, x - .09, x + .09, -.05, .05, .5, h, WHITE)
    # ломаная крыша
    y1, z1, z2 = d * .30, h + 3.1, h + 5.0
    ov = .55
    for sg in (-1, 1):
        a = lambda s2, y, z: (s2 * (w / 2 + ov), sg * y, z)
        lo, hi = (d / 2 + .42, h - .35), (y1, z1)
        for (ya, za), (yb, zb), r in ((lo, hi, 10), (hi, (0, z2), 9)):
            p = (a(-1, ya, za), a(1, ya, za), a(1, yb, zb), a(-1, yb, zb))
            K.tiles(*(p if sg < 0 else (p[1], p[0], p[3], p[2])), r, TIN, .035)
            K.quad(*[(q[0], q[1], q[2] - .03) for q in p], WOOD)
            for s2 in (-1, 1):
                K.beam((s2 * (w / 2 + ov), sg * ya, za - .08), (s2 * (w / 2 + ov), sg * yb, zb - .08), .06, WHITE, .24)
        for s2 in (-1, 1):
            x = s2 * w / 2
            K.quad((x, sg * d / 2, h), (x, 0, h), (x, 0, z1), (x, sg * y1, z1), WALL)
            K.quad((x, sg * y1, z1), (x, 0, z1), (x, 0, z2), (x, 0, z2), WALL)
    for k in (1, 3):
        L, P = side(w, d, k)
        K.obox(P, L / 2 - .9, L / 2 + .9, -.09, 0, h + .9, h + 2.7, WALL)
        for q in ((-.9, -.76, h + .9, h + 2.7), (.76, .9, h + .9, h + 2.7), (-.9, .9, h + .9, h + 1.04), (-.9, .9, h + 2.56, h + 2.7)):
            K.obox(P, L / 2 + q[0], L / 2 + q[1], -.13, -.08, q[2], q[3], WHITE)
        K.beam(P(L / 2, .2, z2 - .35), P(L / 2, -1.5, z2 - .35), .16, WOOD, .22)
    for x in (-w * .22, w * .22):                                                      # вентиляционные башенки
        K.box(x - .55, x + .55, -.55, .55, z2 - .3, z2 + .95, WHITE)
        K.tiles((x - .8, -.8, z2 + .9), (x + .8, -.8, z2 + .9), (x + .8, 0, z2 + 1.5), (x - .8, 0, z2 + 1.5), 3, TIN)
        K.tiles((x + .8, .8, z2 + .9), (x - .8, .8, z2 + .9), (x - .8, 0, z2 + 1.5), (x + .8, 0, z2 + 1.5), 3, TIN)
    return K.obj(name, mats)


def shed(mats, name="shed"):
    """Открытый навес с дровами и бочками."""
    K = Kit()
    w, d = 8.0, 4.6
    for x in (-w / 2, -w / 6, w / 6, w / 2):
        K.box(x - .09, x + .09, -d / 2, -d / 2 + .18, -1, 2.9, WOOD); K.box(x - .09, x + .09, d / 2 - .18, d / 2, -1, 2.3, WOOD)
    for i in range(18):
        x = -w / 2 + i * w / 18
        K.box(x + .01, x + w / 18 - .01, d / 2 - .06, d / 2 - .02, -1, 2.2, WALL)
    K.tiles((-w / 2 - .4, -d / 2 - .5, 3.05), (w / 2 + .4, -d / 2 - .5, 3.05), (w / 2 + .4, d / 2 + .4, 2.35), (-w / 2 - .4, d / 2 + .4, 2.35), 9, TIN, .03)
    rng = np.random.default_rng(4)
    for r in range(9):
        for i in range(26):
            x, z = -w / 2 + .3 + i * .17 + (r % 2) * .08, .12 + r * .15
            q = rng.uniform(.065, .085)
            K.tube([(x, 1.0 + rng.uniform(-.05, .05), z), (x, 1.9, z)], q, WOOD, 6)
    for x in (1.6, 2.4):
        K.tube([(x, 0, 0), (x, 0, .9)], .29, DARK, 12)
    return K.obj(name, mats)


def silo(mats, h=14.0, r=2.6, name="silo"):
    K = Kit()
    n = 28
    q = np.linspace(0, 2 * np.pi, n + 1)
    ring = lambda R, z: [(R * np.cos(a), R * np.sin(a), z) for a in q]
    def band(A, B, m):
        for i in range(n): K.quad(A[i], A[i + 1], B[i + 1], B[i], m)
    band(ring(r + .12, -1.8), ring(r + .12, .35), STONE); band(ring(r + .12, .35), ring(r, .35), STONE)
    m = int(h / .28)
    for i in range(m):                                                                 # гофра из колец
        z0, z1 = .35 + (h - .35) * i / m, .35 + (h - .35) * (i + 1) / m
        band(ring(r, z0), ring(r + .045, (z0 + z1) / 2), TIN); band(ring(r + .045, (z0 + z1) / 2), ring(r, z1), TIN)
    for z in np.arange(1.6, h, 1.55):
        band(ring(r + .06, z), ring(r + .10, z + .05), DARK); band(ring(r + .10, z + .05), ring(r + .06, z + .10), DARK)
    dome = [(r * np.cos(a) * 1.03, h + r * .62 * np.sin(a)) for a in np.linspace(0, np.pi / 2 * .96, 7)]
    for (r0, z0), (r1, z1) in zip(dome, dome[1:]):
        band(ring(r0, z0), ring(r1, z1), TIN)
    K.tube([(0, 0, h + r * .58), (0, 0, h + r * .62 + .5)], .28, TIN, 10)
    for s_ in (-.45, .45):                                                             # лестница в кожухе
        K.tube([(s_, -r - .35, .5), (s_, -r - .35, h + .3)], .035, TIN, 5)
    for z in np.arange(.8, h, .42):
        K.tube([(-.45, -r - .35, z), (.45, -r - .35, z)], .02, TIN, 4)
    for z in np.arange(2.4, h, 1.2):
        a = np.linspace(np.pi, 2 * np.pi, 9)
        K.tube([(.45 * np.cos(t), -r - .35 + .55 * np.sin(t), z) for t in a], .025, TIN, 4)
    return K.obj(name, mats)


def wheel(K, x, y, r, w, hub):
    """Колесо трактора: шина с грунтозацепами и диск. Ось вдоль Y."""
    n = 22
    a = np.linspace(0, 2 * np.pi, n + 1)
    c = lambda R, yy, t: (x + R * np.cos(t), yy, r + R * np.sin(t))
    prof = [(r * .55, y - w / 2 * .8), (r * .80, y - w / 2), (r * .97, y - w / 2 * .85), (r, y), (r * .97, y + w / 2 * .85), (r * .80, y + w / 2), (r * .55, y + w / 2 * .8)]
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        for i in range(n): K.quad(c(r0, y0, a[i]), c(r1, y1, a[i]), c(r1, y1, a[i + 1]), c(r0, y0, a[i + 1]), DARK)
    for i in range(n):
        s_ = 1 if i % 2 else -1
        K.beam(c(r * 1.0, y, a[i]), c(r * 1.0, y + s_ * w * .46, a[i] + .16), .05, DARK, .07)
    for sg in (-1, 1):
        for i in range(n): K.quad((x, y + sg * w * .22, r), c(r * .56, y + sg * w * .34, a[i]), c(r * .56, y + sg * w * .34, a[i + 1]), (x, y + sg * w * .22, r), hub)


def tractor(mats, name="tractor"):
    """Трактор вдоль X, капотом вправо. TRIM — красная краска, WHITE — диски."""
    K = Kit()
    for y in (-.92, .92): wheel(K, -.95, y, .86, .46, WHITE)
    for y in (-.80, .80): wheel(K, 1.35, y, .52, .32, WHITE)
    K.box(-.9, 1.55, -.26, .26, .62, .98, DARK)
    K.box(.10, 1.85, -.36, .36, .95, 1.55, TRIM); K.box(.16, 1.78, -.30, .30, 1.55, 1.66, TRIM)
    K.box(1.85, 1.90, -.31, .31, 1.0, 1.5, DARK)
    for y in (-.22, .22): K.box(1.89, 1.93, y - .08, y + .08, 1.28, 1.44, WHITE)
    K.box(-1.25, .10, -.55, .55, .95, 1.35, TRIM)
    for x, xx in ((-1.2, -1.12), (.02, -.08)):
        for y in (-.60, .60): K.beam((x, y, 1.3), (xx, y * .92, 2.5), .07, DARK)
    K.quad((-1.16, -.57, 1.4), (0, -.57, 1.4), (-.08, -.54, 2.45), (-1.1, -.54, 2.45), GLASS); K.quad((0, .57, 1.4), (-1.16, .57, 1.4), (-1.1, .54, 2.45), (-.08, .54, 2.45), GLASS)
    K.quad((.03, -.55, 1.55), (.03, .55, 1.55), (-.06, .52, 2.45), (-.06, -.52, 2.45), GLASS); K.quad((-1.2, .55, 1.4), (-1.2, -.55, 1.4), (-1.12, -.52, 2.45), (-1.12, .52, 2.45), GLASS)
    K.box(-1.28, .08, -.66, .66, 2.48, 2.60, TRIM)
    for y in (-.92, .92):
        t = np.linspace(.35, 2.7, 9)
        for a, b in zip(t, t[1:]):
            p = lambda q, dy: (-.95 + .98 * math.cos(q), y + dy, .86 + .98 * math.sin(q))
            K.quad(p(a, -.27), p(a, .27), p(b, .27), p(b, -.27), TRIM)
    K.tube([(.95, .28, 1.6), (.95, .28, 2.35), (1.0, .28, 2.45)], .045, DARK, 7)
    return K.obj(name, mats)


def trailer(mats, name="trailer"):
    K = Kit()
    for x in (-1.1, 1.1):
        for y in (-.98, .98): wheel(K, x, y, .46, .28, WHITE)
    K.box(-2.1, 2.1, -1.08, 1.08, .92, 1.06, DARK)
    for y in (-1.10, 1.10):
        for i in range(4): K.box(-2.1, 2.1, y - .025, y + .025, 1.10 + i * .20, 1.27 + i * .20, WOOD)
        for x in (-2.0, -.7, .7, 2.0): K.box(x - .04, x + .04, y - .06, y + .06, .95, 1.95, DARK)
    for x in (-2.1, 2.1):
        for i in range(4): K.box(x - .025, x + .025, -1.08, 1.08, 1.10 + i * .20, 1.27 + i * .20, WOOD)
    K.beam((2.1, 0, .85), (3.5, 0, .62), .12, DARK)
    K.box(-2.0, 2.0, -1.0, 1.0, 1.06, 1.72, SOIL)
    return K.obj(name, mats)
