"""Земля: сетка рельефа с атрибутами и общий материал луга, леса, скалы, берега и пашни."""
from world import *
import fields_map as fm


class Nodes:
    """Короткая запись узлов материала."""

    def __init__(self, name):
        self.m, self.nt, self.b, self.out = new_mat(name)
        self.N, self.L = self.nt.nodes, self.nt.links
        self.geo = self.N.new("ShaderNodeNewGeometry")
        self.P = self.geo.outputs["Position"]

    def link(self, v, s):
        if isinstance(v, (int, float)): s.default_value = v
        elif isinstance(v, tuple): s.default_value = (*v, 1) if len(s.default_value) == 4 else v
        else: self.L.new(v, s)

    def map(self, scale, rot=(0, 0, 0), loc=(0, 0, 0)):
        mp = self.N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = scale if isinstance(scale, tuple) else (scale,) * 3
        mp.inputs["Rotation"].default_value, mp.inputs["Location"].default_value = rot, loc
        self.L.new(self.P, mp.inputs[0])
        return mp.outputs[0]

    def tex(self, name, size, kind="Diffuse", box=False, rot=(0, 0, 0)):
        t = self.N.new("ShaderNodeTexImage")
        t.image = load_img(os.path.join(ASSETS, "textures", name, kind + ".jpg"), kind == "Diffuse")
        if box:
            t.projection, t.projection_blend = "BOX", .3
        self.L.new(self.map(1 / size, rot), t.inputs[0])
        return t.outputs[0]

    def mix(self, a, c, f, mode="MIX"):
        x = self.N.new("ShaderNodeMix"); x.data_type, x.blend_type = "RGBA", mode
        self.link(a, x.inputs[6]); self.link(c, x.inputs[7]); self.link(f, x.inputs[0])
        return x.outputs[2]

    def ma(self, op, a, c=0.0, d=None, clamp=False):
        x = self.N.new("ShaderNodeMath"); x.operation, x.use_clamp = op, clamp
        for i, v in enumerate((a, c, d)):
            if v is not None: self.link(v, x.inputs[i])
        return x.outputs[0]

    def rng(self, v, a, b, c=0.0, d=1.0, smooth=False):
        r = self.N.new("ShaderNodeMapRange")
        if smooth: r.interpolation_type = "SMOOTHSTEP"
        for i, q in enumerate((v, a, b, c, d)): self.link(q, r.inputs[i])
        return r.outputs[0]

    def at(self, n, out="Fac"):
        a = self.N.new("ShaderNodeAttribute"); a.attribute_name = n
        return a.outputs[out]

    def noise(self, scale, lo=.35, hi=.65, det=5, typ=None, rough=.5, vec=None):
        n = self.N.new("ShaderNodeTexNoise")
        if typ: n.noise_type = typ
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = scale, det, rough
        self.L.new(vec or self.P, n.inputs["Vector"])
        return n.outputs[0] if lo is None else self.rng(n.outputs[0], lo, hi)

    def detail(self, tex, mean, power=1.0):
        """Рисунок скана без его цвета: яркость, делённая на среднюю."""
        bw = self.N.new("ShaderNodeRGBToBW"); self.L.new(tex, bw.inputs[0])
        return self.ma("POWER", self.ma("DIVIDE", bw.outputs[0], mean), power)

    def bump(self, h, dist, strength=1.0, prev=None):
        b = self.N.new("ShaderNodeBump")
        self.link(strength, b.inputs["Strength"]); b.inputs["Distance"].default_value = dist
        self.L.new(h, b.inputs["Height"])
        if prev: self.L.new(prev, b.inputs["Normal"])
        return b.outputs[0]

    def sep(self, v):
        s = self.N.new("ShaderNodeSeparateXYZ"); self.L.new(v, s.inputs[0])
        return s.outputs


