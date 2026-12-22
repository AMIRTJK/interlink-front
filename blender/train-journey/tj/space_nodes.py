"""Короткая запись шейдеров для космоса и общая модель атмосферы планеты."""
from world import *


class Nodes:
    def __init__(self, name):
        self.mat, nt, b, self.out = new_mat(name)
        self.N, self.L, self.b = nt.nodes, nt.links, b
        self.mat["nohaze"] = 1
        self.mat.cycles.emission_sampling = "NONE"          # иначе каждый треугольник планеты считается лампой

    def new(self, kind, **props):
        n = self.N.new("ShaderNode" + kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def put(self, sock, v):
        if v is None:
            return
        if isinstance(v, bpy.types.NodeSocket):
            self.L.new(v, sock)
        elif isinstance(v, (tuple, list, Vector)):
            sock.default_value = tuple(v) + ((1,) if len(sock.default_value) == 4 and len(v) == 3 else ())
        else:
            sock.default_value = v if not hasattr(sock.default_value, "__len__") else (v,) * len(sock.default_value)

    def m(self, op, *a, clamp=False):
        n = self.new("Math", operation=op, use_clamp=clamp)
        for i, x in enumerate(a):
            self.put(n.inputs[i], x)
        return n.outputs[0]

    def v(self, op, *a):
        n = self.new("VectorMath", operation=op)
        for i, x in enumerate(a):
            self.put(n.inputs["Scale"] if op == "SCALE" and i == 1 else n.inputs[i], x)
        return n.outputs["Value"] if op in {"DOT_PRODUCT", "LENGTH", "DISTANCE"} else n.outputs[0]

    def rng(self, x, a, b, c=0.0, d=1.0, smooth=False):
        n = self.new("MapRange")
        if smooth:
            n.interpolation_type = "SMOOTHSTEP"
        for i, q in enumerate((x, a, b, c, d)):
            self.put(n.inputs[i], q)
        return n.outputs[0]

    def mix(self, f, a, b):
        n = self.new("Mix", data_type="RGBA")
        self.put(n.inputs[0], f); self.put(n.inputs[6], a); self.put(n.inputs[7], b)
        return n.outputs[2]

    def xyz(self, v):
        n = self.new("SeparateXYZ"); self.L.new(v, n.inputs[0])
        return n.outputs

    def noise(self, vec, scale, detail=6, rough=.5, dist=0.0):
        n = self.new("TexNoise")
        self.put(n.inputs["Vector"], vec)
        for k, q in (("Scale", scale), ("Detail", detail), ("Roughness", rough), ("Distortion", dist)):
            n.inputs[k].default_value = q
        return n.outputs[0]

    def img(self, im, vec=None, interp="Linear", ext="EXTEND"):
        n = self.new("TexImage", image=im, interpolation=interp, extension=ext)
        self.put(n.inputs[0], vec)
        return n

    def emit(self, color, strength=1.0):
        n = self.new("Emission")
        self.put(n.inputs[0], color); self.put(n.inputs[1], strength)
        return n.outputs[0]

    def clear(self, color=(1, 1, 1)):
        n = self.new("BsdfTransparent"); self.put(n.inputs[0], color)
        return n.outputs[0]

    def blend(self, f, a, b):
        n = self.new("MixShader")
        self.put(n.inputs[0], f); self.L.new(a, n.inputs[1]); self.L.new(b, n.inputs[2])
        return n.outputs[0]

    def plus(self, a, b):
        n = self.new("AddShader"); self.L.new(a, n.inputs[0]); self.L.new(b, n.inputs[1])
        return n.outputs[0]

    def done(self, shader):
        self.L.new(shader, self.out.inputs[0])
        return self.mat


def float_image(name, a):
    """Массив (H, W, 3|4), строка 0 — верх, в картинку Blender без цветовых преобразований."""
    a = np.asarray(a, np.float32)
    px = np.ones((*a.shape[:2], 4), np.float32)
    px[..., :a.shape[2]] = a
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], float_buffer=True, alpha=True)
    im.colorspace_settings.name = "Linear Rec.709"
    im.alpha_mode = "CHANNEL_PACKED"
    im.pixels.foreach_set(px[::-1].ravel())
    im.update(); im.pack()
    return im


def quiet(o, shadow=False):
    """Тело видно камере и в отражениях, но не подсвечивает сцену."""
    o.visible_diffuse = o.visible_volume_scatter = False
    o.visible_shadow = shadow
    return o


