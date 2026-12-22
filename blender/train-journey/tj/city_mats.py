"""Материалы города. Цвет, свечение и положение лампы приходят из атрибутов граней, поэтому материалов мало."""
from world import *

PLASTER, BRICK, STONE, CONCR, GLASS, PANE, ROOM, CLOTH, METAL, ROOF, SIGN, PAINT, LEAF, BARK = range(14)


class Net:
    """Короткая запись узлов: числа и сокеты принимаются вперемешку."""

    def __init__(self, name):
        self.m, self.nt, self.b, self.out = new_mat(name)
        self.N, self.L = self.nt.nodes, self.nt.links

    def put(self, sock, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.L.new(v, sock)
        elif isinstance(v, tuple) and len(v) == 3 and sock.type == "RGBA":
            sock.default_value = (*v, 1)
        else:
            sock.default_value = v

    def node(self, kind, inputs=None, out=0, **attrs):
        n = self.N.new("ShaderNode" + kind)
        for k, v in attrs.items():
            setattr(n, k, v)
        for k, v in (inputs or {}).items():
            self.put(n.inputs[k], v)
        return n.outputs[out]

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        return self.node("Math", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp)

    def vec(self, op, a, b=None, out=0, scale=None):
        i = {0: a}
        if b is not None: i[1] = b
        if scale is not None: i["Scale"] = scale
        return self.node("VectorMath", i, out, operation=op)

    def attr(self, name, out="Color"):
        return self.node("Attribute", out=out, attribute_name=name)

    def rng(self, v, a, b, c, d):
        return self.node("MapRange", {0: v, 1: a, 2: b, 3: c, 4: d})

    def noise(self, v, scale, detail=5.0, rough=.55):
        return self.node("TexNoise", {"Vector": v, "Scale": scale, "Detail": detail, "Roughness": rough})

    def mix(self, f, a, b, mode="MIX"):
        n = self.N.new("ShaderNodeMix"); n.data_type, n.blend_type = "RGBA", mode
        for i, v in ((0, f), (6, a), (7, b)):
            self.put(n.inputs[i], v)
        return n.outputs[2]

    def surface(self, sh):
        self.L.new(sh, self.out.inputs[0])
        return self.m


def wall(name, kind):
    """Стена: рисунок кладки, потёки под карнизами, пятна и грязь у земли."""
    q = Net(name); b = q.b
    P = q.node("NewGeometry", out="Position")
    s = q.N.new("ShaderNodeSeparateXYZ"); q.L.new(P, s.inputs[0])
    u, z = q.math("ADD", s.outputs[0], s.outputs[1]), s.outputs[2]
    flat = q.node("CombineXYZ", {0: u, 1: z, 2: 0.0})
    dirt = q.rng(q.noise(q.vec("MULTIPLY", P, (1, 1, .35)), .42, 8, .62), .32, .68, .70, 1.14)
    streak = q.rng(q.noise(q.node("CombineXYZ", {0: q.math("MULTIPLY", u, 2.1), 1: q.math("MULTIPLY", z, .11), 2: 0.0}), 1.0, 5, .6), .48, .74, 1.0, .66)
    foot = q.rng(z, -4.9, -2.6, .70, 1.0)                    # брызги и копоть у тротуара
    k = q.math("MULTIPLY", q.math("MULTIPLY", dirt, streak), foot)
    c = q.vec("SCALE", q.attr("col"), scale=k)
    h = q.noise(P, 5.0, 6, .7)
    if kind in ("brick", "stone"):
        br = q.N.new("ShaderNodeTexBrick")
        q.L.new(flat, br.inputs["Vector"])
        bw, bh, mo = (.25, .078, .010) if kind == "brick" else (.98, .43, .013)
        for n_, v in (("Scale", 1.0), ("Brick Width", bw), ("Row Height", bh), ("Mortar Size", mo), ("Mortar Smooth", .25), ("Bias", 0.0)):
            br.inputs[n_].default_value = v
        lo, hi, m_ = ((.60, .55, .55), (1.28, 1.22, 1.18), (1.15, 1.35, 1.5)) if kind == "brick" else ((.86, .85, .84), (1.08, 1.07, 1.05), (.52, .51, .50))
        for n_, v in (("Color1", lo), ("Color2", hi), ("Mortar", m_)):
            br.inputs[n_].default_value = (*v, 1)
        c = q.vec("MULTIPLY", c, br.outputs[0])
        h = q.math("SUBTRACT", q.math("MULTIPLY", h, .5), br.outputs[1])
    elif kind == "concrete":
        c = q.vec("SCALE", c, scale=q.rng(q.noise(q.vec("MULTIPLY", P, (.6, .6, 6.0)), 1.0, 4), .3, .7, .88, 1.08))
    q.put(b.inputs["Base Color"], c)
    b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = .84, .3
    q.put(b.inputs["Normal"], q.node("Bump", {"Strength": .55, "Distance": .02, "Height": h}))
    return q.m


def far_glass():
    """Остекление башен: отражает небо, а в горящих ячейках видны потолок со светильниками, жалюзи и тёмный низ комнаты."""
    q = Net("c_glass")
    col, em, rnd = q.attr("col"), q.attr("em"), q.attr("lamp", "Vector")
    s = q.N.new("ShaderNodeSeparateXYZ"); q.L.new(q.node("UVMap", uv_map="UVMap"), s.inputs[0])
    r = q.N.new("ShaderNodeSeparateXYZ"); q.L.new(rnd, r.inputs[0])
    u, v = s.outputs[0], s.outputs[1]
    top = q.rng(v, .50, .96, .30, 1.35)
    side = q.rng(q.math("ABSOLUTE", q.math("SUBTRACT", u, q.math("ADD", .3, q.math("MULTIPLY", r.outputs[1], .4)))), 0, .6, 1.15, .55)
    blind = q.math("GREATER_THAN", v, q.math("SUBTRACT", 1.0, q.math("MULTIPLY", r.outputs[0], .8)))
    mull = q.math("GREATER_THAN", q.math("ABSOLUTE", q.math("SUBTRACT", u, .5)), .035)
    inside = q.math("ADD", q.math("MULTIPLY", q.math("MULTIPLY", top, side), q.math("SUBTRACT", 1.0, blind)), q.math("MULTIPLY", blind, .62))
    e = q.node("Emission", {0: em, 1: q.math("MULTIPLY", inside, mull)})
    dark = q.node("BsdfDiffuse", {0: (.012, .015, .020)})
    base = q.node("AddShader", {0: e, 1: dark})
    N = q.node("NewGeometry", out="Normal")
    # панели фасада стоят не идеально в одной плоскости, поэтому отражают небо чуть по-разному
    Nn = q.vec("NORMALIZE", q.vec("ADD", N, q.vec("SCALE", q.vec("SUBTRACT", rnd, (.5, .5, .5)), scale=.045)))
    fr = q.math("POWER", q.node("LayerWeight", {0: .5}, out="Facing"), 4.0)
    f = q.math("ADD", .30, q.math("MULTIPLY", fr, .65), clamp=True)
    gl = q.node("BsdfAnisotropic", {"Color": col, "Roughness": .05, "Normal": Nn})
    return q.surface(q.node("MixShader", {0: f, 1: base, 2: gl}))


def pane():
    """Прозрачное стекло ближних окон с двойным отражением стеклопакета."""
    q = Net("c_pane")
    rnd = q.attr("lamp", "Vector")
    N = q.node("NewGeometry", out="Normal")
    Nn = q.vec("NORMALIZE", q.vec("ADD", N, q.vec("SCALE", q.vec("SUBTRACT", rnd, (.5, .5, .5)), scale=.03)))
    f = q.math("ADD", .14, q.math("MULTIPLY", q.math("POWER", q.node("LayerWeight", {0: .5}, out="Facing"), 4.0), .8), clamp=True)
    return q.surface(q.node("MixShader", {0: f, 1: q.node("BsdfTransparent", {0: (.88, .93, .91)}), 2: q.node("BsdfAnisotropic", {"Color": (.92, .96, 1.0), "Roughness": .03, "Normal": Nn})}))


def lit(name, cloth):
    """Поверхность комнаты: свет падает от лампы на потолке по закону квадрата, без шума и лишних источников."""
    q = Net(name)
    geo = q.N.new("ShaderNodeNewGeometry")
    V = q.vec("SUBTRACT", q.attr("lamp", "Vector"), geo.outputs["Position"])
    d2 = q.vec("DOT_PRODUCT", V, V, out="Value")
    if cloth:                                                # ткань просвечивает, поэтому угол падения почти не важен
        cos = .75
    else:
        cos = q.math("ADD", .12, q.math("MULTIPLY", q.math("ABSOLUTE", q.vec("DOT_PRODUCT", q.vec("NORMALIZE", V), geo.outputs["Normal"], out="Value")), .9))
    k = q.math("MINIMUM", q.math("DIVIDE", q.math("MULTIPLY", cos, 5.0), q.math("ADD", d2, .7)), 4.0)
    k = q.math("ADD", k, .22 if not cloth else .40)
    e = q.vec("SCALE", q.vec("MULTIPLY", q.attr("em"), q.attr("col")), scale=k)
    return q.surface(q.node("AddShader", {0: q.node("Emission", {0: e}), 1: q.node("BsdfDiffuse", {0: q.vec("SCALE", q.attr("col"), scale=.30 if cloth else .8)})}))


def simple(name, rough, metal=0.0, spec=.5, dirt=.25, coat=0.0):
    q = Net(name)
    P = q.node("NewGeometry", out="Position")
    q.put(q.b.inputs["Base Color"], q.vec("SCALE", q.attr("col"), scale=q.rng(q.noise(P, 1.3, 6, .6), .3, .7, 1 - dirt, 1 + dirt * .5)))
    q.b.inputs["Roughness"].default_value, q.b.inputs["Metallic"].default_value = rough, metal
    q.b.inputs["Specular IOR Level"].default_value, q.b.inputs["Coat Weight"].default_value = spec, coat
    return q.m


def leaf():
    q = Net("c_leaf")
    c = q.attr("col")
    return q.surface(q.node("MixShader", {0: .42, 1: q.node("BsdfDiffuse", {0: c}), 2: q.node("BsdfTranslucent", {0: q.vec("MULTIPLY", c, (1.3, 1.25, .6))})}))


def glowing():
    q = Net("c_sign")
    return q.surface(q.node("Emission", {0: q.attr("em")}))





def materials():
    """Порядок совпадает с константами модуля."""

    return [wall("c_plaster", "plaster"), wall("c_brick", "brick"), wall("c_stone", "stone"), wall("c_concrete", "concrete"), far_glass(), pane(), lit("c_room", False), lit("c_cloth", True),
            simple("c_metal", .42, .75), simple("c_roof", .55, .15), glowing(), simple("c_paint", .38, 0, .5, .15), leaf(), simple("c_bark", .9)]


def street_ground(name, kind):
    """Влажный после дождя асфальт или плитка: лужи отражают витрины и фонари."""
    q = Net(name); b = q.b
    P = q.node("NewGeometry", out="Position")
    wet = q.rng(q.noise(P, .16, 5, .6), .46, .60, 0, 1)
    if kind == "asphalt":
        mp = q.vec("SCALE", P, scale=1 / 5.0)
        t = q.N.new("ShaderNodeTexImage"); t.image = load_img(os.path.join(ASSETS, "textures/asphalt_04/Diffuse.jpg")); q.L.new(mp, t.inputs[0])
        c = q.vec("SCALE", t.outputs[0], scale=q.math("MULTIPLY", q.rng(q.noise(P, .5, 7, .65), .3, .7, .55, .95), q.rng(wet, 0, 1, 1.0, .55)))
        rough, h = q.rng(wet, 0, 1, .52, .10), q.noise(P, 30, 3)
    else:
        br = q.N.new("ShaderNodeTexBrick"); q.L.new(P, br.inputs["Vector"])
        for n_, v in (("Scale", 1.0), ("Brick Width", .60), ("Row Height", .40), ("Mortar Size", .008), ("Mortar Smooth", .2)):
            br.inputs[n_].default_value = v
        for n_, v in (("Color1", (.80, .79, .77)), ("Color2", (1.08, 1.06, 1.02)), ("Mortar", (.45, .45, .45))):
            br.inputs[n_].default_value = (*v, 1)
        c = q.vec("SCALE", q.vec("MULTIPLY", br.outputs[0], (.27, .255, .235)), scale=q.math("MULTIPLY", q.rng(q.noise(P, .35, 7, .65), .3, .7, .65, 1.1), q.rng(wet, 0, 1, 1.0, .68)))
        rough, h = q.rng(wet, 0, 1, .60, .16), q.math("SUBTRACT", q.math("MULTIPLY", q.noise(P, 9, 4), .3), br.outputs[1])
    q.put(b.inputs["Base Color"], c); q.put(b.inputs["Roughness"], rough)
    q.put(b.inputs["Normal"], q.node("Bump", {"Strength": q.rng(wet, 0, 1, .5, .05), "Distance": .012, "Height": h}))
    return q.m
