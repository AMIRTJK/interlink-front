"""Земля для подлёта (рельеф и облака — сетками), покидаемый мир и воздух обоих миров."""
from world import *
import space_maps as maps
from space_nodes import Nodes, quiet, shell_mesh, fast_mesh, grid_faces
from space_noise import bilin, fbm3, ss

R = 1000.0
KM = .55                                                    # единиц на километр высоты: рельеф подчёркнут в 3,5 раза


def air_dome(name, C, radius, H, tau, light, gain, color, warm=.10, haze=1.0):
    """Воздух считается на куполе вокруг камеры: формула одна и та же и снаружи атмосферы, и внутри неё.

    Толщина вдоль луча берётся по приближению Чепмена; haze ослабляет дымку в середине диска; H — высота спада плотности, tau — толщина по вертикали (к, з, с).
    """
    g = Nodes(name)
    m, v = g.m, g.v
    X = math.sqrt(math.pi * R / (2 * H))
    o = g.new("CombineXYZ"); o.name = "O"
    O = o.outputs[0]
    d = v("SCALE", g.new("NewGeometry").outputs["Incoming"], -1.0)
    od = v("DOT_PRODUCT", O, d)
    b = v("LENGTH", v("CROSS_PRODUCT", O, d))
    r0 = v("LENGTH", O)
    ahead = m("LESS_THAN", od, 0.0)
    half = m("SQRT", m("MAXIMUM", m("MULTIPLY", m("SUBTRACT", R, b), m("ADD", R, b)), 0.0))
    hit = m("MULTIPLY", ahead, m("LESS_THAN", b, R))
    cam = m("DIVIDE", m("EXPONENT", m("DIVIDE", m("SUBTRACT", R, r0), H)), m("ADD", m("DIVIDE", m("ABSOLUTE", od), r0), 1 / X))
    ground = m("DIVIDE", m("ADD", haze, m("MULTIPLY", 1 - haze, m("EXPONENT", m("MULTIPLY", half, -6.0 / R)))), m("ADD", m("DIVIDE", half, R), 1 / X))
    limb = m("MULTIPLY", 2 * X, m("EXPONENT", m("DIVIDE", m("MINIMUM", m("SUBTRACT", R, b), 0.0), H)))
    pick = lambda f, x, y: m("ADD", m("MULTIPLY", f, x), m("MULTIPLY", m("SUBTRACT", 1.0, f), y))
    col = m("MAXIMUM", pick(ahead, m("SUBTRACT", pick(hit, ground, limb), cam), cam), 0.0)
    Q = v("ADD", O, v("SCALE", d, m("MULTIPLY", ahead, m("SUBTRACT", m("MULTIPLY", od, -1.0), half))))
    mu = v("DOT_PRODUCT", v("NORMALIZE", Q), tuple(light))
    day = g.rng(mu, -.12, .16, smooth=True)
    sunpath = m("DIVIDE", warm, m("ADD", m("MAXIMUM", mu, 0.0), .06))
    T, S = g.new("CombineXYZ"), g.new("CombineXYZ")
    for i in range(3):
        t = m("EXPONENT", m("MULTIPLY", col, -tau[i]))
        g.L.new(t, T.inputs[i])
        g.L.new(m("MULTIPLY", m("MULTIPLY", m("SUBTRACT", 1.0, t), m("EXPONENT", m("MULTIPLY", sunpath, -tau[i]))), color[i]), S.inputs[i])
    k = shell_mesh(name, radius, g.done(g.plus(g.emit(S.outputs[0], m("MULTIPLY", day, gain)), g.clear(T.outputs[0]))), C, 48, 24)
    quiet(k)
    k.visible_glossy = k.visible_transmission = False
    k.location = (0, cabin.CAM_Y, cabin.CAM_Z)
    return k, o


def _img(name):
    im = bpy.data.images.load(os.path.join(maps.GEN, name), check_existing=True)
    im.colorspace_settings.name = "sRGB" if name.endswith("png") else "Non-Color"
    im.alpha_mode = "CHANNEL_PACKED"
    return im


def _patch(name, nv, nu, height, mat, C):
    p = np.stack(maps.grid(nv, nu), -1)
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(1, 0, nv))
    return fast_mesh(name, (p * (R + height)[..., None]).reshape(-1, 3), grid_faces(nv, nu)[:, ::-1], mat, C, np.stack([u, v], -1).reshape(-1, 2))


def _resize(a, nv, nu):
    y, x = np.meshgrid(np.linspace(0, a.shape[0] - 1, nv, dtype=np.float32), np.linspace(0, a.shape[1] - 1, nu, dtype=np.float32), indexing="ij")
    return bilin(a.astype(np.float32), y, x)


