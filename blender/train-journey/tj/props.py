"""Предметы в купе и их поведение при изменении гравитации."""
import math
import bpy
import numpy as np
from mathutils import Vector, Euler, Quaternion, noise
from common import *
import cabin

TZ = cabin.TABLE_Z + .0004
GLASS = (.215, -.265)          # подстаканник на столике
TEA_H = .070                   # уровень чая от дна
TEA_R = .0282


def smoother(x):
    x = max(0.0, min(1.0, x))
    return x * x * x * (x * (x * 6 - 15) + 10)


class Float:
    """Свободный предмет: покоится в исходной позе, в невесомости всплывает, вращается и возвращается."""

    def __init__(self, objs, lift, drift=(.0, .0), amp=(.012, .010, .014), tilt=(0, 0, 0), spin=(0, 0, 0), delay=0.0, seed=0, pivot=(0, 0, 0)):
        self.objs = objs if isinstance(objs, list) else [objs]
        self.base = [(o, o.matrix_basis.copy()) for o in self.objs]
        self.c = Vector(pivot)
        self.lift, self.drift, self.amp, self.tilt, self.spin, self.delay, self.seed = lift, drift, amp, tilt, spin, delay, seed

    def pose(self, t, t0, t1, rise, fall):
        """t0 — начало невесомости, t1 — конец; rise/fall — длительности подъёма и опускания."""
        a = smoother((t - t0 - self.delay) / rise)
        b = 1 - smoother((t - (t1 - fall - (2.4 - self.delay) * .5)) / fall)
        e = min(a, 1) * min(b, 1)
        s = self.seed * 1.7
        w = .55
        dx = self.drift[0] * e + self.amp[0] * e * math.sin(w * t * .9 + s)
        dy = self.drift[1] * e + self.amp[1] * e * math.sin(w * t * .7 + 2.1 * s)
        dz = self.lift * e + self.amp[2] * e * math.sin(w * t * 1.1 + 3.3 * s)
        k = smoother((t - t0 - self.delay) / max(t1 - t0 - self.delay - (2.4 - self.delay) * .5, 1e-3))
        r = [math.radians(self.tilt[i]) * e * (1 + .25 * math.sin(w * t * .8 + s + i)) + 2 * math.pi * self.spin[i] * k for i in range(3)]
        R = Euler(r).to_matrix().to_4x4()
        T = Matrix.Translation(self.c + Vector((dx, dy, dz))) @ R @ Matrix.Translation(-self.c)
        for o, m in self.base:
            o.matrix_basis = T @ m
        return e


# ---------- подстаканник, стакан, чай ----------
def tea_profile(bulge_z, R, h, k=.010, n=220):
    """Осевой профиль жидкости: полупространство z<h внутри стакана, гладко слитое с шаром радиуса R на высоте bulge_z."""
    ztop = max(h, bulge_z + R) + .012
    zs = np.linspace(.0005, ztop, n)
    r = np.linspace(0, TEA_R, 160)
    Z, Rr = np.meshgrid(zs, r, indexing="ij")
    d1 = Z - h - .0012 * np.exp((Rr - TEA_R) / .0018)      # мениск у стенки
    if R > 1e-4:
        d2 = np.sqrt(Rr ** 2 + (Z - bulge_z) ** 2) - R
        q = np.clip(.5 + .5 * (d2 - d1) / k, 0, 1)
        d = d2 * (1 - q) + d1 * q - k * q * (1 - q)
    else:
        d = d1
    ins = d < 0
    out = np.zeros(n)
    for i in range(n):
        j = np.where(ins[i])[0]
        if len(j):
            a = j[-1]
            if a + 1 < len(r):
                d0, dd = d[i, a], d[i, a + 1]
                out[i] = r[a] + (r[a + 1] - r[a]) * (-d0 / (dd - d0 + 1e-12))
            else:
                out[i] = TEA_R
    return zs, out


