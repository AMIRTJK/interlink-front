"""Материалы лагуны: мокрый камень с мхом, листва, вода, водопады, туман, кристаллы, споры."""
from world import *

MIST = (.058, .078, .108)                                    # лунный туман у воды: сталь, без сиреневого
TEAL = (.16, .46, .52)
WARM = (1.0, .55, .24)


class Nodes:
    """Короткая запись графа материала."""

    def __init__(self, name):
        self.m, self.nt, self.b, self.out = new_mat(name)
        self.N, self.L = self.nt.nodes, self.nt.links
        self.geo = self.N.new("ShaderNodeNewGeometry")
        self.pos = self.geo.outputs["Position"]

    def put(self, sock, v):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v, 1) if len(v) == 3 and len(sock.default_value) == 4 else v
        elif v is not None: self.L.new(v, sock)

    def ma(self, op, a, b=None, c=None, clamp=False):
        n = self.N.new("ShaderNodeMath"); n.operation, n.use_clamp = op, clamp
        for i, x in enumerate((a, b, c)):
            self.put(n.inputs[i], x)
        return n.outputs[0]

    def vm(self, op, a, b=None):
        n = self.N.new("ShaderNodeVectorMath"); n.operation = op
        self.put(n.inputs[0], a); self.put(n.inputs[1], b)
        return n.outputs["Value"] if op in ("LENGTH", "DOT_PRODUCT", "DISTANCE") else n.outputs[0]

    def xyz(self, v):
        n = self.N.new("ShaderNodeSeparateXYZ"); self.L.new(v, n.inputs[0])
        return n.outputs

    def drift(self, v, src=None):
        """Координата, которая уезжает со скоростью v (м/с): рисунок течёт, а материал от кадра к кадру не меняется.
        Время берётся из места камеры: поезд идёт с постоянной скоростью, поэтому x / V и есть часы."""
        vt = self.N.new("ShaderNodeVectorTransform"); vt.vector_type, vt.convert_from, vt.convert_to = "POINT", "CAMERA", "WORLD"
        vt.inputs[0].default_value = (0, 0, 0)
        t = self.ma("DIVIDE", self.ma("SUBTRACT", self.xyz(vt.outputs[0])[0], 2700.0), V)
        sc = self.N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"
        sc.inputs[0].default_value = v; self.L.new(t, sc.inputs["Scale"])
        return self.vm("SUBTRACT", src or self.pos, sc.outputs[0])

    def noise(self, scale, stretch=(1, 1, 1), det=4, src=None, dist=0.0, rough=.5, off=(0, 0, 0)):
        mp = self.N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; mp.inputs["Location"].default_value = off
        self.L.new(src or self.pos, mp.inputs[0])
        n = self.N.new("ShaderNodeTexNoise")
        for k, v in (("Scale", scale), ("Detail", det), ("Distortion", dist), ("Roughness", rough)):
            n.inputs[k].default_value = v
        self.L.new(mp.outputs[0], n.inputs["Vector"])
        return n.outputs[0]

    def ramp(self, x, a, b, lo=0.0, hi=1.0, smooth=True):
        n = self.N.new("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP" if smooth else "LINEAR"
        for i, v in enumerate((x, a, b, lo, hi)):
            self.put(n.inputs[i], v)
        return n.outputs[0]

    def mix(self, a, b, f, mode="MIX"):
        n = self.N.new("ShaderNodeMix"); n.data_type, n.blend_type = "RGBA", mode
        self.put(n.inputs[0], f); self.put(n.inputs[6], a); self.put(n.inputs[7], b)
        return n.outputs[2]

    def img(self, path, color=True, box=0.0, size=1.0):
        t = self.N.new("ShaderNodeTexImage"); t.image = path if isinstance(path, bpy.types.Image) else load_img(path, color)
        if box:
            mp = self.N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / size,) * 3
            self.L.new(self.pos, mp.inputs[0]); self.L.new(mp.outputs[0], t.inputs[0])
            t.projection, t.projection_blend = "BOX", box
        return t.outputs[0]

    def hsv(self, c, sat, val):
        n = self.N.new("ShaderNodeHueSaturation"); self.put(n.inputs["Color"], c); self.put(n.inputs["Saturation"], sat); self.put(n.inputs["Value"], val)
        return n.outputs[0]

    def node(self, kind, *ins, **kw):
        n = self.N.new(kind)
        for i, v in enumerate(ins):
            self.put(n.inputs[i], v)
        for k, v in kw.items():
            self.put(n.inputs[k.replace("_", " ")], v)
        return n.outputs[0]

    def haze(self, sh):
        """Общая дымка сцены; нужна вручную там, где есть прозрачность."""
        g = bpy.data.node_groups.get("Haze")
        if not g:
            return sh
        n = self.N.new("ShaderNodeGroup"); n.node_tree = g; self.L.new(sh, n.inputs[0])
        return n.outputs[0]

    def air(self, gain=1.0):
        """Цвет дымки текущего момента: туман темнеет вместе с небом, а не светится постоянным цветом."""
        g = bpy.data.node_groups.get("Haze")
        if not g:
            return MIST
        if "Color" not in g.interface.items_tree:
            g.interface.new_socket("Color", in_out="OUTPUT", socket_type="NodeSocketColor")
            mx = next(q for q in g.nodes if q.type == "MIX")
            g.links.new(mx.outputs[2], next(q for q in g.nodes if q.type == "GROUP_OUTPUT").inputs["Color"])
        n = self.N.new("ShaderNodeGroup"); n.node_tree = g
        return self.mix(n.outputs["Color"], (gain, gain, gain), 1.0, "MULTIPLY")

    def mist(self, sh, k=1.0, h=9.0, far=420.0):
        """Туман, лежащий на воде: гуще внизу и вдали, рваный по площади."""
        z = self.xyz(self.pos)[2]
        d = self.N.new("ShaderNodeCameraData").outputs["View Distance"]
        low = self.ma("EXPONENT", self.ma("MULTIPLY", self.ma("MAXIMUM", self.ma("ADD", z, 7), 0), -1 / h))
        dd = self.ma("SUBTRACT", 1, self.ma("EXPONENT", self.ma("MULTIPLY", self.ma("MAXIMUM", self.ma("SUBTRACT", d, 110), 0), -1 / far)))
        n = self.ramp(self.noise(.0052, (1, 1.6, 2.5), 4), .34, .66, .25, 1.0)
        f = self.ma("MULTIPLY", self.ma("MULTIPLY", self.ma("MULTIPLY", low, dd), n), k, clamp=True)
        lp = self.N.new("ShaderNodeLightPath")
        f = self.ma("MULTIPLY", f, self.ma("MAXIMUM", lp.outputs["Is Camera Ray"], lp.outputs["Is Glossy Ray"]))
        return self.node("ShaderNodeMixShader", f, sh, self.node("ShaderNodeEmission", self.air(1.05), 1.0))

    def finish(self, sh, alpha=None):
        if alpha is not None:
            sh = self.node("ShaderNodeMixShader", alpha, self.node("ShaderNodeBsdfTransparent"), self.haze(sh))
            self.m["nohaze"] = 1
        self.L.new(sh, self.out.inputs[0])
        return self.m