def earth(C, light):
    maps.build()
    z = np.load(os.path.join(maps.GEN, "space_earth_h.npz"))
    root = add(bpy.data.objects.new("earth", None), C)
    g = Nodes("earth_ground")
    uv = g.new("UVMap").outputs[0]
    A, B = g.img(_img("space_earth_a.png"), uv, "Cubic"), g.img(_img("space_earth_b.exr"), uv, "Linear")
    b = g.b
    ch = g.xyz(B.outputs[0])
    g.put(b.inputs["Base Color"], A.outputs[0])
    land = A.outputs["Alpha"]
    g.put(b.inputs["Roughness"], g.rng(land, 0.0, 1.0, .30, .95))
    b.inputs["IOR"].default_value = 1.33
    g.put(b.inputs["Specular IOR Level"], g.rng(land, 0.0, 1.0, .5, .05))
    bu = g.new("Bump"); bu.inputs["Strength"].default_value, bu.inputs["Distance"].default_value = .8, KM
    g.put(bu.inputs["Height"], ch[2]); g.L.new(bu.outputs[0], b.inputs["Normal"])
    g.done(b.outputs[0])
    lo = _patch("earth_land", 900, 1400, _resize(z["h"], 900, 1400) * KM, g.mat, C)

    c = Nodes("earth_clouds")
    uv = c.new("UVMap").outputs[0]
    B = c.img(_img("space_earth_b.exr"), uv, "Linear")
    b = c.b
    b.inputs["Base Color"].default_value = (.86, .88, .90, 1)
    b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = 1.0, 0.0
    bu = c.new("Bump"); bu.inputs["Strength"].default_value, bu.inputs["Distance"].default_value = .35, 1.1
    c.put(bu.inputs["Height"], B.outputs["Alpha"]); c.L.new(bu.outputs[0], b.inputs["Normal"])
    dens = c.m("MULTIPLY", c.xyz(B.outputs[0])[0], .96)
    c.done(c.blend(dens, c.clear(), b.outputs[0]))
    hi = _patch("earth_cloud", 800, 1250, 1.1 + 1.5 * _resize(z["c"], 800, 1250), c.mat, C)

    s = Nodes("earth_far")
    s.b.inputs["Base Color"].default_value, s.b.inputs["Roughness"].default_value = (.004, .012, .032, 1), .4
    far = shell_mesh("earth_far", R * .9975, s.mat, C)
    for o in (lo, hi, far):
        quiet(o, shadow=True); o.parent = root
    return root


def home(C, light):
    """Покидаемый мир: тёмное море и слой облаков под поездом. Сетка сгущена к камере, как перспектива."""
    root = add(bpy.data.objects.new("home", None), C)
    nr, na = 1100, 800
    r = 3.0 * (330 / 3.0) ** np.linspace(0, 1, nr, dtype=np.float32)
    a = np.radians(np.linspace(-34, 34, na, dtype=np.float32))
    rr, aa = np.meshgrid(r, a, indexing="ij")
    x, y = rr * np.sin(aa), rr * np.cos(aa)
    zz = np.zeros_like(x)
    w = fbm3([x, y, zz], .020, 4, 501)
    q = [x + 9 * w, y + 9 * fbm3([x, y, zz + 5], .020, 4, 505), zz]
    n = fbm3(q, .045, 9, 511, gain=.56) + .35 * w
    puff = np.abs(fbm3([q[0], q[1], zz], .42, 6, 521, gain=.55))
    d = n + .20 * (puff - .12)
    dens = ss(-.06, .16, d)
    hgt = .35 + 1.0 * np.sqrt(np.clip(d + .06, 0, .6)) + .30 * puff * dens
    # на шаре: точка на удалении rr по дуге
    th = rr / R
    P = np.stack([np.sin(th) * np.sin(aa), np.sin(th) * np.cos(aa), np.cos(th)], -1) * (R + hgt)[..., None]
    c = Nodes("home_clouds")
    b = c.b
    b.inputs["Base Color"].default_value = (.24, .28, .34, 1)
    b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = 1.0, 0.0
    al = c.new("Attribute", attribute_name="dens").outputs["Fac"]
    c.done(c.blend(c.m("MULTIPLY", al, .97), c.clear(), b.outputs[0]))
    deck = fast_mesh("home_deck", P.reshape(-1, 3), grid_faces(nr, na), c.mat, C, attrs={"dens": dens})
    s = Nodes("home_sea")
    s.b.inputs["Base Color"].default_value, s.b.inputs["Roughness"].default_value = (.010, .016, .026, 1), .35
    sea = shell_mesh("home_sea", R, s.mat, C, 1440, 720)
    for o in (deck, sea):
        quiet(o, shadow=True); o.parent = root
    return root