class Tea:
    SEG, N = 72, 220

    def __init__(self, mat, C, loc):
        self.loc = loc
        v = np.zeros((self.SEG * self.N + 2, 3))
        f = []
        for i in range(self.SEG):
            j = (i + 1) % self.SEG
            for p in range(self.N - 1):
                f.append((i * self.N + p, j * self.N + p, j * self.N + p + 1, i * self.N + p + 1))
            f.append((self.SEG * self.N, j * self.N, i * self.N))
            f.append((self.SEG * self.N + 1, i * self.N + self.N - 1, j * self.N + self.N - 1))
        self.o = mesh_obj("tea", v, f, mat, C)
        self.o.location = loc
        self.drops = []
        for i in range(5):
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
            me = bpy.data.meshes.new(f"drop{i}")
            bm.to_mesh(me)
            bm.free()
            me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
            me.materials.append(mat)
            o = add(bpy.data.objects.new(f"drop{i}", me), C)
            co = np.zeros(len(me.vertices) * 3)
            me.vertices.foreach_get("co", co)
            self.drops.append((o, co.reshape(-1, 3)))
        self.pose(-1, 0, 1, 1, 1)

    def pose(self, t, t0, t1, rise, fall):
        a = smoother((t - t0 - 1.0) / (rise + 1.2))
        b = 1 - smoother((t - (t1 - fall - 1.4)) / (fall + .4))
        e = min(a, b)
        R = .0215 * smoother(e * 2.6)
        h = TEA_H - (4 / 3 * math.pi * R ** 3) / (math.pi * TEA_R ** 2) - .004 * smoother(e * 1.6)
        zc = TEA_H - .020 + (.150 + .008 * math.sin(.6 * t)) * e
        zs, rr = tea_profile(zc, R, h)
        an = np.arange(self.SEG) * 2 * math.pi / self.SEG
        X = rr[None, :] * np.cos(an)[:, None]
        Y = rr[None, :] * np.sin(an)[:, None]
        Z = np.repeat(zs[None, :], self.SEG, 0)
        free = np.clip((Z - (h + .012)) / .02, 0, 1) * smoother((e - .25) * 3)
        dx, dy, dz = X, Y, Z - zc
        L = np.sqrt(dx ** 2 + dy ** 2 + dz ** 2) + 1e-9
        th = np.arccos(np.clip(dz / L, -1, 1))
        wob = .055 * np.sin(2 * an[:, None] + 1.3 * t) * np.sin(th) ** 2 + .05 * np.cos(2 * th + 1.7 * t) + .03 * np.sin(3 * an[:, None] - 1.1 * t) * np.sin(th) ** 3
        s = 1 + free * wob
        X, Y, Z = dx * s + free * .010 * math.sin(.5 * t), dy * s + free * .006 * math.cos(.43 * t), zc + dz * s
        v = np.stack([X, Y, Z], -1).reshape(-1, 3)
        v = np.vstack([v, [[0, 0, zs[0]], [X[:, -1].mean(), Y[:, -1].mean(), Z[:, -1].mean()]]])
        self.o.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
        self.o.data.update()
        spec = [(.0070, .052, .030, .215, .5), (.0046, -.040, .024, .185, 1.4), (.0085, -.030, -.036, .262, .9), (.0032, .030, -.028, .150, 2.0), (.0038, .010, .042, .295, 1.7)]
        for i, ((o, co), (rad, px, py, pz, dl)) in enumerate(zip(self.drops, spec)):
            rad, pz = rad * 1.35, pz * 1.2
            a = smoother((t - t0 - 1.6 - dl) / (rise + 1.0))
            b = 1 - smoother((t - (t1 - fall - 1.7 - dl * .3)) / fall)
            ei = min(a, b)
            r = rad * smoother(ei * 5) + 1e-6
            wb = 1 + .10 * np.sin(2.2 * t + i + 2 * co[:, 0]) * co[:, 2] ** 2 + .08 * np.cos(1.9 * t + 2 * i) * co[:, 1] ** 2
            o.data.vertices.foreach_set("co", (co * wb[:, None] * r).astype(np.float32).ravel())
            o.data.update()
            m = smoother(ei * 1.4 - .4)
            o.location = Vector(self.loc) + Vector((px * m + .006 * ei * math.sin(.7 * t + i), py * m + .006 * ei * math.cos(.6 * t + 2 * i),
                                                   (TEA_H - .012) + (pz - TEA_H + .012) * ei + .008 * ei * math.sin(.8 * t + 2 * i)))