def rock_base(n, col, rough, normal, mossy=1.0):
    """Общая отделка камня: холодный тон, потёки, мох на полках, мокрая кромка у воды."""
    c = n.hsv(col, .34, 1.35)
    c = n.mix(c, (.66, .74, .84), 1.0, "MULTIPLY")
    c = n.mix(c, (0, 0, 0), n.ramp(n.noise(.045, det=5), .30, .70, .50, .0))
    wet = n.ramp(n.noise(.16, (1, 1, .10), 5), .47, .66)     # вертикальные потёки
    c = n.mix(c, (.30, .34, .36), n.ma("MULTIPLY", wet, .75), "MULTIPLY")
    z = n.xyz(n.pos)[2]
    shore = n.ramp(z, -6.7, -5.2, 1.0, 0.0)
    c = n.mix(c, (.28, .33, .34), shore, "MULTIPLY")
    up = n.xyz(n.geo.outputs["Normal"])[2]
    mo = n.ramp(n.ma("ADD", up, n.ma("MULTIPLY", n.ma("SUBTRACT", n.noise(.21, det=6), .5), 1.7)), .34, .72)
    mo = n.ma("MULTIPLY", n.ma("MULTIPLY", mo, mossy), n.ma("SUBTRACT", 1, shore))
    green = n.mix((.017, .034, .024), (.050, .072, .038), n.noise(.9, det=6))
    c = n.mix(c, green, mo)
    n.put(n.b.inputs["Base Color"], c)
    r = n.ma("MULTIPLY", rough, n.ma("SUBTRACT", 1, n.ma("MULTIPLY", n.ma("MAXIMUM", wet, shore), .55)))
    n.put(n.b.inputs["Roughness"], n.mix(r, (.95, .95, .95), mo))
    n.put(n.b.inputs["Normal"], normal)
    n.b.inputs["Specular IOR Level"].default_value = .4
    return n.finish(n.mist(n.b.outputs[0]))


