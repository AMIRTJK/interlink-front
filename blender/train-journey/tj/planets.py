"""Две луны, общие для лагуны и космоса. Светятся сами, чтобы не зависеть от ламп сцены."""
from world import *
import space_gas as gas
from space_nodes import Nodes, quiet, fast_mesh, grid_faces

PLANET_RISE = [(44, (-2.2, 0.0)), (48, (-1.2, .0)), (55, (1.0, .55)), (60, (1.0, .55)), (66, (1.0, .35)), (72, (1.0, 0))]
# солнце для лун стоит ближе к оси взгляда, чем для Земли: иначе вместо тонких серпов видны полудиски.
LIGHT = sun_dir(-20, 36)
MOON_LIGHT = sun_dir(-44, 32)                               # большая луна левее: под общим светом её серп тоньше трёх пикселей


def globe(name, R, h, w, mat, C, height=None, squash=1.0, attrs=None):
    p = np.stack(gas.sphere(h, w), -1)
    if height is not None:
        p = p * (1 + height[..., None])
    u, v = np.meshgrid(np.linspace(0, 1, w), np.linspace(1, 0, h))
    return fast_mesh(name, p.reshape(-1, 3) * (R, R, R * squash), grid_faces(h, w), mat, C, np.stack([u, v], -1).reshape(-1, 2), attrs)


def night_air(g, out):
    """Сквозь воздух лагуны ночная сторона планеты не чёрная, а цвета неба: воздух ближе планеты."""
    import timeline
    I = g.new("NewGeometry").outputs["Incoming"]
    st = timeline.ALIEN
    cr = g.new("ValToRGB"); el = cr.color_ramp.elements
    cr.color_ramp.interpolation = "B_SPLINE"
    for i, (z, c) in enumerate(st):
        p = (z - st[0][0]) / (st[-1][0] - st[0][0])
        e = el[i] if i < 2 else el.new(p)
        e.position, e.color = p, (*c, 1)
    g.L.new(g.rng(g.m("MULTIPLY", g.xyz(I)[2], -1.0), st[0][0], st[-1][0]), cr.inputs[0])
    k = g.new("Value"); k.name = "AIR"; k.outputs[0].default_value = 0.0
    return g.plus(out, g.emit(cr.outputs[0], k.outputs[0]))


def moon(name, R, data, C, gain, light):
    """Луна с настоящим рельефом: нормали даёт сетка, тени кратеров посчитаны заранее."""
    g = Nodes(name + "_m")
    geo = g.new("NewGeometry")
    mu0 = g.m("MAXIMUM", g.v("DOT_PRODUCT", geo.outputs["Normal"], tuple(light)), 0.0)
    mu = g.m("ABSOLUTE", g.v("DOT_PRODUCT", geo.outputs["Normal"], geo.outputs["Incoming"]))
    # лунный грунт почти не темнеет к краю диска (закон Ломмеля — Зеелигера)
    ls = g.m("DIVIDE", g.m("MULTIPLY", mu0, 1.6), g.m("ADD", g.m("ADD", mu0, mu), .05))
    tone, lit = (g.new("Attribute", attribute_name=k).outputs["Fac"] for k in ("tone", "lit"))
    e = g.emit((.93, .97, 1.0), g.m("MULTIPLY", g.m("ADD", g.m("MULTIPLY", g.m("MULTIPLY", ls, lit), tone), .0006), gain))
    d = data
    return quiet(globe(name, R, *d.shape[:2], g.done(night_air(g, e)), C, height=d[..., 0], attrs={"tone": d[..., 1], "lit": d[..., 2]}))


def two_moons(C):
    """Луны общие для лагуны и космоса: на переходе между сценами они не сдвигаются ни на пиксель.

    Ночная сторона получает цвет неба, пока поезд в атмосфере, и уходит в чёрный в космосе (см. pose_bodies).
    """
    z = gas.load(tuple(MOON_LIGHT), tuple(LIGHT))
    p2 = moon("moon2", 640, z["moon0"], C, .62, MOON_LIGHT)
    p3 = moon("moon3", 210, z["moon1"], C, .50, LIGHT)
    return [(p2, (-5600, 30000, 5400)), (p3, (9500, 30000, -2500))]


DRIFT = (.036, .050)                                        # ход лун мимо окна в космосе (тангенс угла в секунду): ближние быстрее
CENTER = (.00, .08)                                         # где луна в середине космоса


def set_air(w, put=None):
    for m in bpy.data.materials:
        n = m.node_tree and m.node_tree.nodes.get("AIR")
        if n:
            put(n.outputs[0], w) if put else setattr(n.outputs[0], "default_value", w)


def pose_bodies(bodies, t, cx, frame, space=False):
    """Поезд едет вправо, значит всё за окном плывёт влево; высота и размер лун не меняются."""
    from timeline import curve, SKY
    rise = curve(PLANET_RISE, min(t, 59))[0]
    if bodies and frame == 1:
        w = 0.0 if space else curve(SKY["alien"], t)
        set_air(w)
    for i, (o, (bx, by, bz)) in enumerate(bodies):
        # малая луна всегда под горизонтом: до восхода rise отрицателен и поднимал бы её над городом
        x = by * (CENTER[i] - DRIFT[i] * (t - 71.25)) if space else bx - 70 * (t - 56)
        o.location = (cx + x, by, cabin.CAM_Z + (bz + (4600 if space and bz < 0 else 0)) * (rise if bz > 0 else 1.0))
        o.keyframe_insert("location", frame=frame)