def podstakannik(M, C):
    x, y = GLASS
    objs = []
    h0 = .0065
    prof_out = [(.0, h0), (.0300, h0), (.0306, h0 + .004), (.0308, .105), (.0302, .1062)]
    prof_in = [(.0290, .1056), (.0284, .098), (.0284, h0 + .0075), (.0265, h0 + .0055), (0, h0 + .0055)]
    g = lathe("tea_glass", prof_out + prof_in, M["glass"], C, (x, y, TZ), seg=128)
    objs.append(g)
    S = M["silver"]
    objs.append(lathe("ps_base", [(0, 0), (.0365, 0), (.0368, .003), (.0335, .0065), (.0330, .0085), (0, .0085)], S, C, (x, y, TZ)))
    for z, r, w in ((.0135, .0327, .0018), (.0190, .0325, .0010), (.060, .0325, .0010), (.0655, .0329, .0020)):
        objs.append(tube(f"ps_ring{z}", [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, 2 * math.pi, 48, endpoint=False)], w, S, C, cyclic=True, loc=(x, y, TZ)))
    n = 16
    for i in range(n):                                    # ажурная скань между кольцами
        a0 = 2 * math.pi * i / n
        for sgn in (-1, 1):
            pts = []
            for k in range(15):
                q = k / 14
                a = a0 + sgn * (math.pi / n) * math.sin(math.pi * q) * 1.0
                pts.append((.0326 * math.cos(a), .0326 * math.sin(a), .019 + .041 * q))
            objs.append(tube(f"ps_f{i}{sgn}", pts, .00085, S, C, loc=(x, y, TZ), res=4))
        a = a0 + math.pi / n
        for zc, rr in ((.0395, .0042), (.026, .0022), (.053, .0022)):
            ca, sa = math.cos(a), math.sin(a)
            objs.append(tube(f"ps_c{i}{zc}", [(.0327 * ca - rr * math.cos(b) * sa, .0327 * sa + rr * math.cos(b) * ca, zc + rr * math.sin(b))
                                             for b in np.linspace(0, 2 * math.pi, 14, endpoint=False)], .00075, S, C, cyclic=True, loc=(x, y, TZ), res=4))
    ha = math.radians(-28)
    pts = [(.0325, .061), (.040, .066), (.054, .064), (.0605, .050), (.057, .034), (.044, .022), (.0325, .017)]
    objs.append(tube("ps_handle", [(r * math.cos(ha), r * math.sin(ha), z) for r, z in pts], .0026, S, C, loc=(x, y, TZ)))
    objs.append(tube("ps_curl", [((.050 + .006 * math.cos(b)) * math.cos(ha), (.050 + .006 * math.cos(b)) * math.sin(ha), .0705 + .005 * math.sin(b)) for b in np.linspace(-2.6, 2.2, 16)],
                     .0018, S, C, loc=(x, y, TZ)))
    return objs


def spoon(M, C):
    """Чайная ложка: чаша и ручка одной сеткой вдоль оси X."""
    nu, nv = 64, 18
    v, f = [], []
    L_ = .134
    for i in range(nu + 1):
        u = i / nu
        x = u * L_
        if u < .30:
            q = u / .30
            w = .0145 * math.sqrt(max(1 - (2 * q - 1) ** 2, 0)) * (1 - .12 * (q - .5)) + .0016 * q
            dip = -.0062 * math.sin(math.pi * min(q * 1.02, 1))
        else:
            q = (u - .30) / .70
            w = .0021 + .0040 * smoother((q - .55) / .45) * (1 - .75 * smoother((q - .93) / .07))
            dip = .006 * math.sin(math.pi * q * .9)
        for j in range(nv + 1):
            s = 2 * j / nv - 1
            z = dip * (1 - s * s if u < .30 else 1) + (.0008 * (1 - s * s) if u >= .30 else 0)
            v.append((x, w * s, z))
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j
            f.append((a, a + nv + 1, a + nv + 2, a + 1))
    o = mesh_obj("spoon", v, f, M["silver"], C)
    m = o.modifiers.new("s", "SOLIDIFY")
    m.thickness, m.offset = .0011, 0
    m2 = o.modifiers.new("b", "SUBSURF")
    m2.levels = m2.render_levels = 1
    return o


def reading_glasses(M, C):
    F = principled("tortoise", (.10, .035, .012), .16, noise=(60, .05), Coat_Weight=1.0)
    lens = pane_like("lens")
    out = []
    for sx in (-1, 1):
        p = rrect(.050, .038, .015, seg=8, cx=sx * .032, cz=.019)
        out.append(tube(f"rim{sx}", [(x, 0, z) for x, z in p], .0020, F, C, cyclic=True))
        out.append(mesh_obj(f"lens{sx}", [(x, 0, z) for x, z in p], [tuple(range(len(p)))], lens, C, smooth=False))
        out.append(tube(f"temple{sx}", [(sx * .058, 0, .028), (sx * .0605, .008, .028), (sx * .060, .06, .028), (sx * .058, .11, .027), (sx * .055, .138, .010)], .0018, F, C))
    out.append(tube("bridge", [(-.0085, 0, .024), (0, -.001, .0275), (.0085, 0, .024)], .0021, F, C))
    return out


