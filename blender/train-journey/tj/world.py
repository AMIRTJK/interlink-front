"""Мир за окном: общая камера, дымка, небо, рельеф и расстановка объектов."""
import math, os
import bpy
import numpy as np
from common import *
import cabin
import terrain as tr

V = 48.0                       # скорость поезда, м/с
HORIZON = 1.235                # линия горизонта на высоте чуть ниже центра окна


def ext_camera(s):
    k = cabin.OUT_W / cabin.REN_W
    cam = bpy.data.cameras.new("ext")
    cam.lens, cam.sensor_width = cabin.LENS * k, 36
    # горизонт сдвинут объективом: и небо, и земля занимают примерно по половине окна
    lift = (cabin.CAM_Z - HORIZON) / (0.074 - cabin.CAM_Y)
    cam.shift_y = (-cabin.SHIFT + lift) * cam.lens / 36
    cam.clip_start, cam.clip_end = .5, 200000
    o = add(bpy.data.objects.new("ext", cam))
    o.rotation_euler = (math.pi / 2, 0, 0)
    o.location = (0, cabin.CAM_Y, cabin.CAM_Z)
    s.camera = o
    return o


def window_border(s, pad=8):
    """Рендерим только область стекла; возвращает прямоугольник в пикселях кадра (x0, y0, x1, y1), y сверху."""
    k = cabin.LENS * cabin.OUT_W / cabin.REN_W / 36
    D = .055 - cabin.CAM_Y
    fx = lambda x: .5 + x / D * k
    asp = cabin.REN_W / cabin.REN_H
    fz = lambda z: .5 + ((z - cabin.CAM_Z) / D + cabin.SHIFT) * k * asp
    W, H = cabin.REN_W, cabin.REN_H
    x0, x1 = fx(-cabin.WIN_W / 2) * W - pad, fx(cabin.WIN_W / 2) * W + pad
    z0, z1 = fz(cabin.WIN_Z - cabin.WIN_H / 2) * H - pad, fz(cabin.WIN_Z + cabin.WIN_H / 2) * H + pad
    x0, x1, z0, z1 = [int(round(v / 2)) * 2 for v in (x0, x1, z0, z1)]
    r = s.render
    r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / W, x1 / W, z0 / H, z1 / H
    return x0, H - z1, x1, H - z0


