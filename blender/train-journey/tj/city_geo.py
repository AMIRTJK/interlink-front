"""Накопитель городской геометрии: четырёхугольники с цветом, свечением и лампой комнаты; всё векторно."""
from world import *

UP = np.array((0, 0, 1.))


class Geo:
    def __init__(self):
        self.P, self.m, self.c, self.e, self.l = [], [], [], [], []

    def quads(self, P, mat, col=(.2, .2, .2), em=(0, 0, 0), lamp=(0, 0, -999)):
        P = np.asarray(P, np.float32).reshape(-1, 4, 3)
        n = len(P)
        if n == 0:
            return
        self.P.append(P); self.m.append(np.full(n, mat, np.int32))
        for dst, v in ((self.c, col), (self.e, em), (self.l, lamp)):
            dst.append(np.broadcast_to(np.asarray(v, np.float32), (n, 3)))

    def boxes(self, c, s, mat, col=(.2, .2, .2), em=(0, 0, 0), axes=None, lamp=(0, 0, -999), skip=()):
        """Параллелепипеды: центры c (n,3), размеры s; axes — единичные векторы ширины и глубины. skip — ненужные грани (0 лицо, 1 тыл)."""
        c = np.asarray(c, float).reshape(-1, 3); n = len(c)
        if n == 0:
            return
        s = np.broadcast_to(np.asarray(s, float), (n, 3)) / 2
        u, v = (np.array((1., 0, 0)), np.array((0, 1., 0))) if axes is None else (np.asarray(axes[0], float), np.asarray(axes[1], float))
        U, V, W = s[:, :1] * u, s[:, 1:2] * v, s[:, 2:] * UP
        k = lambda a, b, d: c + a * U + b * V + d * W
        F = [(k(-1, -1, -1), k(1, -1, -1), k(1, -1, 1), k(-1, -1, 1)), (k(1, 1, -1), k(-1, 1, -1), k(-1, 1, 1), k(1, 1, 1)),
             (k(-1, 1, -1), k(-1, -1, -1), k(-1, -1, 1), k(-1, 1, 1)), (k(1, -1, -1), k(1, 1, -1), k(1, 1, 1), k(1, -1, 1)),
             (k(-1, -1, 1), k(1, -1, 1), k(1, 1, 1), k(-1, 1, 1)), (k(-1, 1, -1), k(1, 1, -1), k(1, -1, -1), k(-1, -1, -1))]
        F = [f for i, f in enumerate(F) if i not in skip]
        rep = lambda a: np.tile(np.broadcast_to(np.asarray(a, float), (n, 3)), (len(F), 1))
        self.quads(np.concatenate([np.stack(f, 1) for f in F]), mat, rep(col), rep(em), rep(lamp))

    def rods(self, a, b, r0, r1, mat, col=(.2, .2, .2), em=(0, 0, 0), k=6, cap=False):
        """Гранёные стержни между точками a и b (n,3): столбы, ванты, трубы, ветви."""
        a, b = np.asarray(a, float).reshape(-1, 3), np.asarray(b, float).reshape(-1, 3)
        n = len(a)
        if n == 0:
            return
        r0, r1 = np.broadcast_to(np.asarray(r0, float), (n,))[:, None], np.broadcast_to(np.asarray(r1, float), (n,))[:, None]
        d = b - a; d = d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9)
        ref = np.where(np.abs(d[:, 2:]) > .9, np.array((1., 0, 0)), UP)
        u = np.cross(ref, d); u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-9
        v = np.cross(d, u)
        rep = lambda q: np.broadcast_to(np.asarray(q, float), (n, 3))
        for i in range(k):
            t0, t1 = 2 * math.pi * i / k, 2 * math.pi * (i + 1) / k
            e0, e1 = u * math.cos(t0) + v * math.sin(t0), u * math.cos(t1) + v * math.sin(t1)
            self.quads(np.stack([a + e0 * r0, a + e1 * r0, b + e1 * r1, b + e0 * r1], 1), mat, rep(col), rep(em))
        if cap:
            q = [u * math.cos(t) + v * math.sin(t) for t in (0, math.pi / 2, math.pi, 1.5 * math.pi)]
            self.quads(np.stack([b + e * r1 for e in q], 1), mat, rep(col), rep(em))

    def lathe(self, c, prof, mat, col=(.2, .2, .2), em=(0, 0, 0), k=20):
        """Тело вращения вокруг вертикали: prof = [(радиус, высота), ...]."""
        t = np.linspace(0, 2 * math.pi, k, endpoint=False)
        ring = np.stack([np.cos(t), np.sin(t), 0 * t], 1); nx = np.roll(ring, -1, 0)
        c = np.asarray(c, float)
        for (r0, z0), (r1, z1) in zip(prof[:-1], prof[1:]):
            self.quads(np.stack([c + ring * r0 + UP * z0, c + nx * r0 + UP * z0, c + nx * r1 + UP * z1, c + ring * r1 + UP * z1], 1), mat, col, em)

    def add(self, other):
        for k in "Pmcel":
            getattr(self, k).extend(getattr(other, k))

    def count(self):
        return sum(len(p) for p in self.P)

    def mesh(self, name, mats, lamps=True, smooth=False, weld=False):
        P = np.concatenate(self.P); n = len(P)
        me = bpy.data.meshes.new(name)
        me.vertices.add(n * 4); me.vertices.foreach_set("co", P.ravel())
        me.loops.add(n * 4); me.loops.foreach_set("vertex_index", np.arange(n * 4, dtype=np.int32))
        me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(n, dtype=np.int32) * 4)
        me.update(calc_edges=True)
        # UV единичные на каждую грань: шейдер окна знает, где потолок и где простенок
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.tile(np.array((0, 0, 1, 0, 1, 1, 0, 1), np.float32), n))
        for m in mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", np.concatenate(self.m))
        for an, v in (("col", self.c), ("em", self.e)) + ((("lamp", self.l),) if lamps else ()):
            a = me.attributes.new(an, "FLOAT_COLOR" if an != "lamp" else "FLOAT_VECTOR", "FACE")
            v = np.concatenate(v).astype(np.float32)
            if an == "lamp":
                a.data.foreach_set("vector", v.ravel())
            else:
                a.data.foreach_set("color", np.concatenate([v, np.ones((n, 1), np.float32)], 1).ravel())
        if weld:
            bm = bmesh.new(); bm.from_mesh(me)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-3)
            bm.to_mesh(me); bm.free()
        if smooth:
            me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
        return me

    def build(self, name, mats, C, **kw):
        if not self.P:
            return None
        me = self.mesh(name, mats, **kw)
        print("GEO", name, len(me.polygons), "quads")
        return add(bpy.data.objects.new(name, me), C)