def pane_like(name):
    m, nt, b, out = new_mat(name)
    N, L = nt.nodes, nt.links
    fr, tr, gl, mx = N.new("ShaderNodeFresnel"), N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeBsdfAnisotropic"), N.new("ShaderNodeMixShader")
    tr.inputs[0].default_value, gl.inputs["Roughness"].default_value = (.96, .97, .97, 1), 0
    L.new(fr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
    return m


def place(objs, loc, rot=(0, 0, 0), scale=1.0):
    T = Matrix.Translation(loc) @ Euler([math.radians(r) for r in rot]).to_matrix().to_4x4() @ Matrix.Scale(scale, 4)
    for o in objs:
        o.matrix_basis = T @ o.matrix_basis


def pick(model, names, C):
    ms, allo = append_model(model, None)
    keep = [o for o in ms if o.name.split(".")[0] in names]
    for o in allo:
        if o not in keep:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in keep:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        C.objects.link(o)
        o.location = (0, 0, 0)
    return keep


def build(s, M):
    C = collection("props")
    P = {}
    ps = podstakannik(M, C)
    teamat = principled("tea_mat", (.80, .245, .035), .0, Transmission_Weight=1.0, IOR=1.33)
    P["tea"] = Tea(teamat, C, (GLASS[0], GLASS[1], TZ + .0125))
    P["holder"] = Float(ps, 0.0)       # сам подстаканник тяжёлый: лишь чуть приподнимается вместе со стаканом
    sp = spoon(M, C)
    place([sp], (GLASS[0] - .020, GLASS[1] - .075, TZ + .0045), (0, 0, 158))
    P["spoon"] = Float(sp, .235, (-.02, -.02), tilt=(10, -18, 12), spin=(0, 1, 0), delay=.2, seed=1, pivot=(GLASS[0] - .082, GLASS[1] - .05, TZ))

    bk = pick("book_encyclopedia_set_01", ["book_encyclopedia_set_01_book19", "book_encyclopedia_set_01_book13"], C)
    for o in bk:
        for md in list(o.modifiers):
            if md.type == "NODES":
                o.modifiers.remove(md)
    bpy.context.view_layer.update()
    z = TZ
    for i, o in enumerate(sorted(bk, key=lambda q: -q.dimensions.x)):
        bb = [Vector(c) for c in o.bound_box]
        mn = Vector([min(c[k] for c in bb) for k in range(3)])
        mx = Vector([max(c[k] for c in bb) for k in range(3)])
        th = mx.x - mn.x
        cen = (mn + mx) / 2
        rz = (14, -9)[i]
        # кладём плашмя: толщина по Z, корешок к зрителю
        R = Euler((0, 0, math.radians(rz - 90))).to_matrix().to_4x4() @ Euler((0, math.radians(90), 0)).to_matrix().to_4x4()
        loc = Vector((-.215 + .006 * i, -.255, z + th / 2))
        o.matrix_basis = Matrix.Translation(loc) @ R @ Matrix.Translation(-cen)
        z += th
        P[f"book{i}"] = Float(o, (.080, .185)[i], ((-.045, .0), (-.02, .0))[i], tilt=((8, -9, 14), (-20, 13, -16))[i], delay=(1.5, .9)[i], seed=2 + i, pivot=loc)
    gl = reading_glasses(M, C)
    place(gl, (-.205, -.300, z + .0022), (-4, 0, 24))
    P["glasses"] = Float(gl, .335, (.045, -.01), tilt=(26, -14, 20), delay=.35, seed=5, pivot=(-.205, -.25, z + .015))

    ap = pick("food_apple_01", ["food_apple_01"], C)
    place(ap, (.045, -.175, TZ - .001), (0, 0, 40), .80)
    P["apple"] = Float(ap, .255, (-.010, .02), tilt=(0, 0, 0), spin=(0, .0, 1), amp=(.012, .01, .018), delay=.8, seed=6, pivot=(.045, -.175, TZ + .037))
    P["apple"].tilt = (22, 14, 0)
    lm = pick("lemon", ["lemon"], C)
    place(lm, (.118, -.150, TZ + .026), (90, 0, 65), .78)
    P["lemon"] = Float(lm, .165, (.012, .03), tilt=(-15, 20, 0), spin=(1, 0, 0), delay=.6, seed=7, pivot=(.118, -.150, TZ + .026))

    sau = pick("tea_set_01", ["tea_set_01_saucer_circular_04"], C)
    place(sau, (.330, -.170, TZ), (0, 0, 0), .78)
    P["saucer"] = Float(sau, .070, (.02, .0), tilt=(-14, 10, 0), delay=1.6, seed=8, pivot=(.330, -.170, TZ + .008))
    sug = principled("sugar", (.93, .92, .88), .55, bump=.6, bump_scale=900, Subsurface_Weight=.25, Subsurface_Scale=.004)
    for i, (dx, dy, dz, rz) in enumerate(((-.014, -.008, 0, 12), (.010, .006, 0, 48), (-.010, .017, 0, 80), (-.002, .002, .0148, 30))):
        c = rounded_box(f"sugar{i}", (.0145, .0145, .0145), .0018, (.330 + dx, -.170 + dy, TZ + .0135 + dz), sug, C, n=(6, 6, 6), rot=(0, 0, math.radians(rz)), sub=0)
        P[f"sugar{i}"] = Float(c, (.205, .155, .265, .310)[i], ((-.035, -.03), (.028, -.02), (.018, .02), (-.012, -.01))[i], spin=((1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0))[i],
                              delay=(.4, .25, .1, 0)[i], seed=9 + i, pivot=c.location)

    # билет и ручка у переднего края
    pt, nt, b, _ = new_mat("ticket")
    ti = nt.nodes.new("ShaderNodeTexImage")
    ti.image = load_img(os.path.join(ROOT, "gen", "ticket.png"))
    nt.links.new(ti.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = .62
    v, uv, f = [], [], []
    nx, ny = 30, 12
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, w = i / nx, j / ny
            v.append(((u - .5) * .158, (w - .5) * .068, .0008 + .0055 * (2 * u - 1) ** 4 * (.6 + .4 * w)))
            uv.append((u, w))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append((a, a + 1, a + nx + 2, a + nx + 1))
    tk = mesh_obj("ticket", v, f, pt, C, uvs=uv)
    place([tk], (-.010, -.425, TZ), (0, 0, -7))
    P["ticket"] = Float(tk, .150, (.0, -.01), tilt=(32, 12, -10), delay=0, seed=14, pivot=(-.010, -.425, TZ))
    body = principled("pen_body", (.012, .020, .030), .12, Coat_Weight=1.0)
    pen = [lathe("pen", [(0, 0), (.0009, .001), (.0022, .012), (.0044, .022), (.0050, .040), (.0051, .075), (.0051, .0752), (.0056, .076), (.0056, .132), (.0040, .137), (0, .138)], body, C, seg=48),
           lathe("pen_ring", [(.0054, .074), (.0060, .0745), (.0060, .0775), (.0054, .078)], M["brass"], C, seg=48),
           tube("pen_clip", [(0, .0062, .132), (0, .0082, .126), (0, .0074, .095)], .0010, M["brass"], C)]
    place(pen, (.055, -.480, TZ + .0057), (0, 90, 17))
    P["pen"] = Float(pen, .205, (.03, -.0), tilt=(0, 10, 14), spin=(0, 0, 1), delay=.15, seed=15, pivot=(.120, -.460, TZ + .006))

    # подушки на диванах
    pl = pick("throw_pillows_01", ["throw_pillows_01_pillow01", "throw_pillows_01_pillow02"], C)
    bpy.context.view_layer.update()
    for i, o in enumerate(sorted(pl, key=lambda q: q.name)):
        sx = (-1, 1)[i]
        bb = [Vector(c) for c in o.bound_box]
        cen = sum(bb, Vector()) / 8
        loc = Vector((sx * .745, -.335, .665))
        o.matrix_basis = Matrix.Translation(loc) @ Euler((math.radians((8, 6)[i]), math.radians(sx * 8), math.radians((8, -14)[i]))).to_matrix().to_4x4() @ Matrix.Scale(.80, 4) @ Matrix.Translation(-cen)
        P[f"pillow{i}"] = Float(o, (.20, .26)[i], (-sx * .035, .0), tilt=((14, -12, 10), (-10, 16, -12))[i], delay=(.9, .5)[i], seed=17 + i, pivot=loc)
    # предметы расходятся веером, чтобы в кадре каждый читался отдельно и не закрывал другие
    for n, p in P.items():
        if isinstance(p, Float):
            p.lift *= 1.30
            p.drift = (p.drift[0] * 1.5 + .20 * (p.c.x - .03) * (not n.startswith("pillow")), p.drift[1])
    P["holder"].lift, P["holder"].drift, P["holder"].amp, P["holder"].delay = 0.0, (0, 0), (0, 0, 0), 2.0
    return P


def pose_all(P, t, t0, t1, rise=4.6, fall=4.2):
    for p in P.values():
        p.pose(t, t0, t1, rise, fall)