def ground_material():
    n = Nodes("ground")
    mix, ma, noise, tex, at = n.mix, n.ma, n.noise, n.tex, n.at
    cd = n.N.new("ShaderNodeCameraData")
    near = n.rng(cd.outputs["View Distance"], 60, 260, 1, 0)
    z = n.sep(n.P)[2]
    big, mid, small = noise(.009, .36, .64, 4), noise(.045, .36, .64, 5), noise(.32, .30, .70, 4)
    blade = ma("MULTIPLY", n.detail(tex("leafy_grass", 3.1), .24, .9), n.detail(tex("aerial_grass_rock", 14, rot=(0, 0, .6)), .125, .7))
    # луг: сочная трава в низинах, выгоревшая на буграх
    g = mix((.070, .112, .026), (.150, .150, .052), mid)
    g = mix(g, (.215, .180, .082), ma("MULTIPLY", noise(.10, .52, .72, 5), .75))
    g = mix(g, (.052, .088, .022), ma("MULTIPLY", big, .55))
    grass = mix(g, blade, 1.0, "MULTIPLY")
    grass = mix(grass, (.75, .75, .75), ma("MULTIPLY", small, .5), "MULTIPLY")
    forest = mix(mix((.060, .046, .026), (.045, .058, .022), mid), n.detail(tex("forest_floor", 4.0), .27, .8), 1.0, "MULTIPLY")
    rk = ma("MULTIPLY", n.detail(tex("rock_face_03", 26, box=True), .16, .9), n.detail(tex("aerial_rocks_02", 70, box=True), .13, .55))
    rc = mix((.200, .185, .165), (.150, .142, .135), noise(.02, .35, .65, 5))
    rc = mix(rc, (.255, .190, .130), ma("MULTIPLY", noise(.013, .50, .72, 6), .6))
    rock = mix(rc, rk, 1.0, "MULTIPLY")
    scree = mix((.235, .222, .205), n.detail(tex("gravel_stones", 6.0, box=True), .08, .7), 1.0, "MULTIPLY")
    pebble = mix(mix((.205, .195, .175), (.150, .132, .105), noise(.5, .35, .7)), n.detail(tex("gravel_stones", 2.6), .08, .8), 1.0, "MULTIPLY")
    snow = mix((.80, .84, .90), n.detail(tex("snow_field_aerial", 40), .27, .25), 1.0, "MULTIPLY")
    # пашня и посевы: рядки гаснут с расстоянием, иначе дают муар
    fu = at("fu")
    row = ma("SINE", ma("MULTIPLY", fu, 2 * math.pi / .95))
    sw = ma("SINE", ma("MULTIPLY", fu, 2 * math.pi / 9.0))
    tram = ma("ABSOLUTE", ma("SUBTRACT", ma("FRACT", ma("DIVIDE", fu, 21.0)), .5))
    tram = n.rng(ma("ABSOLUTE", ma("SUBTRACT", tram, .046)), .012, .024, 1, 0, True)
    f = mix(at("fieldcol", "Color"), ma("MULTIPLY", n.detail(tex("aerial_grass_rock", 9), .125, .45), ma("ADD", .82, ma("MULTIPLY", small, .36))), 1.0, "MULTIPLY")
    f = mix(f, ma("ADD", 1, ma("ADD", ma("MULTIPLY", ma("MULTIPLY", row, at("fa")), ma("MULTIPLY", near, .8)), ma("MULTIPLY", sw, at("fb")))), 1.0, "MULTIPLY")
    f = mix(f, mix((.62, .56, .48), f, .35), ma("MULTIPLY", tram, ma("MULTIPLY", at("ft"), .8)), "MULTIPLY")
    f = mix(f, (.72, .74, .70), ma("MULTIPLY", noise(.018, .40, .66, 5), .55), "MULTIPLY")
    c = mix(grass, forest, at("forest"))
    c = mix(c, pebble, at("pebble"))
    c = mix(c, f, at("field"))
    c = mix(c, scree, at("scree"))
    c = mix(c, rock, at("rock"))
    c = mix(c, snow, at("snow"))
    wet = ma("MULTIPLY", n.rng(ma("ADD", z, ma("MULTIPLY", small, -.18)), -7.42, -7.05, 1, 0, True), at("pebble"))
    c = mix(c, (.30, .29, .27), wet, "MULTIPLY")
    # у города и лагуны солнца уже нет: тёплая трава при тусклом свете выглядела бурой, поэтому тон холоднее и темнее
    px, py = n.sep(n.P)[:2]
    c = mix(c, (.80, 1.12, .78), ma("MULTIPLY", n.rng(px, 1440, 1520), n.rng(py, 700, 900, 1, 0)), "MULTIPLY")
    c = mix(c, (.34, .48, .52), n.rng(px, 2000, 2250), "MULTIPLY")
    n.L.new(c, n.b.inputs["Base Color"])
    n.link(n.rng(wet, 0, 1, .95, .32), n.b.inputs["Roughness"])
    n.b.inputs["Specular IOR Level"].default_value = .22
    hg = n.N.new("ShaderNodeRGBToBW"); n.L.new(mix(tex("leafy_grass", 3.1, "Displacement"), tex("gravel_stones", 2.6, "Displacement"), at("pebble")), hg.inputs[0])
    b = n.bump(hg.outputs[0], .30, .8)
    b = n.bump(noise(.75, None, det=4), .45, ma("MULTIPLY", ma("SUBTRACT", 1, at("field")), .75), b)            # кочки
    b = n.bump(ma("ABSOLUTE", ma("SINE", ma("MULTIPLY", fu, math.pi / .95))), .26, ma("MULTIPLY", at("fh"), ma("MULTIPLY", at("field"), near)), b)
    hr = n.N.new("ShaderNodeRGBToBW"); n.L.new(tex("rock_face_03", 26, "Displacement", True), hr.inputs[0])
    b = n.bump(hr.outputs[0], 2.2, at("rock"), b)
    b = n.bump(noise(.045, None, det=9, typ="RIDGED_MULTIFRACTAL", rough=.62), 5.0, ma("MULTIPLY", at("rock"), .8), b)
    n.L.new(b, n.b.inputs["Normal"])
    return n.m