# ---------- дымка ----------
class Haze:
    """Воздушная перспектива внутри материалов: без шума объёмного рендера и корректно смазывается движением."""

    def __init__(self):
        g = bpy.data.node_groups.new("Haze", "ShaderNodeTree")
        g.interface.new_socket("Shader", in_out="INPUT", socket_type="NodeSocketShader")
        g.interface.new_socket("Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
        N, L = g.nodes, g.links
        gi, go = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
        cd, lp, geo = N.new("ShaderNodeCameraData"), N.new("ShaderNodeLightPath"), N.new("ShaderNodeNewGeometry")
        self.dist, self.col, self.col2 = N.new("ShaderNodeValue"), N.new("ShaderNodeRGB"), N.new("ShaderNodeRGB")
        self.low, self.lowh, self.start = N.new("ShaderNodeValue"), N.new("ShaderNodeValue"), N.new("ShaderNodeValue")
        def m(op, *a):
            n = N.new("ShaderNodeMath"); n.operation = op
            for i, x in enumerate(a):
                if isinstance(x, (int, float)): n.inputs[i].default_value = x
                else: L.new(x, n.inputs[i])
            return n.outputs[0]
        sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
        # плотность растёт у земли (туман в низинах)
        zf = m("ADD", 1, m("MULTIPLY", self.low.outputs[0], m("EXPONENT", m("MULTIPLY", -1, m("DIVIDE", m("MAXIMUM", m("ADD", sep.outputs[2], 8), 0), self.lowh.outputs[0])))))
        d = m("MAXIMUM", m("SUBTRACT", cd.outputs["View Distance"], self.start.outputs[0]), 0)
        f = m("SUBTRACT", 1, m("EXPONENT", m("MULTIPLY", -1, m("MULTIPLY", zf, m("DIVIDE", d, self.dist.outputs[0])))))
        f = m("MULTIPLY", f, lp.outputs["Is Camera Ray"])
        # со стороны солнца дымка теплее
        sv = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Incoming"], sv.inputs[0])
        mr = N.new("ShaderNodeMapRange"); L.new(sv.outputs[0], mr.inputs[0])
        mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = -.45, .45
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
        L.new(mr.outputs[0], mx.inputs[0]); L.new(self.col.outputs[0], mx.inputs[6]); L.new(self.col2.outputs[0], mx.inputs[7])
        em, ms = N.new("ShaderNodeEmission"), N.new("ShaderNodeMixShader")
        L.new(mx.outputs[2], em.inputs[0]); L.new(f, ms.inputs[0]); L.new(gi.outputs[0], ms.inputs[1]); L.new(em.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], go.inputs[0])
        self.g = g
        self.set(2600, (.55, .68, .85), (.80, .82, .80))

    def set(self, dist, right, left, low=.0, lowh=20.0, start=0.0):
        self.dist.outputs[0].default_value, self.low.outputs[0].default_value, self.lowh.outputs[0].default_value = dist, low, lowh
        self.start.outputs[0].default_value = start
        self.col.outputs[0].default_value, self.col2.outputs[0].default_value = (*right, 1), (*left, 1)

    def apply_all(self):
        for m in bpy.data.materials:
            # дымка — это свечение, и без запрета Cycles считает лампой каждый треугольник сцены
            m.cycles.emission_sampling = "NONE"
            nt = m.node_tree
            if not nt or m.get("nohaze") or m.get("hazed"):
                continue
            out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)
            if not out or not out.inputs[0].links:
                continue
            src = out.inputs[0].links[0].from_socket
            n = nt.nodes.new("ShaderNodeGroup")
            n.node_tree = self.g
            nt.links.new(src, n.inputs[0])
            res = n.outputs[0]
            al = next((q for q in nt.nodes if q.type == "TEX_IMAGE" and q.image and "alpha" in q.image.name.lower()), None)
            if al:                                          # прозрачные края листвы не должны забеливаться дымкой
                tr_, mx = nt.nodes.new("ShaderNodeBsdfTransparent"), nt.nodes.new("ShaderNodeMixShader")
                nt.links.new(al.outputs[0], mx.inputs[0])
                nt.links.new(tr_.outputs[0], mx.inputs[1])
                nt.links.new(res, mx.inputs[2])
                res = mx.outputs[0]
            nt.links.new(res, out.inputs[0])
            m["hazed"] = 1