def rock_scan(model):
    n = Nodes("isle_" + model)
    d = os.path.join(ASSETS, "textures", model)
    nm = n.N.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 1.0
    n.L.new(n.img(d + "/nor_gl.jpg", False), nm.inputs["Color"])
    return rock_base(n, n.img(d + "/Diffuse.jpg"), n.img(d + "/Rough.jpg", False), nm.outputs[0])


def rock_core():
    n = Nodes("isle_core")
    d = os.path.join(ASSETS, "textures", "rock_face_03")
    bu = n.node("ShaderNodeBump", Strength=1.0, Distance=1.1, Height=n.img(d + "/Displacement.jpg", False, .3, 21))
    return rock_base(n, n.hsv(n.img(d + "/Diffuse.jpg", True, .3, 21), 1, .8), n.img(d + "/Rough.jpg", False, .3, 21), bu, 1.3)


def rock_set():
    return [rock_core(), rock_scan("rock_face_01"), rock_scan("rock_face_02")]


def boulder(model):
    n = Nodes("isle_" + model)
    d = os.path.join(ASSETS, "textures", model)
    nm = n.N.new("ShaderNodeNormalMap"); n.L.new(n.img(d + "/nor_gl.jpg", False), nm.inputs["Color"])
    return rock_base(n, n.img(d + "/Diffuse.jpg"), n.img(d + "/Rough.jpg", False), nm.outputs[0])


def by_place(n):
    """Случайное число от места экземпляра. Номер экземпляра не годится: у кусков рендера он разный, и на стыке кусты меняли оттенок."""
    w = n.N.new("ShaderNodeTexWhiteNoise"); w.noise_dimensions = "3D"
    n.L.new(n.N.new("ShaderNodeObjectInfo").outputs["Location"], w.inputs["Vector"])
    return w.outputs["Value"]


def foliage(src, name, tint, val=1.0, glow=0.0, share=.2):
    """Листва по скану: матовая с просветом; у малой доли деревьев пятна листвы слабо светятся."""
    im = {k: next((q.image for q in src.node_tree.nodes if q.type == "TEX_IMAGE" and q.image and k in q.image.name.lower()), None) for k in ("diff", "alpha")}
    n = Nodes(name)
    rnd = by_place(n)
    c = n.hsv(n.img(im["diff"]), .62, n.ramp(rnd, 0, 1, 1.0 * val, 2.0 * val, False))
    c = n.mix(c, tint, 1.0, "MULTIPLY")
    c = n.mix(c, (.75, .95, 1.1), n.ramp(n.noise(.35, det=3), .35, .65, .6, 0), "MULTIPLY")
    df, tl = n.node("ShaderNodeBsdfDiffuse", c), n.node("ShaderNodeBsdfTranslucent", n.hsv(c, 1.1, 1.3))
    gl = n.node("ShaderNodeBsdfGlossy", (.6, .7, .8), .42)
    sh = n.node("ShaderNodeMixShader", .06, n.node("ShaderNodeMixShader", .38, df, tl), gl)
    if glow:
        k = n.ramp(n.noise(1.5, det=2), .54, .72)
        on = n.ma("LESS_THAN", n.ma("FRACT", n.ma("MULTIPLY", rnd, 7.31)), share)
        em = n.node("ShaderNodeEmission", TEAL, n.ma("MULTIPLY", n.ma("MULTIPLY", k, on), glow))
        sh = n.node("ShaderNodeAddShader", sh, em)
    sh = n.mist(sh)
    return n.finish(sh, n.ramp(n.img(im["alpha"], False), .25, .55) if im["alpha"] else 1.0)


def plain_leaf(name, c1, c2, trans=.3):
    n = Nodes(name)
    c = n.mix(c1, c2, by_place(n))
    c = n.mix(c, (.35, .4, .4), n.ramp(n.noise(.5, det=4), .35, .65, 0, .8), "MULTIPLY")
    sh = n.node("ShaderNodeMixShader", trans, n.node("ShaderNodeBsdfDiffuse", c), n.node("ShaderNodeBsdfTranslucent", c))
    return n.finish(n.mist(sh))