def forest_density(x, y, z, sl):
    """Лес с опушками, полянами, просекой и полосами схода лавин."""
    n = tr.fbm(x / 130, y / 110, 4, 90)
    k = 1 - tr.ss(.12, .62, tr.to_fields(x, y))
    edge = 222 + 130 * tr.fbm(x / 210, .3, 3, 93) + 40 * tr.fbm(x / 34, y / 34, 2, 94)
    d = tr.ss(edge, edge + 85, y)
    # поляны и старые вырубки
    glade = tr.fbm(x / 210, y / 150, 3, 96)
    d = d * (1 - tr.ss(.20, .30, glade) * tr.ss(200, 300, y))
    cut = np.abs(x * .82 - (y - 620) * .57 - 90)                                     # просека под линией передачи
    d = d * tr.ss(11, 15, cut + 2 * n)
    chute = np.abs(tr.gnoise(x / 150 + 1.2 * n, y / 900, 98))
    d = d * (1 - tr.ss(1050, 1500, y) * (1 - tr.ss(.05, .11, chute)) * .9)
    return np.clip(d * k * (1 - tr.ss(1.05, 1.45, sl)) * tr.ss(-.75, -.30, n), 0, 1)


def grid_mesh(name, X, Y, Z, mat, col, keep=None):
    """Четырёхугольная сетка по картам координат; keep — маска нужных клеток."""
    ny, nx = Z.shape
    q = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel()
    if keep is not None:
        q = q[keep.ravel()]
    f = np.stack([q, q + 1, q + nx + 1, q + nx], -1).astype(np.int32)
    use = np.zeros(ny * nx, bool); use[f.ravel()] = True
    remap = np.cumsum(use) - 1
    v = np.stack([X, Y, Z], -1).reshape(-1, 3)[use].astype(np.float32)
    f = remap[f].astype(np.int32)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(len(f), dtype=np.int32) * 4)
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.materials.append(mat)
    return add(bpy.data.objects.new(name, me), col), use