# ---------- небо ----------
class Sky:
    """Смешивает несколько слоёв неба с весами, меняющимися во времени."""

    def __init__(self, s):
        w = bpy.data.worlds.new("sky")
        s.world = w
        if not w.node_tree:
            w.use_nodes = True
        self.nt = w.node_tree
        self.nt.nodes.clear()
        # небо меняется каждый кадр, а карта выборки по умолчанию считается в полном размере HDRI — это секунды на кадр
        w.cycles.sampling_method, w.cycles.sample_map_resolution = "MANUAL", 512
        self.L = self.nt.links
        self.tc = self.nt.nodes.new("ShaderNodeTexCoord")
        self.layers = {}
        self.acc = None
        self.w = w

    def _add(self, name, sock):
        N = self.nt.nodes
        vm = N.new("ShaderNodeVectorMath"); vm.operation = "SCALE"
        self.L.new(sock, vm.inputs[0])
        if self.acc is None:
            self.acc = vm.outputs[0]
        else:
            ad = N.new("ShaderNodeVectorMath"); ad.operation = "ADD"
            self.L.new(self.acc, ad.inputs[0]); self.L.new(vm.outputs[0], ad.inputs[1])
            self.acc = ad.outputs[0]
        self.layers.setdefault(name, {})["w"] = vm.inputs["Scale"]

    def hdri(self, name, path, rot, clampv=6.0, tint=(1, 1, 1), zscale=1.0, zoff=0.0, sat=1.0):
        N = self.nt.nodes
        mp, en = N.new("ShaderNodeMapping"), N.new("ShaderNodeTexEnvironment")
        mp.inputs["Rotation"].default_value = (0, 0, math.radians(rot))
        mp.inputs["Scale"].default_value = (1, 1, zscale)
        mp.inputs["Location"].default_value = (0, 0, zoff)
        en.image = bpy.data.images.load(path, check_existing=True)
        self.L.new(self.tc.outputs["Generated"], mp.inputs[0]); self.L.new(mp.outputs[0], en.inputs[0])
        cl = N.new("ShaderNodeVectorMath"); cl.operation = "MINIMUM"; cl.inputs[1].default_value = (clampv,) * 3
        ti = N.new("ShaderNodeVectorMath"); ti.operation = "MULTIPLY"; ti.inputs[1].default_value = tint
        hs = N.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat
        self.L.new(en.outputs[0], cl.inputs[0]); self.L.new(cl.outputs[0], hs.inputs["Color"]); self.L.new(hs.outputs[0], ti.inputs[0])
        self.layers[name] = {"rot": mp.inputs["Rotation"], "rot0": rot}
        self._add(name, ti.outputs[0])

    def gradient(self, name, stops):
        """Вертикальный градиент по sin(высоты): [(z, цвет), ...] — z от -1 до 1."""
        N = self.nt.nodes
        sp, mr, cr = N.new("ShaderNodeSeparateXYZ"), N.new("ShaderNodeMapRange"), N.new("ShaderNodeValToRGB")
        self.L.new(self.tc.outputs["Generated"], sp.inputs[0]); self.L.new(sp.outputs[2], mr.inputs[0]); self.L.new(mr.outputs[0], cr.inputs[0])
        mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = stops[0][0], stops[-1][0]
        cr.color_ramp.interpolation = "B_SPLINE"
        el = cr.color_ramp.elements
        for i, (z, c) in enumerate(stops):
            p = (z - stops[0][0]) / (stops[-1][0] - stops[0][0])
            e = el[i] if i < 2 else el.new(p)
            if i < 2 and i == 1:
                e = el[1]
            e.position = p
            e.color = (*c, 1)
        self.layers[name] = {}
        self._add(name, cr.outputs[0])

    def finish(self):
        N = self.nt.nodes
        bg, out = N.new("ShaderNodeBackground"), N.new("ShaderNodeOutputWorld")
        self.L.new(self.acc, bg.inputs[0]); self.L.new(bg.outputs[0], out.inputs[0])

    def set(self, **kw):
        for k, l in self.layers.items():
            l["w"].default_value = kw.get(k, 0.0)

    def spin(self, name, deg):
        l = self.layers[name]
        l["rot"].default_value[2] = math.radians(l["rot0"] + deg)


def sun(s, az, el, color, energy, ang=.53):
    """az — от направления взгляда (+Y), положительный вправо; el — высота над горизонтом (градусы)."""
    li = bpy.data.lights.new("sun", "SUN")
    li.angle = math.radians(ang)
    o = add(bpy.data.objects.new("sun", li))
    aim_sun(o, az, el, color, energy)
    return o


def sun_dir(az, el):
    a, e = math.radians(az), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))


def aim_sun(o, az, el, color, energy):
    o.rotation_euler = sun_dir(az, el).to_track_quat("Z", "Y").to_euler()
    o.data.color, o.data.energy = color, energy


