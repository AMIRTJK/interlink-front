"""Общие помощники: сетки, материалы, рендер."""
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix, Euler

ROOT = os.environ.get("TJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "out")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.unit_settings.system = "METRIC"
    return s


def collection(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def add(obj, col=None):
    (col or bpy.context.scene.collection).objects.link(obj)
    return obj


def mesh_obj(name, verts, faces, mat=None, col=None, smooth=True, uvs=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    if uvs is not None:
        l = me.uv_layers.new(name="UVMap")
        idx = np.zeros(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", idx)
        l.data.foreach_set("uv", np.asarray(uvs, np.float32)[idx].ravel())
    if smooth:
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    if mat:
        me.materials.append(mat)
    me.update()
    return add(bpy.data.objects.new(name, me), col)


def bevel(o, w=0.004, seg=3, angle=35):
    m = o.modifiers.new("bevel", "BEVEL")
    m.width, m.segments, m.limit_method, m.angle_limit = w, seg, "ANGLE", math.radians(angle)
    m.harden_normals = True
    return o


def box(name, size, loc, mat, col=None, bev=0.004, rot=(0, 0, 0), seg=3):
    x, y, z = [s / 2 for s in size]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = mesh_obj(name, v, f, mat, col, smooth=True)
    o.location, o.rotation_euler = loc, rot
    if bev:
        bevel(o, bev, seg)
    return o


def rounded_box(name, size, r, loc, mat, col=None, n=(24, 24, 8), deform=None, rot=(0, 0, 0), sub=1):
    """Мягкий брусок: равномерная сетка, спроецированная на скруглённую форму, + произвольная деформация."""
    bm = bmesh.new()
    hx, hy, hz = [s / 2 for s in size]

    def grid(axis, sign):
        a, b = [i for i in range(3) if i != axis]
        na, nb = n[a], n[b]
        h = (hx, hy, hz)
        vs = [[None] * (nb + 1) for _ in range(na + 1)]
        for i in range(na + 1):
            for j in range(nb + 1):
                p = [0, 0, 0]
                p[axis] = sign * h[axis]
                p[a] = -h[a] + 2 * h[a] * i / na
                p[b] = -h[b] + 2 * h[b] * j / nb
                vs[i][j] = bm.verts.new(p)
        for i in range(na):
            for j in range(nb):
                q = [vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]]
                flip = (axis == 1) != (sign < 0)
                bm.faces.new(q[::-1] if flip else q)

    for ax in range(3):
        grid(ax, 1)
        grid(ax, -1)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    inner = Vector((max(hx - r, 1e-4), max(hy - r, 1e-4), max(hz - r, 1e-4)))
    for v in bm.verts:
        p = v.co.copy()
        c = Vector([max(-inner[i], min(inner[i], p[i])) for i in range(3)])
        d = p - c
        if d.length > 1e-7:
            p = c + d.normalized() * r
        if deform:
            p = Vector(deform(p.x, p.y, p.z))
        v.co = p
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    me.materials.append(mat)
    o = add(bpy.data.objects.new(name, me), col)
    o.location, o.rotation_euler = loc, rot
    if sub:
        m = o.modifiers.new("sub", "SUBSURF")
        m.levels = m.render_levels = sub
    return o


def lathe(name, profile, mat, col=None, loc=(0, 0, 0), seg=96, closed=False):
    """Тело вращения вокруг Z по профилю [(r, z), ...]."""
    v, f = [], []
    k = len(profile)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in profile:
            v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(seg):
        j = (i + 1) % seg
        for p in range(k if closed else k - 1):
            q = (p + 1) % k
            f.append((i * k + p, j * k + p, j * k + q, i * k + q))
    o = mesh_obj(name, v, f, mat, col)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    o.location = loc
    return o


def tube(name, pts, r, mat, col=None, cyclic=False, res=8, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = r, res, True
    sp = cu.splines.new("NURBS" if smooth else "POLY")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = cyclic
    if smooth:
        sp.order_u, sp.use_endpoint_u, sp.resolution_u = 4, True, 6
    cu.materials.append(mat)
    o = add(bpy.data.objects.new(name, cu), col)
    o.location, o.rotation_euler = loc, rot
    return o


def rrect(w, h, r, seg=10, cx=0, cz=0):
    """Точки скруглённого прямоугольника против часовой стрелки."""
    p = []
    for (sx, sz, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            p.append((cx + sx * (w / 2 - r) + r * math.cos(a), cz + sz * (h / 2 - r) + r * math.sin(a)))
    return p


def ring_panel(name, outer, inner, y0, y1, mat, col=None, bev=0.004):
    """Плита в плоскости XZ с вырезом (рамы, стена с окном): толщина от y0 до y1."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    cu.extrude = abs(y1 - y0) / 2 - bev
    cu.bevel_depth, cu.bevel_resolution, cu.offset = bev, 3, -bev
    for pts in (outer, inner):
        if not pts:
            continue
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, (x, z) in enumerate(pts):
            sp.points[i].co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    cu.materials.append(mat)
    o = add(bpy.data.objects.new(name, cu), col)
    o.rotation_euler = (math.pi / 2, 0, 0)
    o.location = (0, (y0 + y1) / 2, 0)
    return o


# ---------- материалы ----------
def new_mat(name):
    m = bpy.data.materials.new(name)
    if hasattr(m, "use_nodes") and not m.node_tree:
        m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(b.outputs[0], out.inputs[0])
    return m, nt, b, out


def principled(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, noise=None, bump=0.0, bump_scale=200, **kw):
    m, nt, b, _ = new_mat(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        b.inputs[k.replace("_", " ")].default_value = v
    if noise or bump:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = noise[0] if noise else bump_scale
        n.inputs["Detail"].default_value = 6
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        if noise:
            mr = nt.nodes.new("ShaderNodeMapRange")
            mr.inputs["To Min"].default_value = max(rough - noise[1], 0.02)
            mr.inputs["To Max"].default_value = rough + noise[1]
            nt.links.new(n.outputs[0], mr.inputs[0])
            nt.links.new(mr.outputs[0], b.inputs["Roughness"])
        if bump:
            bu = nt.nodes.new("ShaderNodeBump")
            bu.inputs["Strength"].default_value = bump
            bu.inputs["Distance"].default_value = 0.001
            nt.links.new(n.outputs[0], bu.inputs["Height"])
            nt.links.new(bu.outputs[0], b.inputs["Normal"])
    return m


def load_img(path, color=True):
    im = bpy.data.images.load(path, check_existing=True)
    im.colorspace_settings.name = "sRGB" if color else "Non-Color"
    return im


def pbr(name, tex, size=0.5, coord="Object", rot=(0, 0, 0), tint=None, tint_mode="MULTIPLY", tint_fac=1.0,
        gamma=1.0, gain=1.0, rough=(0.0, 1.0), bump=0.5, bump_dist=0.002, box_blend=0.25, **kw):
    """Материал по скану Poly Haven. size — размер плитки в метрах; box-проекция не требует развёртки."""
    m, nt, b, _ = new_mat(name)
    N, L = nt.nodes, nt.links
    d = os.path.join(ASSETS, "textures", tex)
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1 / size,) * 3
    mp.inputs["Rotation"].default_value = rot
    L.new(tc.outputs[coord], mp.inputs["Vector"])

    def img(kind, color):
        p = os.path.join(d, kind + ".jpg")
        if not os.path.exists(p):
            return None
        t = N.new("ShaderNodeTexImage")
        t.image = load_img(p, color)
        if coord != "UV":
            t.projection, t.projection_blend = "BOX", box_blend
        L.new(mp.outputs[0], t.inputs[0])
        return t

    c = img("Diffuse", True)
    if c:
        col = c.outputs[0]
        if gamma != 1 or gain != 1:
            g = N.new("ShaderNodeGamma")
            g.inputs[1].default_value = gamma
            L.new(col, g.inputs[0])
            h = N.new("ShaderNodeHueSaturation")
            h.inputs["Value"].default_value = gain
            L.new(g.outputs[0], h.inputs["Color"])
            col = h.outputs[0]
        if tint:
            if tint_mode == "TINT":
                bw = N.new("ShaderNodeRGBToBW")
                L.new(col, bw.inputs[0])
                col = bw.outputs[0]
            mx = N.new("ShaderNodeMix")
            mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
            mx.inputs[0].default_value = tint_fac
            L.new(col, mx.inputs[6])
            mx.inputs[7].default_value = (*tint, 1)
            col = mx.outputs[2]
        L.new(col, b.inputs["Base Color"])
    elif tint:
        b.inputs["Base Color"].default_value = (*tint, 1)
    r = img("Rough", False)
    if r:
        mr = N.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = rough
        L.new(r.outputs[0], mr.inputs[0])
        L.new(mr.outputs[0], b.inputs["Roughness"])
    h = img("Displacement", False)
    if h and bump:
        bu = N.new("ShaderNodeBump")
        bu.inputs["Strength"].default_value, bu.inputs["Distance"].default_value = bump, bump_dist
        L.new(h.outputs[0], bu.inputs["Height"])
        L.new(bu.outputs[0], b.inputs["Normal"])
    for k, v in kw.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m


def emission(name, color, strength):
    m, nt, b, out = new_mat(name)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), strength
    nt.links.new(e.outputs[0], out.inputs[0])
    return m


def append_model(name, col=None):
    """Подгружает объекты из .blend ассета (скрипты внутри не выполняются)."""
    p = os.path.join(ASSETS, "models", name, name + ".blend")
    with bpy.data.libraries.load(p, link=False) as (src, dst):
        dst.objects = list(src.objects)
    objs = [o for o in dst.objects if o]
    for o in objs:
        if o.type in {"MESH", "EMPTY", "CURVE"}:
            add(o, col)
    return [o for o in objs if o.type in {"MESH", "CURVE"}], objs


# ---------- рендер ----------
def setup_cycles(s, spp=128, w=1920, h=1080, denoise=True, bounces=10, clamp=8.0):
    p = bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type = "OPTIX"
    p.get_devices()
    for d in p.devices:
        d.use = d.type == "OPTIX"
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device, c.samples = "GPU", spp
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.01
    c.use_denoising, c.denoiser = denoise, "OPENIMAGEDENOISE"
    c.denoising_use_gpu = True
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = bounces, 5, 5
    c.transmission_bounces, c.transparent_max_bounces = bounces, 24
    c.sample_clamp_indirect = clamp
    c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 0.5
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    return s


def out_exr(s, codec="ZIP", rgba=True):
    im = s.render.image_settings
    im.file_format = "OPEN_EXR"
    im.color_mode, im.color_depth, im.exr_codec = "RGBA" if rgba else "RGB", "16", codec


def out_png(s, look="AgX - Medium High Contrast", exposure=0.0):
    s.render.image_settings.file_format = "PNG"
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = look
    except TypeError:
        pass
    s.view_settings.exposure = exposure


def render(path, s=None):
    s = s or bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
