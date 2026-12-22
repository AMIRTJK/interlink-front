"""Растения, собранные геометрией: ели, лиственные кроны, трава, осока, сухостой. Без прозрачных карт — быстрый рендер."""
from world import *

UP = np.array([0., 0., 1.])


def raw_mesh(name, v, tri, mats, nor=None, tip=None, mi=None, smooth=True):
    """Сетка из массивов: треугольники, атрибут tip (0 у ствола, 1 на концах), готовые нормали вершин."""
    v, tri = np.asarray(v, np.float32), np.asarray(tri, np.int32)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel())
    me.loops.add(tri.size); me.loops.foreach_set("vertex_index", tri.ravel())
    me.polygons.add(len(tri)); me.polygons.foreach_set("loop_start", np.arange(len(tri), dtype=np.int32) * tri.shape[1])
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.full(len(tri), smooth, bool))
    for m in mats:
        me.materials.append(m)
    if mi is not None:
        me.polygons.foreach_set("material_index", np.asarray(mi, np.int32))
    if tip is not None:
        me.attributes.new("tip", "FLOAT", "POINT").data.foreach_set("value", np.asarray(tip, np.float32))
    if nor is not None:
        me.normals_split_custom_set_from_vertices(np.asarray(nor, np.float32))
    return bpy.data.objects.new(name, me)


def palette(name, objs):
    """Скрытая коллекция-палитра из готовых объектов; имена получают номер, чтобы алфавитный порядок совпал с порядком списка."""
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    for i, o in enumerate(objs):
        o.name = f"{name}_{i:03d}"
        c.objects.link(o)
    bpy.context.view_layer.layer_collection.children[c.name].exclude = True
    return c


class Soup:
    """Накопитель треугольников с атрибутами."""

    def __init__(self):
        self.v, self.n, self.t, self.f, self.m, self.k = [], [], [], [], [], 0

    def add(self, v, n, tip, f, m=0):
        v = np.asarray(v, float).reshape(-1, 3)
        self.v.append(v); self.n.append(np.broadcast_to(n, v.shape)); self.t.append(np.broadcast_to(tip, len(v)))
        f = np.asarray(f).reshape(-1, 3) + self.k
        self.f.append(f); self.m.append(np.full(len(f), m)); self.k += len(v)

    def tris(self, a, b, c, n, ta, tb, tc, m=0):
        """Независимые треугольники a, b, c (N×3) с общей нормалью n на каждый."""
        N = len(a)
        self.add(np.stack([a, b, c], 1), np.repeat(n, 3, 0), np.stack([np.broadcast_to(ta, N), np.broadcast_to(tb, N), np.broadcast_to(tc, N)], 1).ravel(), np.arange(3 * N), m)

    def limb(self, p, r, m=0, seg=6, tip=0.0):
        """Коническая ветка по точкам p с радиусами r."""
        p, r = np.asarray(p, float), np.asarray(r, float)
        d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
        a = np.cross(d, [.31, .95, .07]); a /= np.linalg.norm(a, axis=1)[:, None] + 1e-9
        b = np.cross(d, a)
        q = np.linspace(0, 2 * np.pi, seg, endpoint=False)
        ring = a[:, None] * np.cos(q)[None, :, None] + b[:, None] * np.sin(q)[None, :, None]
        i, j = np.meshgrid(np.arange(len(p) - 1), np.arange(seg), indexing="ij")
        k = (j + 1) % seg
        A, B, C_, D = i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j
        self.add((p[:, None] + ring * r[:, None, None]).reshape(-1, 3), ring.reshape(-1, 3), tip, np.stack([A, B, C_, A, C_, D], -1), m)

    def obj(self, name, mats):
        n = np.concatenate(self.n)
        n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)
        return raw_mesh(name, np.concatenate(self.v), np.concatenate(self.f), mats, n, np.concatenate(self.t), np.concatenate(self.m))


