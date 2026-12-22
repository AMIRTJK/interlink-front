"""Река: вода с мелководьем у берегов, валуны, галечник, коряги."""
from world import *
import nature_plants as pl
from nature_ground import Nodes, grid_mesh, put


def water_material():
    n = Nodes("river")
    ma = n.ma
    dep = n.at("depth")
    deep = n.mix((.012, .040, .036), (.018, .052, .044), n.noise(.02))
    bed = n.mix((.075, .070, .048), (.045, .055, .034), n.noise(.35, .35, .65))
    c = n.mix(bed, deep, n.rng(dep, .05, 1.25, 0, 1, True))
    n.L.new(c, n.b.inputs["Base Color"])
    n.b.inputs["Roughness"].default_value, n.b.inputs["IOR"].default_value = .035, 1.33
    # полосы ряби и затишья: без них вода выглядит пластиной
    calm = n.noise(.030, .38, .60, 4, vec=n.map((.32, 1.0, 1.0)))
    riff = ma("ADD", .16, ma("MULTIPLY", calm, .84))
    w1 = n.noise(1.0, None, det=3, vec=n.map((.42, 1.05, 1.0), rot=(0, 0, .12)))
    w2 = n.noise(3.6, None, det=3, vec=n.map((.55, 1.0, 1.0), rot=(0, 0, -.2)))
    b = n.bump(w1, .085, riff)
    b = n.bump(w2, .028, riff, b)
    n.L.new(b, n.b.inputs["Normal"])
    # у самого уреза вода прозрачна и видно мокрое дно
    tp, ms = n.N.new("ShaderNodeBsdfTransparent"), n.N.new("ShaderNodeMixShader")
    tp.inputs[0].default_value = (.72, .78, .70, 1)
    n.L.new(n.rng(dep, .0, .45, .72, 0, True), ms.inputs[0]); n.L.new(n.b.outputs[0], ms.inputs[1]); n.L.new(tp.outputs[0], ms.inputs[2])
    n.L.new(ms.outputs[0], n.out.inputs[0])
    return n.m


def water(C, cx0, cx1):
    if CULL[0] > 960:
        return
    x0 = math.floor((max(cx0, G0) - 110) / 8) * 8
    xs, ys = np.arange(x0, min(cx1 + 110, 945), 1.6), np.arange(12, 128, 1.1)
    X, Y = np.meshgrid(xs, ys)
    d = tr.WATER_Z - tr.height(X, Y)
    keep = (d[:-1, :-1] > -.6) | (d[1:, 1:] > -.6)
    o, use = grid_mesh("river", X, Y, np.full_like(X, tr.WATER_Z), water_material(), C, keep)
    put(o.data, "depth", d, use)


def stone_mat(objs):
    """Речной камень: сканы выцветаем до серого и темним у воды."""
    for m in {m for o in objs for m in o.data.materials if m}:
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        src = b.inputs["Base Color"].links[0].from_socket
        N, L = m.node_tree.nodes, m.node_tree.links
        hs, geo, sp, mr, mx = N.new("ShaderNodeHueSaturation"), N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeSeparateXYZ"), N.new("ShaderNodeMapRange"), N.new("ShaderNodeMix")
        hs.inputs["Saturation"].default_value, hs.inputs["Value"].default_value = .55, 1.15
        L.new(src, hs.inputs["Color"]); L.new(geo.outputs["Position"], sp.inputs[0]); L.new(sp.outputs[2], mr.inputs[0])
        for i, v in enumerate((-7.36, -7.05, .32, 1.0)):
            mr.inputs[i + 1].default_value = v
        mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"; mx.inputs[0].default_value = 1
        L.new(hs.outputs[0], mx.inputs[6]); L.new(mr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs["Base Color"])