def lagoon_water():
    """Ночная вода: рябь двух масштабов, полосы штиля и ветра, туман к горизонту."""
    n = Nodes("lagoon_water")
    b = n.b
    b.inputs["Base Color"].default_value = (.006, .014, .020, 1)
    b.inputs["IOR"].default_value = 1.33
    wind = n.ramp(n.noise(.0075, (.45, 1.5, 1), 4), .40, .62)
    n.put(b.inputs["Roughness"], n.ma("MULTIPLY_ADD", wind, .10, .035))
    prev = None
    for sc, st, dist in ((.30, (.34, 1.0, 1), .16), (1.25, (.45, 1.0, 1), .055), (4.6, (.6, 1.0, 1), .016)):
        h = n.noise(sc, st, 3, dist=.4)
        nd = n.N.new("ShaderNodeBump"); n.put(nd.inputs["Height"], h); nd.inputs["Distance"].default_value = dist
        n.put(nd.inputs["Strength"], n.ma("MULTIPLY_ADD", wind, .65, .35))
        if prev: n.L.new(prev, nd.inputs["Normal"])
        prev = nd.outputs[0]
    n.L.new(prev, b.inputs["Normal"])
    # слева граница воды залива и лагуны растворяется, чтобы не было шва
    x = n.xyz(n.pos)[0]
    y = n.xyz(n.pos)[1]
    a = n.ma("MAXIMUM", n.ramp(x, 2440, 2620), n.ramp(y, 1700, 2600))
    return n.finish(n.mist(b.outputs[0], 1.25, 9.0, 620.0), a)


FALL_U = 16.0                                                # м/с: в этих единицах записано время падения в атрибуте flow


def fall_mat():
    """Струи водопада: сверху плотные, ниже рвутся на «кометы» и тают в пыль. UV: u поперёк, v вниз 0..1.
    flow = (метры поперёк, время падения × FALL_U, номер струи): вычитая время, получаем воду, которая ускоряется вниз."""
    n = Nodes("fall")
    uv = n.N.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"
    u, v = n.xyz(uv.outputs[0])[:2]
    at = n.N.new("ShaderNodeAttribute"); at.attribute_name = "flow"
    fl = n.drift((0, FALL_U, 0), at.outputs["Vector"])
    fine = n.noise(1.0, (1.7, .24, 1), 6, fl, .7, .66)
    clump = n.noise(1.0, (.30, .15, 1), 3, fl, 1.0, .55, (31, 7, 0))
    mistn = n.noise(1.0, (.16, .07, 1), 4, fl, .6, .55, (3, 71, 0))
    th = n.ramp(v, .02, .80, .40, .56, False)                # чем ниже, тем больше разрывов
    s = n.ma("ADD", n.ma("MULTIPLY", fine, .55), n.ma("MULTIPLY", clump, .45))
    body = n.ramp(n.ma("SUBTRACT", s, th), -.06, .11)
    # край рвёт тот же бегущий шум: у ровной ленты водопад издали выглядит полосой краски
    side = n.ma("ADD", n.ma("MINIMUM", u, n.ma("SUBTRACT", 1, u)), n.ma("MULTIPLY", n.ma("SUBTRACT", clump, .5), n.ma("MULTIPLY_ADD", v, .7, .25)))
    edge = n.ramp(side, 0, n.ma("MULTIPLY_ADD", v, .30, .10))
    veil = n.ma("MULTIPLY", n.ramp(mistn, .34, .68), n.ma("MULTIPLY", n.ramp(v, .0, .40, .35, 1), .52))
    fade = n.ma("MULTIPLY", n.ramp(v, .60, 1.0, 1, 0), n.ramp(v, 0, .025))
    a = n.ma("MULTIPLY", n.ma("MULTIPLY", n.ma("MAXIMUM", n.ma("MULTIPLY", body, .82), veil), edge), fade)
    c = (.62, .70, .76)
    sh = n.node("ShaderNodeMixShader", .45, n.node("ShaderNodeBsdfDiffuse", c), n.node("ShaderNodeBsdfTranslucent", c))
    sh = n.node("ShaderNodeAddShader", sh, n.node("ShaderNodeEmission", (.45, .58, .72), .045))
    return n.finish(sh, a)