# ---------- расстановка экземпляров ----------
def scatter_group(coll):
    g = bpy.data.node_groups.get("Scatter_" + coll.name)
    if g:
        return g
    g = bpy.data.node_groups.new("Scatter_" + coll.name, "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = g.nodes, g.links
    gi, go, ip, ci = N.new("NodeGroupInput"), N.new("NodeGroupOutput"), N.new("GeometryNodeInstanceOnPoints"), N.new("GeometryNodeCollectionInfo")
    ci.inputs["Separate Children"].default_value = ci.inputs["Reset Children"].default_value = True
    def attr(n, t):
        a = N.new("GeometryNodeInputNamedAttribute"); a.data_type = t; a.inputs[0].default_value = n
        return a.outputs[0]
    e2r = N.new("FunctionNodeEulerToRotation")
    L.new(attr("rot", "FLOAT_VECTOR"), e2r.inputs[0])
    ci.inputs["Collection"].default_value = coll
    L.new(gi.outputs[0], ip.inputs["Points"]); L.new(ci.outputs[0], ip.inputs["Instance"])
    ip.inputs["Pick Instance"].default_value = True
    L.new(attr("idx", "INT"), ip.inputs["Instance Index"]); L.new(e2r.outputs[0], ip.inputs["Rotation"]); L.new(attr("scl", "FLOAT_VECTOR"), ip.inputs["Scale"])
    L.new(ip.outputs[0], go.inputs[0])
    return g


# Расстановка всегда считается для всей трассы G0..G1, а кусок рендера лишь отсекает невидимое.
# Иначе случайные числа зависели бы от границ куска и на стыках деревья перескакивали бы.
G0, G1 = -420.0, 3420.0
CULL = [G0, G1]


def visible(x, y, pad=25):
    return in_view(np.asarray(x, float), np.asarray(y, float), CULL[0], CULL[1], pad)


def scatter(name, pts, rot, scl, idx, coll, col=None):
    """pts Nx3, rot Nx3 (рад), scl N или Nx3, idx N — номер ребёнка коллекции (по алфавиту)."""
    pts, rot, scl, idx = (np.asarray(q) for q in (pts, rot, scl, idx))
    if len(pts):
        k = visible(pts[:, 0], pts[:, 1])
        pts, rot, scl, idx = pts[k], rot[k], scl[k], idx[k]
    n = len(pts)
    if n == 0:
        return None
    me = bpy.data.meshes.new(name)
    me.vertices.add(n)
    me.vertices.foreach_set("co", np.asarray(pts, np.float32).ravel())
    a = me.attributes.new("rot", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", np.asarray(rot, np.float32).ravel())
    scl = np.asarray(scl, np.float32)
    if scl.ndim == 1:
        scl = np.repeat(scl[:, None], 3, 1)
    a = me.attributes.new("scl", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", scl.ravel())
    a = me.attributes.new("idx", "INT", "POINT"); a.data.foreach_set("value", np.asarray(idx, np.int32))
    o = add(bpy.data.objects.new(name, me), col)
    m = o.modifiers.new("scatter", "NODES")
    m.node_group = scatter_group(coll)
    return o


def library(name, items):
    """Скрытая коллекция-палитра; items = [(модель, [имена объектов])]. Порядок детей — алфавитный."""
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    for model, names in items:
        ms, allo = append_model(model, None)
        for o in list(allo):
            if o and o.name.split(".")[0] in names and o.type == "MESH":
                for cc in list(o.users_collection):
                    cc.objects.unlink(o)
                c.objects.link(o)
                o.location = (0, 0, 0)
                o.hide_render = o.hide_viewport = False
            elif o:
                bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.layer_collection.children[c.name].exclude = True
    return c


def in_view(x, y, cx0, cx1, pad=12, k=.44):
    """Попадает ли точка в кадр хотя бы в один момент отрезка трассы [cx0, cx1]."""
    r = k * (y + 2.3) + pad
    return (x > cx0 - r) & (x < cx1 + r)