class Face:
    """Плоскость фасада: s — вдоль стены, o — наружу, h — вверх. Все размеры в метрах, массивы любой совместимой формы."""

    def __init__(self, G, O, u, n, L):
        self.G, self.O, self.u, self.n, self.L = G, np.asarray(O, float), np.asarray(u, float), np.asarray(n, float), L
        self.ax = (self.u, -self.n)

    def at(self, s, o, h):
        s, o, h = np.broadcast_arrays(np.asarray(s, float), np.asarray(o, float), np.asarray(h, float))
        return self.O + s[..., None] * self.u + o[..., None] * self.n + h[..., None] * UP

    def box(self, s, o, h, w, d, t, mat, col=(.2, .2, .2), em=(0, 0, 0), lamp=(0, 0, -999), skip=(1,)):
        c = np.atleast_2d(self.at(s, o, h))
        n = len(c)
        S = np.stack([np.broadcast_to(np.asarray(q, float), (n,)) for q in (w, d, t)], -1)
        self.G.boxes(c, S, mat, col, em, self.ax, lamp, skip)

    def panel(self, s0, s1, o, h0, h1, mat, col=(.2, .2, .2), em=(0, 0, 0), lamp=(0, 0, -999), o2=None):
        o2 = o if o2 is None else o2
        self.G.quads(np.stack([np.atleast_2d(self.at(s0, o, h0)), np.atleast_2d(self.at(s1, o, h0)), np.atleast_2d(self.at(s1, o2, h1)), np.atleast_2d(self.at(s0, o2, h1))], 1), mat, col, em, lamp)

    def slab(self, s0, s1, o0, o1, h, mat, col=(.2, .2, .2), em=(0, 0, 0), lamp=(0, 0, -999)):
        self.G.quads(np.stack([np.atleast_2d(self.at(s0, o0, h)), np.atleast_2d(self.at(s1, o0, h)), np.atleast_2d(self.at(s1, o1, h)), np.atleast_2d(self.at(s0, o1, h))], 1), mat, col, em, lamp)

    def side(self, s, o0, o1, h0, h1, mat, col=(.2, .2, .2), em=(0, 0, 0), lamp=(0, 0, -999)):
        self.G.quads(np.stack([np.atleast_2d(self.at(s, o0, h0)), np.atleast_2d(self.at(s, o1, h0)), np.atleast_2d(self.at(s, o1, h1)), np.atleast_2d(self.at(s, o0, h1))], 1), mat, col, em, lamp)
