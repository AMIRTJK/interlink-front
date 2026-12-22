"""Палитры экземпляров лагуны: деревья и кусты из сканов, лианы, корни, друзы, пылинки, обломки."""
from world import *
import isle_mats as im


def palette(name, objs):
    """Скрытая коллекция; возвращает её и номера детей по имени (порядок — алфавитный, как в scatter)."""
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    for o in objs:
        c.objects.link(o)
    bpy.context.view_layer.layer_collection.children[name].exclude = True
    nm = sorted(o.name for o in c.objects)
    return c, {q: i for i, q in enumerate(nm)}


def scans(items, remat):
    """Грузит модели по одному разу и меняет им материалы: remat(старый материал) -> новый."""
    out, done = [], {}
    for model, names in items:
        ms, allo = append_model(model)
        for o in list(allo):
            if o and o.type == "MESH" and o.name.split(".")[0] in names:
                for cc in list(o.users_collection):
                    cc.objects.unlink(o)
                o.name = "isle_" + o.name.split(".")[0]
                o.location = (0, 0, 0)
                o.hide_render = o.hide_viewport = False
                for k, m in enumerate(o.data.materials):
                    if m is None:
                        continue
                    if m.name not in done:
                        done[m.name] = remat(m) or m
                    o.data.materials[k] = done[m.name]
                out.append(o)
            elif o:
                bpy.data.objects.remove(o, do_unlink=True)
    return out


def trees():
    def remat(m):
        nm = m.name.lower()
        if "island_tree_02_leaves" in nm:
            return im.foliage(m, "isle_leaf_a", (.62, .86, .80), 1.0, .45, .28)
        if "tree_small_02_leaves" in nm:
            return im.foliage(m, "isle_leaf_b", (.70, .90, .86), 1.15, .45, .20)
        if "shrub" in nm:
            return im.foliage(m, "isle_leaf_c", (.60, .82, .76), 1.0, .40, .14)
        if "rooibos" in nm:
            return im.foliage(m, "isle_leaf_d", (.62, .84, .80), .9)
        if "grass" in nm:
            return im.foliage(m, "isle_leaf_e", (.60, .80, .74), .9)
    o = scans([("tree_small_02", ["tree_small_02_LOD1"]), ("island_tree_02", ["island_tree_02_LOD1"]),
               ("shrub_02", ["shrub_02_a_LOD1", "shrub_02_b_LOD1", "shrub_02_c_LOD1"]),
               ("wild_rooibos_bush", ["wild_rooibos_bush_a_LOD1", "wild_rooibos_bush_b_LOD1"]),
               ("grass_medium_02", ["grass_medium_02_d", "grass_medium_02_e"])], remat)
    c, ix = palette("lib_isle_flora", o)
    pick = lambda *k: np.array([i for q, i in ix.items() if any(s in q for s in k)])
    return c, dict(tree=pick("isle_tree_small", "isle_island_tree"), fig=pick("isle_island_tree"), bush=pick("shrub", "rooibos"), grass=pick("grass"))


def _tube(V, F, pts, rad, k=5):
    """Трубка по точкам: сечение разворачивается вместе с направлением."""
    pts, i0 = np.asarray(pts, float), len(V)
    d = np.gradient(pts, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    for p, t, r in zip(pts, d, rad):
        a = np.cross(t, (1, 0, 0) if abs(t[0]) < .8 else (0, 1, 0)); a /= np.linalg.norm(a)
        b = np.cross(t, a)
        for q in range(k):
            w = 2 * math.pi * q / k
            V.append(tuple(p + r * (a * math.cos(w) + b * math.sin(w))))
    for j in range(len(pts) - 1):
        for q in range(k):
            n = (q + 1) % k
            F.append((i0 + j * k + q, i0 + j * k + n, i0 + (j + 1) * k + n, i0 + (j + 1) * k + q))


def vines():
    """Лианы (плети с листьями) и корни единичной длины: свисают вдоль -Z от точки крепления."""
    rng = np.random.default_rng(31)
    leaf = im.plain_leaf("isle_vine", (.020, .040, .028), (.045, .066, .040))
    bark = im.plain_leaf("isle_root", (.060, .056, .050), (.095, .088, .078), 0.0)
    objs = []
    for i in range(6):
        V, F = [], []
        for s in range(int(rng.integers(7, 13))):
            x0, y0, L = rng.normal(0, .16), rng.normal(0, .06), rng.uniform(.35, 1.0)
            n = max(6, int(34 * L))
            z = np.linspace(.05, -L, n)
            sway = np.cumsum(rng.normal(0, .010, (n, 2)), 0)
            for k in range(n):
                w = (.034 + .030 * rng.random()) * (1 - .55 * k / n)
                for _ in range(2):                           # лист — ромб со случайным разворотом
                    a, t = rng.uniform(0, 6.28), rng.uniform(.5, 1.25)
                    c = np.array([x0 + sway[k, 0] + rng.normal(0, .012), y0 + sway[k, 1], z[k]])
                    d1 = w * np.array([math.cos(a) * math.sin(t), math.sin(a) * math.sin(t), -math.cos(t)])
                    d2 = .42 * w * np.array([-math.sin(a), math.cos(a), .2])
                    j = len(V); V += [tuple(c), tuple(c + d1 * .5 + d2), tuple(c + d1), tuple(c + d1 * .5 - d2)]; F.append((j, j + 1, j + 2, j + 3))
        o = bpy.data.objects.new(f"vine{i}", bpy.data.meshes.new(f"vine{i}"))
        o.data.from_pydata(V, [], F); o.data.materials.append(leaf); objs.append(o)
    for i in range(5):
        V, F = [], []
        for s in range(int(rng.integers(4, 8))):
            L, n = rng.uniform(.4, 1.0), 14
            p = np.zeros((n, 3)); p[:, 2] = np.linspace(.08, -L, n)
            p[:, :2] = np.cumsum(rng.normal(0, .020, (n, 2)), 0) + rng.normal(0, .07, 2)
            r = .017 * rng.uniform(.6, 1.4) * (1 - np.linspace(0, .88, n))
            _tube(V, F, p, r)
            for b in range(3):                               # тонкие отростки
                j = int(rng.integers(3, n - 3)); m = 7
                q = p[j] + np.cumsum(np.concatenate([[[0, 0, 0]], np.stack([rng.normal(rng.normal(0, .02), .010, m - 1), rng.normal(0, .012, m - 1), -np.full(m - 1, .035)], -1)]), 0)
                _tube(V, F, q, r[j] * .5 * (1 - np.linspace(0, .8, m)), 4)
        o = bpy.data.objects.new(f"xroot{i}", bpy.data.meshes.new(f"xroot{i}"))
        o.data.from_pydata(V, [], F); o.data.materials.append(bark)
        o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), bool)); objs.append(o)
    c, ix = palette("lib_isle_vine", objs)
    return c, np.arange(6), np.arange(6, 11)