def fast_mesh(name, v, f, mat, C, uv=None, attrs=None, smooth=True):
    """Сетка из массивов: v (N, 3), f (M, k); uv и attrs — по вершинам."""
    v, f = np.asarray(v, np.float32), np.asarray(f, np.int32)
    me = bpy.data.meshes.new(name)
    k = f.shape[1]
    me.vertices.add(len(v)); me.loops.add(f.size); me.polygons.add(len(f))
    me.vertices.foreach_set("co", v.ravel())
    me.loops.foreach_set("vertex_index", f.ravel())
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.full(len(f), smooth))
    if uv is not None:
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.asarray(uv, np.float32)[f.ravel()].ravel())
    for n, a in (attrs or {}).items():
        me.attributes.new(n, "FLOAT", "POINT").data.foreach_set("value", np.asarray(a, np.float32).ravel())
    me.update(calc_edges=True)
    me.materials.append(mat)
    return add(bpy.data.objects.new(name, me), C)


def grid_faces(h, w):
    i = np.arange(h * w).reshape(h, w)
    return np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)


def shell_mesh(name, R, mat, C, nu=360, nv=180):
    """Замкнутая сфера из массивов: bmesh строит такую же десятки секунд."""
    la, lo = np.meshgrid(np.linspace(math.pi / 2, -math.pi / 2, nv + 1), np.linspace(-math.pi, math.pi, nu, endpoint=False), indexing="ij")
    v = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1).reshape(-1, 3) * R
    i = np.arange((nv + 1) * nu).reshape(nv + 1, nu)
    j = np.roll(i, -1, 1)
    return fast_mesh(name, v, np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4), mat, C)


def atmosphere(name, C, R, H, tau, light, gain, color=(1, 1, 1), top=1.02, warm=.5, ground=1.0, absorb=True):
    """Воздух одной оболочкой: дымка над диском и свечение за краем считаются по одной формуле толщины вдоль луча.

    H — высота, на которой плотность падает в e раз; tau — толщина по вертикали для красного, зелёного, синего.
    """
    g = Nodes(name)
    m, v = g.m, g.v
    tc, geo = g.new("TexCoord"), g.new("NewGeometry")
    def local(vec):                                          # сплюснутая планета в своих осях — снова шар
        n = g.new("VectorTransform", vector_type="VECTOR", convert_from="WORLD", convert_to="OBJECT")
        g.put(n.inputs[0], vec)
        return v("NORMALIZE", n.outputs[0])
    P, I, sun_ = tc.outputs["Object"], local(geo.outputs["Incoming"]), local(tuple(light))
    tca = v("DOT_PRODUCT", P, I)
    b2 = m("SUBTRACT", v("DOT_PRODUCT", P, P), m("MULTIPLY", tca, tca))
    under = m("SUBTRACT", R * R, b2)                         # >0 — луч упирается в планету
    half = m("SQRT", m("MAXIMUM", under, 0.0))
    Q = v("SUBTRACT", P, v("SCALE", I, m("SUBTRACT", tca, half)))
    alt = m("MAXIMUM", m("SUBTRACT", v("LENGTH", Q), R), 0.0)
    horizon = math.sqrt(math.pi * R / (2 * H))
    hit = m("MULTIPLY", m("DIVIDE", 1.0, m("ADD", m("DIVIDE", half, R), 1 / horizon)), ground)
    miss = m("MULTIPLY", 2 * horizon, m("EXPONENT", m("DIVIDE", alt, -H)))
    col = m("ADD", m("MULTIPLY", hit, m("GREATER_THAN", under, 0.0)), m("MULTIPLY", miss, m("LESS_THAN", under, 0.0)))
    mu = v("DOT_PRODUCT", v("NORMALIZE", Q), sun_)
    day = g.rng(mu, -.10, .16, smooth=True)
    air = m("DIVIDE", warm, m("ADD", m("MAXIMUM", mu, 0.0), .07))   # длинный путь у терминатора съедает синее
    T, S = g.new("CombineXYZ"), g.new("CombineXYZ")
    for i in range(3):
        t = m("EXPONENT", m("MULTIPLY", col, -tau[i]))
        s = m("MULTIPLY", m("SUBTRACT", 1.0, t), m("EXPONENT", m("MULTIPLY", air, -tau[i])))
        g.L.new(t, T.inputs[i]); g.L.new(m("MULTIPLY", s, color[i]), S.inputs[i])
    sh = g.plus(g.emit(S.outputs[0], m("MULTIPLY", day, gain)), g.clear(T.outputs[0] if absorb else (1, 1, 1)))
    o = shell_mesh(name, R * top, g.done(g.blend(geo.outputs["Backfacing"], sh, g.clear())), C)
    quiet(o)
    o.visible_glossy = o.visible_transmission = False
    return o