def put(me, name, a, use=None):
    a = np.asarray(a, np.float32)
    if a.ndim == 3:
        a = a.reshape(-1, a.shape[-1])
        a = a[use] if use is not None else a
        me.attributes.new(name, "FLOAT_COLOR", "POINT").data.foreach_set("color", np.concatenate([a, np.ones((len(a), 1), np.float32)], 1).ravel())
    else:
        a = a.ravel()
        me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", a[use] if use is not None else a)


def terrain_mesh(name, x0, x1, ys, dx, mat, col):
    x0 = math.floor(x0 / (dx * 8)) * dx * 8                  # общая сетка для всех кусков трассы
    xs = np.arange(x0, x1 + dx, dx)
    X, Y = np.meshgrid(xs, ys)
    keep = visible((X[:-1, :-1] + X[1:, 1:]) / 2, (Y[:-1, :-1] + Y[1:, 1:]) / 2, 40)
    Z = tr.height(X, Y)
    gy, gx = np.gradient(Z, ys, xs)
    sl = np.hypot(gx, gy)
    n1, n2 = tr.fbm(X / 70, Y / 70, 4, 50), tr.fbm(X / 9, Y / 9, 3, 52)
    kf, town = tr.to_fields(X, Y), tr.ss(*tr.XT, X)
    wall = np.zeros_like(Z)
    for q in tr.butte_list(X, Y):
        wall = np.maximum(wall, tr.butte(X, Y, *q)[1])
    rock = np.maximum(tr.ss(1.0, 1.30, sl + .22 * n1 + .15 * n2), tr.ss(.10, .45, wall + .15 * n2)) * tr.ss(60, 160, Y)
    rock = rock * (1 - town) + town * np.maximum(tr.ss(.45, .75, sl + .25 * n1), tr.ss(70, 130, Z + 45 * n1) * .92)
    scree = tr.ss(.70, .90, sl + .25 * n1) * tr.ss(500, 900, Y) * (1 - kf) * (1 - town)
    k = 1 - tr.ss(700, 900, X)
    # галька и песок лежат у уреза воды, выше начинается дёрн
    pebble = k * (1 - tr.ss(.55, 1.15, Z - tr.WATER_Z + .5 * n2 + .5 * n1)) * tr.ss(14, 20, Y) * (Y < 150)
    pebble = np.maximum(pebble, 1 - tr.ss(4.5, 6.5, Y + .8 * n2))
    forest = forest_density(X, Y, Z, sl) * .95 * (1 - town)
    fk = fm.zone(X, Y)
    row, colm, d, fu, crop = fm.parcel(X, Y)
    C = np.array([c[0] for c in fm.CROPS])[crop]
    rnd = tr._hash(row, colm, 21)
    fc = C * (.86 + .30 * rnd + .22 * n1 + .08 * n2)[..., None]
    fk = fk * tr.ss(1.0, 2.2, d + .4 * n2)                  # вдоль меж остаётся трава
    o, use = grid_mesh(name, X, Y, Z, mat, col, keep)
    P = np.array([c[1:] for c in fm.CROPS])[crop]
    for an, val in (("snow", 0 * Z), ("rock", np.clip(rock, 0, 1)), ("scree", scree), ("pebble", np.clip(pebble, 0, 1)), ("forest", forest), ("field", fk),
                    ("fu", fu), ("fa", P[..., 0]), ("fb", P[..., 1]), ("ft", P[..., 2]), ("fh", P[..., 3])):
        put(o.data, an, val, use)
    put(o.data, "fieldcol", np.clip(fc, 0, 1), use)
    return o