def cloud_mat(name, dens, scale, lit=(.60, .68, .76), em=.03, foot=.18, rise=0.0):
    """Клуб водяной пыли на плоскости: плотность по UV с рваным краем, освещается луной."""
    n = Nodes(name)
    uv = n.N.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"
    u, v = n.xyz(uv.outputs[0])[:2]
    x = n.ma("ABSOLUTE", n.ma("MULTIPLY_ADD", u, 2, -1))
    nz = n.noise(scale, (1, .4, 1.25), 5, n.drift((.4 * rise, 0, rise)) if rise else None, .6, .55)
    side = n.ramp(n.ma("ADD", x, n.ma("MULTIPLY", n.ma("SUBTRACT", nz, .5), .9)), .15, .92, 1, 0)
    top = n.ramp(n.ma("ADD", v, n.ma("MULTIPLY", n.ma("SUBTRACT", nz, .5), 1.1)), .05, .88, 1, 0)
    edge = n.ma("MULTIPLY", n.ramp(x, .72, 1, 1, 0), n.ma("MULTIPLY", n.ramp(v, .80, 1, 1, 0), n.ramp(v, 0, foot)))
    a = n.ma("MULTIPLY", n.ma("MULTIPLY", side, top), n.ma("MULTIPLY", edge, dens))
    sh = n.node("ShaderNodeMixShader", .5, n.node("ShaderNodeBsdfDiffuse", lit), n.node("ShaderNodeBsdfTranslucent", lit))
    sh = n.node("ShaderNodeAddShader", sh, n.node("ShaderNodeEmission", n.air(), em / .03 * .30))
    return n.finish(sh, a)


def foam_mat():
    """Пена и рябь вокруг точки падения и у подножия скал."""
    n = Nodes("foam")
    uv = n.N.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"
    r = n.vm("LENGTH", n.vm("SUBTRACT", n.vm("MULTIPLY", uv.outputs[0], (2, 2, 0)), (1, 1, 0)))
    nz = n.noise(.9, (.6, 1, 1), 6, n.drift((0, -1.4, 0)), .8, .62)
    a = n.ma("MULTIPLY", n.ramp(n.ma("ADD", r, n.ma("MULTIPLY", n.ma("SUBTRACT", nz, .5), 1.4)), .15, .85, 1, 0), n.ramp(r, .6, 1, .55, 0))
    sh = n.node("ShaderNodeAddShader", n.node("ShaderNodeBsdfDiffuse", (.55, .64, .68)), n.node("ShaderNodeEmission", TEAL, .035))
    return n.finish(sh, a)


def crystal_mat(name, tint, glow):
    """Кварцевая друза: прозрачные грани, молочное основание, внутренние вуали и слабый свет из глубины."""
    n = Nodes(name)
    tc = n.N.new("ShaderNodeTexCoord")
    ob = tc.outputs["Object"]
    h = n.xyz(ob)[2]
    veil = n.noise(5.5, (1, 1, .45), 6, ob, 1.6, .6)
    crack = n.noise(2.3, (1, .7, .8), 3, ob, 1.1, .5, (4, 2, 7))
    vein = n.ma("MULTIPLY", n.ramp(n.ma("ABSOLUTE", n.ma("SUBTRACT", crack, .5)), 0, .016, 1, 0), n.ramp(veil, .42, .6))
    milk = n.ramp(n.ma("ADD", h, n.ma("MULTIPLY", n.ma("SUBTRACT", veil, .5), 1.2)), -.05, .42, 1, 0)
    b = n.b
    n.put(b.inputs["Base Color"], n.mix(tint, (.62, .70, .72), n.ma("MULTIPLY", milk, .7)))
    n.put(b.inputs["Transmission Weight"], n.ma("SUBTRACT", .96, n.ma("MULTIPLY", n.ma("MAXIMUM", milk, n.ma("MULTIPLY", vein, .5)), .72)))
    n.put(b.inputs["Roughness"], n.ma("MULTIPLY_ADD", n.ramp(veil, .4, .7), .22, .05))
    b.inputs["IOR"].default_value = 1.52
    st = n.noise(9, (.6, .6, 9), 3, ob)                      # поперечная штриховка граней, как у кварца
    n.put(b.inputs["Normal"], n.node("ShaderNodeBump", Strength=.25, Distance=.02, Height=st))
    e = n.ma("MULTIPLY", n.ma("ADD", n.ramp(veil, .42, .72), n.ma("MULTIPLY", vein, .55)), n.ramp(h, -.05, .80, 1, .06))
    n.put(b.inputs["Emission Color"], TEAL)
    n.put(b.inputs["Emission Strength"], n.ma("MULTIPLY", e, glow))
    return n.finish(n.mist(b.outputs[0], .7))


def spore_mat(name, c, s):
    """Мягкая светящаяся пылинка: яркость падает к краю шарика, твёрдого контура нет."""
    n = Nodes(name)
    f = n.ma("ABSOLUTE", n.vm("DOT_PRODUCT", n.geo.outputs["Normal"], n.geo.outputs["Incoming"]))
    a = n.ma("POWER", f, 3.0)
    n.L.new(n.node("ShaderNodeMixShader", n.ma("MULTIPLY", a, .8), n.node("ShaderNodeBsdfTransparent"), n.node("ShaderNodeEmission", c, s)), n.out.inputs[0])
    n.m["nohaze"] = 1
    return n.m