def rocks(C, rng):
    lib = library("scan_rock", [("boulder_01", ["boulder_01_LOD2"]), ("namaqualand_boulders_01", ["namaqualand_boulders_01_a_LOD2", "namaqualand_boulders_01_b_LOD2"]),
                                ("moon_rock_03", ["moon_rock_03_LOD2", "moon_rock_03"])])
    obs = sorted(lib.objects, key=lambda o: o.name)
    for o in obs:
        o.modifiers.clear()
    stone_mat([o for o in obs if not o.name.startswith("moon")])
    base = np.array([1.0 / max(o.dimensions) for o in obs])
    P = []
    # валуны: редкие крупные и россыпи мелких у воды
    n = 2600
    x = rng.uniform(-430, 860, n)
    y = tr.river_c(x) + np.where(rng.random(n) < .4, -1, 1) * tr.river_w(x) * rng.normal(1.0, .13, n)
    s = .35 * (1 - rng.random(n)) ** -.62
    k = (tr.fbm(x / 30, y / 30, 3, 171) > .02)
    P.append(np.stack([x[k], y[k], np.clip(s[k], .3, 3.6)], -1))
    # галька на косах
    n = 26000
    x = rng.uniform(-430, 860, n)
    y = tr.river_c(x) + np.where(rng.random(n) < .4, -1, 1) * tr.river_w(x) * rng.uniform(.82, 1.35, n)
    z = tr.height(x, y)
    k = (z > tr.WATER_Z - .15) & (z < tr.WATER_Z + .95) & (tr.fbm(x / 14, y / 9, 3, 173) > -.05)
    P.append(np.stack([x[k], y[k], rng.uniform(.10, .42, k.sum())], -1))
    # осыпи под стенами уступов
    for b in tr.BUTTES:
        n = 900
        a = rng.uniform(np.pi * 1.0, np.pi * 2.0, n); r = rng.uniform(.98, 1.5, n)
        x, y = b[0] + b[2] * r * np.cos(a), b[1] + b[3] * r * np.sin(a)
        k = (x < 1380) & (tr.butte(x, y, *b)[1] < .3)
        P.append(np.stack([x[k], y[k], np.clip(1.5 * (1 - rng.random(k.sum())) ** -.55, 1.5, 11)], -1))
    x, y, s = np.concatenate(P).T
    n = len(x)
    idx = rng.integers(0, len(obs), n)
    sc = s * base[idx]
    scatter("rocks", np.stack([x, y, tr.height(x, y) - .12 * s], -1), np.stack([rng.normal(0, .3, n), rng.normal(0, .3, n), rng.uniform(0, 6.28, n)], -1),
            sc[:, None] * rng.uniform(.75, 1.25, (n, 3)), idx, lib, C)
    print("rocks", n)


def driftwood(C, rng):
    """Коряги и плавник: выбеленные стволы на косах, упавшие деревья в воде."""
    from nature_forest import mats
    M = mats()
    r0 = np.random.default_rng(14)
    out = []
    for i in range(4):
        S = pl.Soup(); pl.add_snag(S, r0, 7)
        for q in range(9):                                                            # вывернутый корень
            a = r0.uniform(0, 6.28); d = np.array([math.cos(a), math.sin(a), r0.uniform(-.6, .2)])
            S.limb([[0, 0, 0], d * .45, d * r0.uniform(.7, 1.2) + [0, 0, -.1]], [.09, .05, .012], 0, 4)
        out.append(S.obj(f"log{i}", [M["dead"]]))
    lib = pl.palette("lib_log", out)
    n = 230
    x = rng.uniform(-420, 840, n)
    y = tr.river_c(x) + np.where(rng.random(n) < .35, -1, 1) * tr.river_w(x) * rng.uniform(.86, 1.25, n)
    k = tr.fbm(x / 45, y / 45, 2, 181) > .0
    x, y = x[k], y[k]; n = len(x)
    z = np.maximum(tr.height(x, y), tr.WATER_Z) + .10
    scatter("logs", np.stack([x, y, z], -1), np.stack([np.full(n, np.pi / 2) + rng.normal(0, .06, n), 0 * x, rng.normal(np.pi / 2, .7, n)], -1), rng.uniform(.55, 1.35, n), rng.integers(0, 4, n), lib, C)


def build(C, cx0, cx1, rng):
    water(C, cx0, cx1)
    if CULL[0] < 2100:
        g = [np.random.default_rng(s) for s in rng.integers(0, 1 << 30, 3)]
        rocks(C, g[0])
        driftwood(C, g[1])