def rocks():
    """Валуны-сканы: осыпь у воды, обломки в воздухе, камни на уступах. Все приведены к размеру около 1."""
    ob = scans([("boulder_01", ["boulder_01_LOD3"]), ("namaqualand_boulders_01", ["namaqualand_boulders_01_a_LOD2", "namaqualand_boulders_01_b_LOD2"])],
               lambda m: im.boulder(m.name.split(".")[0]))
    for o in ob:
        o.modifiers.clear()
        v = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3)
        v = (v - (v.max(0) + v.min(0)) / 2) / np.ptp(v, axis=0).max()
        o.data.vertices.foreach_set("co", v.ravel()); o.data.update()
    return palette("lib_isle_boulder", ob)[0], len(ob)


def druse(name, mat, rng, n=26):
    """Друза кварца: шестигранники неравной ширины со скошенными вершинами, от крупных в центре к щётке по краю."""
    V, F = [], []
    for i in range(n):
        q = i / n
        a, r = rng.uniform(0, 6.28), .42 * math.sqrt(q)
        hh = max(.10, (1 - .85 * q ** .55) * rng.uniform(.55, 1.05))
        w = .050 + .085 * hh * rng.uniform(.6, 1.25)
        ax = Vector((-math.sin(a), math.cos(a), 0))
        R = Matrix.Rotation(rng.uniform(.5, 1.25) * r * 2.2 + rng.normal(0, .06), 3, ax)
        base = Vector((r * math.cos(a), r * math.sin(a), -.10))
        ang = np.arange(6) * math.pi / 3 + rng.uniform(0, 1) + rng.normal(0, .10, 6)
        rad = w * rng.uniform(.78, 1.15, 6)
        sh = hh - w * rng.uniform(.75, 2.0, 6)               # грани вершины сходятся на разной высоте
        tip = Vector((w * rng.uniform(-.35, .35), w * rng.uniform(-.35, .35), hh))
        j = len(V)
        V += [tuple(base + R @ Vector((rd * .92 * math.cos(b), rd * .92 * math.sin(b), 0))) for b, rd in zip(ang, rad)]
        V += [tuple(base + R @ Vector((rd * math.cos(b), rd * math.sin(b), max(z, .3 * hh)))) for b, rd, z in zip(ang, rad, sh)]
        V.append(tuple(base + R @ tip))
        for k in range(6):
            m = (k + 1) % 6
            F += [(j + k, j + m, j + 6 + m, j + 6 + k), (j + 6 + k, j + 6 + m, j + 12)]
        F.append(tuple(j + k for k in reversed(range(6))))
    o = bpy.data.objects.new(name, bpy.data.meshes.new(name))
    o.data.from_pydata(V, [], F); o.data.materials.append(mat)
    b = o.modifiers.new("bevel", "BEVEL"); b.width, b.segments, b.limit_method, b.angle_limit = .006, 1, "ANGLE", .3
    return o


def crystals():
    rng = np.random.default_rng(12)
    ms = [im.crystal_mat("quartz_a", (.70, .86, .88), .30), im.crystal_mat("quartz_b", (.78, .84, .88), .16)]
    return palette("lib_isle_quartz", [druse(f"druse{i}", ms[i % 2], rng, int(rng.integers(16, 32))) for i in range(4)])[0]


def spores():
    ob = []
    for i, (c, s) in enumerate((((.45, .80, .82), 2.4), ((.70, .84, .90), 1.8), (im.WARM, 2.6))):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        me = bpy.data.meshes.new(f"spore{i}"); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.materials.append(im.spore_mat(f"spore_m{i}", c, s))
        ob.append(bpy.data.objects.new(f"spore{i}", me))
    return palette("lib_isle_spore", ob)[0]