# ---------- материалы ----------
def foliage(name, dark, light, var=.10, hue=.03, trans=.0, tcol=None, spec=.25, rough=.65):
    """Листва: тёмная внутри кроны, светлая на концах; у каждого экземпляра свой оттенок."""
    m, nt, b, out = new_mat(name)
    N, L = nt.nodes, nt.links
    at, oi = N.new("ShaderNodeAttribute"), N.new("ShaderNodeObjectInfo")
    at.attribute_name = "tip"
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
    mx.inputs[6].default_value, mx.inputs[7].default_value = (*dark, 1), (*light, 1)
    L.new(at.outputs["Fac"], mx.inputs[0])
    hs = N.new("ShaderNodeHueSaturation")
    # оттенок — от места, а не от номера экземпляра: номера у кусков рендера разные, и на стыке кусты меняли цвет
    wn = N.new("ShaderNodeTexWhiteNoise"); wn.noise_dimensions = "3D"; L.new(oi.outputs["Location"], wn.inputs["Vector"])
    sp = N.new("ShaderNodeSeparateColor"); L.new(wn.outputs["Color"], sp.inputs[0])
    for i, (sock, lo, hi) in enumerate((("Hue", .5 - hue, .5 + hue * .6), ("Saturation", 1 - 1.6 * var, 1 + var), ("Value", 1 - 2.2 * var, 1 + 2.6 * var))):
        r = N.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = lo, hi
        L.new(sp.outputs[i], r.inputs[0]); L.new(r.outputs[0], hs.inputs[sock])
    L.new(mx.outputs[2], hs.inputs["Color"]); L.new(hs.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = rough, spec
    if trans:
        tl, ms = N.new("ShaderNodeBsdfTranslucent"), N.new("ShaderNodeMixShader")
        g = N.new("ShaderNodeMix"); g.data_type, g.blend_type = "RGBA", "MULTIPLY"; g.inputs[0].default_value = 1
        L.new(hs.outputs[0], g.inputs[6]); g.inputs[7].default_value = (*(tcol or (1.5, 1.6, .7)), 1)
        L.new(g.outputs[2], tl.inputs[0])
        ms.inputs[0].default_value = trans
        L.new(b.outputs[0], ms.inputs[1]); L.new(tl.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], out.inputs[0])
    return m


def bark(name, col, rough=.9):
    return principled(name, col, rough, noise=(3.0, .05))


def vary_model(objs, var=.12, hue=.03, sat=1.0, val=1.0):
    """Подмешивает в материалы скана случайный оттенок экземпляра."""
    for m in {m for o in objs for m in o.data.materials if m}:
        nt = m.node_tree
        b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not b or not b.inputs["Base Color"].links or m.get("varied"):
            continue
        src = b.inputs["Base Color"].links[0].from_socket
        oi, wn, sp, hs = (nt.nodes.new(k) for k in ("ShaderNodeObjectInfo", "ShaderNodeTexWhiteNoise", "ShaderNodeSeparateColor", "ShaderNodeHueSaturation"))
        wn.noise_dimensions = "3D"
        nt.links.new(oi.outputs["Location"], wn.inputs["Vector"]); nt.links.new(wn.outputs["Color"], sp.inputs[0])
        for i, (sock, lo, hi) in enumerate((("Hue", .5 - hue, .5 + hue * .5), ("Saturation", sat - var, sat + var), ("Value", val * (1 - 2 * var), val * (1 + 2 * var)))):
            r = nt.nodes.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = lo, hi
            nt.links.new(sp.outputs[i], r.inputs[0]); nt.links.new(r.outputs[0], hs.inputs[sock])
        nt.links.new(src, hs.inputs["Color"]); nt.links.new(hs.outputs[0], b.inputs["Base Color"])
        m["varied"] = 1


