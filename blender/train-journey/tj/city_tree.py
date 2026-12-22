"""Городские деревья: ветвление от ствола и непрозрачные листья-пластинки (без альфа-карт, поэтому рендер быстрый)."""
from city_geo import *
from city_mats import *


def tree(name, seed, h=9.0, rad=3.1, trunk=2.7, leaves=26000, tone=(.075, .125, .032), leaf_size=.10):
    rng = np.random.default_rng(seed)
    A, B, R0, R1, tips = [], [], [], [], []
    ctr = np.array((0, 0, trunk + (h - trunk) * .52)); ext = np.array((rad, rad, (h - trunk) * .56))

    def grow(p, d, ln, r, lev):
        n = 3
        for i in range(n):
            d = d + rng.normal(0, .13, 3) + UP * .05; d /= np.linalg.norm(d)
            q = p + d * ln / n; r2 = r * .86
            A.append(p); B.append(q); R0.append(r); R1.append(r2); p, r = q, r2
            if lev >= 2 or (lev == 1 and i > 0):
                tips.append(p)
        if lev == 3 or r < .012:
            return p
        k = (6, 4, 3)[lev]; a0 = rng.uniform(0, 6.28)
        for i in range(k):
            a = a0 + 2 * math.pi * i / k + rng.normal(0, .3); up = rng.uniform((.45, .15, -.1)[lev], (1.1, .8, .6)[lev])
            e = np.array((math.cos(a), math.sin(a), up)); e = e / np.linalg.norm(e) * .8 + d * .35; e /= np.linalg.norm(e)
            l2 = ln * rng.uniform(.62, .95) if lev else rad * rng.uniform(.75, 1.05)
            m = np.linalg.norm((p + e * l2 - ctr) / ext)
            grow(p, e, l2 / max(m, 1.0), r * (.52, .60, .62)[lev], lev + 1)
        return p
    end = grow(np.zeros(3), UP * 1., trunk, h * .017 + .03, 0)
    grow(end, UP + rng.normal(0, .1, 3), (h - trunk) * .62, h * .012, 1)
    G = Geo()
    G.rods(np.array(A), np.array(B), R0, R1, BARK, (.115, .095, .075), k=5)
    T = np.array(tips); k = rng.integers(0, len(T), leaves)
    # листва висит гроздьями у концов ветвей: между ними остаются просветы неба
    P = T[k] + rng.normal(0, 1, (leaves, 3)) * [.38, .38, .30] * (1 + .5 * rng.random((leaves, 1)))
    u = rng.normal(0, 1, (leaves, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True)
    v = np.cross(u, rng.normal(0, 1, (leaves, 3)) + UP * .8); v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
    s = leaf_size * rng.uniform(.6, 1.25, (leaves, 1))
    depth = np.clip(np.linalg.norm((P - ctr) / ext, axis=1, keepdims=True), 0, 1.2)
    c = np.array(tone) * rng.uniform(.6, 1.35, (leaves, 1)) * (.45 + .6 * depth) * (1 + rng.normal(0, .10, (leaves, 3)))
    G.quads(np.stack([P - u * s, P - v * s * .55, P + u * s, P + v * s * .55], 1), LEAF, np.clip(c, .004, 1))
    return bpy.data.objects.new(name, G.mesh(name, materials_cached(), lamps=False))


def hedge(name, seed, size=(2.2, .8, .9), n=5200, tone=(.05, .095, .03)):
    """Стриженая изгородь: оболочка из листьев вокруг тёмной сердцевины."""
    rng = np.random.default_rng(seed); G = Geo(); s = np.array(size)
    G.boxes([(0, 0, s[2] * .46)], s * [.94, .8, .88], LEAF, (.012, .02, .008))
    P = rng.uniform(-.5, .5, (n, 3)); a = rng.integers(0, 3, n); P[np.arange(n), a] = np.sign(P[np.arange(n), a]) * .5; P[:, 2] = np.abs(P[:, 2])
    P = P * s * [1, 1, 1.9] + rng.normal(0, .035, (n, 3)); P[:, 2] = np.minimum(P[:, 2], s[2] + .06)
    u, v = rng.normal(0, 1, (n, 3)), rng.normal(0, 1, (n, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True); v /= np.linalg.norm(v, axis=1, keepdims=True)
    G.quads(np.stack([P - u * .07, P - v * .045, P + u * .07, P + v * .045], 1), LEAF, np.array(tone) * rng.uniform(.6, 1.4, (n, 1)))
    return bpy.data.objects.new(name, G.mesh(name, materials_cached(), lamps=False))


_CACHE = []


def materials_cached():
    """Один набор материалов на весь город."""
    if not _CACHE:
        _CACHE.extend(materials())
    return _CACHE


def palette(name, objs):
    """Скрытая коллекция-палитра для scatter(); порядок по алфавиту задаётся номером в имени."""
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    for i, o in enumerate(objs):
        o.name = f"{i:02d}_{o.name}"; c.objects.link(o)
    bpy.context.view_layer.layer_collection.children[c.name].exclude = True
    return c


def put(name, lib, items, C):
    """items: [(x, y, z, поворот, масштаб или (sx, sy, sz), номер)]"""
    if not items:
        return None
    P = np.array([q[:3] for q in items], float); r = np.array([(0, 0, q[3]) for q in items], float)
    s = np.array([q[4] if isinstance(q[4], tuple) else (q[4],) * 3 for q in items], float)
    return scatter(name, P, r, s, np.array([q[5] for q in items]), lib, C)