# ---------- ели ----------
def add_spruce(S, rng, h, R, whorls, per, nf, at=(0, 0, 0), sink=.6, bare=.05, trunk=True, thin=0.0):
    """Ель: мутовки поникающих лап, каждая лапа — веер свисающих треугольных веточек."""
    at = np.asarray(at, float)
    lean = rng.normal(0, .012, 2) * h
    axis = lambda z: at + np.stack([lean[0] * (z / h) ** 2, lean[1] * (z / h) ** 2, z], -1)
    if trunk:
        z = np.linspace(-sink, h * .97, 7)
        S.limb(axis(z), np.interp(z, [-sink, 0, h], [h * .013, h * .011, .01]), 1, 6 if nf > 3 else 3)
    t = bare + (1 - bare) * (np.arange(whorls * per) // per + rng.uniform(-.45, .45, whorls * per)) / whorls
    t = np.clip(t, bare, .985)
    keep = rng.random(len(t)) > thin
    t = t[keep]
    n = len(t)
    az = rng.uniform(0, 2 * np.pi, n)
    lop = 1 + .22 * np.cos(az - rng.uniform(0, 6.28))                                 # ветер и соседи делают крону однобокой
    L = R * ((1 - t) ** .80 * .93 + .07) * rng.uniform(.62, 1.18, n) * lop * np.minimum(1, .55 + 3 * t)
    rad = np.stack([np.cos(az), np.sin(az), 0 * az], -1)
    sid = np.stack([-np.sin(az), np.cos(az), 0 * az], -1)
    base = axis(t * h)
    rise, drop = np.interp(t, [0, .6, 1], [-.02, .16, .75]), np.interp(t, [0, .5, 1], [.55, .42, .15]) * rng.uniform(.8, 1.2, n)
    P = lambda s: base + rad * (s * L)[:, None] + UP * (L * (rise * s - drop * s * s))[:, None]
    nrm = rad * .75 + UP * .62
    for i in range(nf):
        s0, s1 = i / nf * .92 + .06, (i + 1.15) / nf * .92 + .08
        a, b = P(s0), P(min(s1, 1.0))
        w = L * np.interp(s0, [0, .25, 1], [.20, .40, .10]) * rng.uniform(.75, 1.25, n)
        for sg in (-1, 1):
            sw = w * rng.uniform(.8, 1.2, n)
            c = P(min(s0 + .22, 1.0)) + sid * (sg * sw)[:, None] - UP * (sw * rng.uniform(.35, .75, n))[:, None]
            S.tris(a, b, c, nrm + sid * sg * .45, .25 + .4 * s0, .45 + .4 * s0, .95)
        if nf > 2:                                                                   # бахрома под лапой закрывает просветы сбоку
            c = P(min(s0 + .15, 1.0)) - UP * (w * rng.uniform(.5, .95, n))[:, None] + sid * (w * rng.uniform(-.25, .25, n))[:, None]
            S.tris(a, b, c, nrm - UP * .5, .1 + .3 * s0, .25 + .3 * s0, .55)
    top = axis(np.array([h * .93, h * 1.02]))
    q = np.linspace(0, 2 * np.pi, 4)[:3]
    ring = top[0] + np.stack([np.cos(q), np.sin(q), 0 * q], -1) * R * .07
    S.tris(ring, np.roll(ring, -1, 0), np.repeat(top[1:], 3, 0), np.stack([np.cos(q), np.sin(q), .5 + 0 * q], -1), .5, .5, .9)


def add_snag(S, rng, h, at=(0, 0, 0), m=0):
    """Сухостой: голый ствол с обломанными сучьями."""
    at = np.asarray(at, float)
    z = np.linspace(-.5, h, 9)
    c = np.stack([rng.normal(0, .02, 9).cumsum() * h * .12, rng.normal(0, .02, 9).cumsum() * h * .12, z], -1) + at
    S.limb(c, np.interp(z, [-.5, 0, h], [h * .018, h * .015, h * .003]), m, 6)
    for _ in range(int(h * 1.8)):
        zz = rng.uniform(.18, .96) * h
        a, L = rng.uniform(0, 6.28), rng.uniform(.25, 1.0) * h * .13 * (1.15 - zz / h)
        p0 = np.array([np.interp(zz, z, c[:, 0]), np.interp(zz, z, c[:, 1]), zz + at[2]])
        d = np.array([np.cos(a), np.sin(a), rng.uniform(-.35, .25)])
        S.limb([p0, p0 + d * L * .6, p0 + d * L + np.array([0, 0, -.12 * L])], [h * .0035, h * .002, h * .0008], m, 3)


# ---------- лиственные деревья ----------
def add_broad(S, rng, h, w, clumps, leaves, leaf, shape="round", at=(0, 0, 0), crown=None):
    """Лиственная крона: скелет ветвей, на концах — облачка листьев неправильной формы."""
    at = np.asarray(at, float)
    th = h * (crown or (.24 if shape == "round" else .12))
    slim = shape != "round"
    z = np.linspace(-.5, h * .8, 8)
    wob = np.stack([rng.normal(0, .015, 8).cumsum() * h * .3, rng.normal(0, .015, 8).cumsum() * h * .3, z], -1) + at
    S.limb(wob, np.interp(z, [-.5, 0, .5, h * .8], [h * .040, h * .030, h * .024, h * .004]), 1, 8)
    k = 0
    while k < clumps:
        u = rng.random()
        zz = th + (h - th) * ((k + u) / clumps if slim else u ** .85)                 # у тополя ветви стоят ровно по всей высоте
        q = (zz - th) / (h - th)
        prof = np.sqrt(max(1 - (2 * q - .78) ** 2 / 1.65, .02)) if shape == "round" else np.interp(q, [0, .25, .7, 1], [.55, 1, .75, .12])
        a, r = rng.uniform(0, 6.28), w / 2 * prof * np.sqrt(rng.uniform(.12, 1))
        c = at + [r * np.cos(a), r * np.sin(a), zz]
        rc = w * rng.uniform(.13, .23) * (1.25 if slim else 1)
        i = min(int(np.interp(zz - r * .8, z, range(8))), 6)
        S.limb([wob[max(i, 1)], (wob[max(i, 1)] + c) / 2 + [0, 0, -.05 * r], c], [h * .009, h * .005, h * .002], 1, 4)
        n = leaves
        d = rng.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
        rr = rc * rng.random(n) ** .38 * (1 + .35 * np.sin(3 * d[:, 0] + k) * np.sin(4 * d[:, 1] + 2 * k))
        p = c + d * rr[:, None] * ([1.0, 1.0, 2.6] if slim else [1.15, 1.15, .78])
        out = p - (at + [0, 0, th + (h - th) * .42]); out /= np.linalg.norm(out, axis=1)[:, None] + 1e-9
        nn = d * .55 + out * .8 + rng.normal(0, .35, (n, 3)) + UP * .25
        nn /= np.linalg.norm(nn, axis=1)[:, None]
        e = np.cross(nn, rng.normal(0, 1, (n, 3))); e /= np.linalg.norm(e, axis=1)[:, None] + 1e-9
        g = np.cross(nn, e)
        s = leaf * rng.uniform(.6, 1.4, n)[:, None]
        tip = np.clip(.15 + .75 * (rr / rc) * (.55 + .45 * d[:, 2]) + .25 * out[:, 2], 0, 1)
        S.tris(p - e * s * .5, p + e * s * .5, p + g * s, nn, tip, tip, tip)
        S.tris(p + e * s * .5, p - e * s * .5, p - g * s * .8, nn, tip, tip, tip)
        k += 1


# ---------- трава ----------
def add_tufts(S, rng, n, size, h, blades, w, spread=.10, seg=2, lean=.35, dens=None, m=0):
    """n кочек на площадке size×size; у каждой свой наклон и высота. Кончики светлее — это сухие метёлки."""
    x, y = rng.uniform(-size / 2, size / 2, n), rng.uniform(-size / 2, size / 2, n)
    if dens is not None:
        k = rng.random(n) < dens(x, y); x, y = x[k], y[k]; n = len(x)
    hh = h * rng.uniform(.45, 1.25, n) * (1 + .35 * np.sin(x * 1.7 + 1) * np.sin(y * 1.3))
    N = n * blades
    i = np.repeat(np.arange(n), blades)
    a, r = rng.uniform(0, 6.28, N), spread * np.sqrt(rng.random(N))
    p = np.stack([x[i] + r * np.cos(a), y[i] + r * np.sin(a), 0 * a - .04], -1)
    b = a + rng.normal(0, .7, N)
    d = np.stack([np.cos(b), np.sin(b), 0 * b], -1)
    H = hh[i] * rng.uniform(.5, 1.1, N)
    ln = lean * rng.uniform(.2, 1.6, N) * H
    f = rng.uniform(0, np.pi, N)
    side = np.stack([np.cos(f), np.sin(f), 0 * f], -1) * (w * rng.uniform(.6, 1.4, N))[:, None]
    q = lambda s: p + d * (ln * s * s)[:, None] + UP * (H * s * (1 - .12 * s))[:, None]
    nor = d * .35 + UP * .9
    for j in range(seg):
        s0, s1 = j / seg, (j + 1) / seg
        w0, w1 = 1 - .75 * s0, 1 - .75 * s1
        S.tris(q(s0) - side * w0, q(s0) + side * w0, q(s1) + side * w1, nor, s0, s0, s1, m)
        S.tris(q(s0) - side * w0, q(s1) + side * w1, q(s1) - side * w1, nor, s0, s1, s1, m)
