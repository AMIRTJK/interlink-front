"""Скалы с тоннелем: поезд въезжает в камень в одной локации и выезжает из него в другой, не меняя высоты.

Середина тоннеля одинакова в обеих сценах, поэтому подмена вида внутри него незаметна.
Вдоль пути нет ничего сплошного: кабели и световые ленты на скорости смазываются в ровные полосы.
Фонари стоят через 20 м: чаще трёх вспышек в секунду свет мигал бы неприятно для глаз.
"""
from world import *
from space_nodes import fast_mesh, grid_faces
from space_noise import fbm3, ss
import isle_mats as im
from tunnel_time import A, B  # noqa: F401  — времена нужны и склейке, где нет bpy

WALL, HALF, SIDE = 5.4, .85 * V, 58.0                       # до стены от борта; полудлина; длина склона у портала
LAMP = (1.0, .78, .52)
STEP = 2 * HALF / 4                                          # шаг фонарей: 2,35 в секунду


def gap(d):
    """Расстояние до камня на удалении d от портала: склон расходится плавно, дальний край загибается от поезда."""
    return WALL + .50 * d + .0125 * d ** 2 + .16 * np.maximum(d - 46, 0) ** 2


def rock(name, tex, size, sat, val, tint, moss=0.0, x0=0.0):
    """Камень по скану с бесшовной проекцией; крупные тёмные разводы разбивают повтор текстуры."""
    n = im.Nodes(name)
    if x0:
        # рисунок отсчитывается от середины тоннеля: на подмене локации место на трассе другое, а пятна должны совпасть
        n.pos = n.vm("SUBTRACT", n.pos, (x0, 0, 0))
    d = os.path.join(ASSETS, "textures", tex)
    c = n.mix(n.hsv(n.img(d + "/Diffuse.jpg", True, .3, size), sat, val), tint, 1.0, "MULTIPLY")
    c = n.mix(c, (0, 0, 0), n.ramp(n.noise(.05, det=6), .32, .70, .55, 0.0))
    c = n.mix(c, (.42, .42, .42), n.ramp(n.noise(.22, (1, 1, .14), 5), .50, .68, 0.0, .8), "MULTIPLY")
    if moss:
        up = n.xyz(n.geo.outputs["Normal"])[2]
        k = n.ramp(n.ma("ADD", up, n.ma("MULTIPLY", n.ma("SUBTRACT", n.noise(.25, det=6), .5), 1.6)), .30, .70, 0.0, moss)
        c = n.mix(c, n.mix((.030, .045, .014), (.085, .100, .034), n.noise(1.1, det=6)), k)
    n.put(n.b.inputs["Base Color"], c)
    n.b.inputs["Roughness"].default_value, n.b.inputs["Specular IOR Level"].default_value = .88, .25
    h = n.ma("ADD", n.hsv(n.img(d + "/Diffuse.jpg", True, .3, size), 0, 1), n.ma("MULTIPLY", n.noise(.9, det=9), 1.2))
    n.put(n.b.inputs["Normal"], n.node("ShaderNodeBump", Strength=.9, Distance=.45, Height=h))
    return n.finish(n.b.outputs[0])


def hill(C, x0, mat, side, land, seed):
    """Склон вместе со стеной тоннеля. side: -1 — въезд (склон слева от середины), 1 — выезд; land — стоит на земле, иначе это астероид."""
    d = np.concatenate([np.linspace(-HALF, 0, 150)[:-1], np.linspace(0, SIDE, 360)])
    a = np.radians(np.concatenate([np.linspace(-14 if land else -90, 14, 90)[:-1], np.linspace(14, 90, 170)]))
    dd, aa = np.meshgrid(d, a, indexing="ij")
    out = np.maximum(dd, 0)
    g = gap(out) + 3.0 * ss(3, 11, -dd)                          # внутри склон уходит за стену, стык — по неровностям камня
    H = (45 + 5 * np.sin(out * .19 + seed)) * np.sqrt(1 - (out / SIDE) ** 2.6)              # край сходит на нет, а не обрывается торцом
    y, z = g + .55 * H * (1 - np.cos(aa)), (-3.0 if land else 1.0) + H * np.sin(aa) * np.where(aa < 0, .8, 1)
    u = side * (HALF + dd)
    amp = np.clip(.11 * (gap(out) - 1.3), .10, 6.0)
    q = [u + 300 * seed, y, z]
    big, fine = fbm3(q, .045, 5, seed), fbm3(q, .17, 7, seed + 9, kind="r")
    strata = np.sin(z * .55 + 2.2 * big + .05 * u)                                    # слои породы
    k = .9 * big + .55 * (fine - .5) + .10 * strata
    y = np.minimum(np.maximum(y - amp * k * 1.5, WALL - 1.3), 122)
    z = z + .35 * amp * fbm3(q, .11, 5, seed + 21)
    f = grid_faces(len(d), len(a))
    return fast_mesh(f"tunnel_hill{side}", np.stack([x0 + u, y, z], -1).reshape(-1, 3), f if side > 0 else f[:, ::-1], mat, C)


def green(C, o, lib, seed, kinds):
    """Кусты и деревья на полках и гребне склона. kinds: (часть имени, сколько, размер от, до, насколько полога полка)."""
    coll = bpy.data.collections.get(lib)
    if not coll:
        return
    names, rng, me = sorted(q.name for q in coll.objects), np.random.default_rng(seed), o.data
    P, N = np.empty(len(me.vertices) * 3, np.float32), np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", P); me.vertex_normals.foreach_get("vector", N)
    P, N = P.reshape(-1, 3), N.reshape(-1, 3) * (1 if N.reshape(-1, 3)[:, 1].mean() < 0 else -1)
    out = []
    for part, n, a, b, flat in kinds:
        ix = [i for i, q in enumerate(names) if part in q]
        k = np.flatnonzero((N[:, 2] > flat) & (P[:, 1] > WALL + 2.2) & (P[:, 2] > -5.5))
        if not ix or not len(k):
            continue
        k = rng.choice(k, min(n, len(k)), replace=False); m = len(k)
        out.append((P[k] - [0, 0, .12], np.stack([rng.normal(0, .12, m), rng.normal(0, .12, m), rng.uniform(0, 6.28, m)], -1), rng.uniform(a, b, m), rng.choice(ix, m)))
    if out:
        return scatter("tunnel_green", *(np.concatenate(q) for q in zip(*out)), coll, C)


def lagoon_rock():
    """Тот же камень, что у островов, но темнее: луна светит прямо в этот склон."""
    n = im.Nodes("tunnel_isle"); d = os.path.join(ASSETS, "textures", "rock_face_03")
    bu = n.node("ShaderNodeBump", Strength=1.0, Distance=1.3, Height=n.ma("ADD", n.img(d + "/Displacement.jpg", False, .3, 15), n.noise(1.1, det=9)))
    return im.rock_base(n, n.hsv(n.img(d + "/Diffuse.jpg", True, .3, 15), 1, .34), n.img(d + "/Rough.jpg", False, .3, 15), bu, 1.9)


def lantern(C, x, y, z, body, glass):
    """Настенный фонарь: тёмный корпус, тёплое стекло и точечный свет перед камнем."""
    box("tunnel_lamp", (.34, .16, .30), (x, y + .10, z), body, C, bev=.02)
    box("tunnel_glass", (.24, .10, .20), (x, y, z), glass, C, bev=.03)
    li = bpy.data.lights.new("tunnel_light", "POINT")
    li.color, li.energy, li.shadow_soft_size = LAMP, 520, .14
    add(bpy.data.objects.new("tunnel_light", li), C).location = (x, y - 1.0, z)


def bore(C, x0, mat, side):
    """Нутро: свод и дно закрывают небо, стену освещают фонари, между ними — слабый общий свет."""
    # пол выше насыпи (-1.5), иначе в сценах на земле из него торчала бы насыпь
    for name, z in (("tunnel_roof", 5.6), ("tunnel_floor", -1.4)):
        box(name, (2 * HALF, WALL + 10, .4), (x0, (WALL - 4) / 2, z), mat, C, bev=0)
    # стена за спиной: без неё дневное небо светит в тоннель и на подмене локации стена скачком светлеет
    box("tunnel_back", (2 * HALF, .4, 9.2), (x0, -7.0, 1.2), mat, C, bev=0)
    # дальний торец: за ним уже другая локация, а в открытый проём светило бы низкое солнце гор
    box("tunnel_end", (.4, WALL + 10, 9.2), (x0 - side * HALF, (WALL - 4) / 2, 1.8), mat, C, bev=0)
    body = principled("tunnel_lamp", (.03, .03, .032), .5, .6)
    glass = emission("tunnel_glass", LAMP, 3.2); glass["nohaze"] = 1; glass.cycles.emission_sampling = "NONE"
    for i in range(4):
        u = (i - 1.5) * STEP
        lantern(C, x0 + u, float(face(np.array([u]), np.array([2.55]))[0]) - .22, 2.55, body, glass)
    li = bpy.data.lights.new("tunnel_fill", "AREA"); li.shape, li.size, li.size_y = "RECTANGLE", 2 * HALF, 1.0
    li.color, li.energy = (1.0, .86, .70), 3800
    o = add(bpy.data.objects.new("tunnel_fill", li), C)
    o.location, o.rotation_euler = (x0, .6, 4.6), (math.radians(52), 0, 0)
    o.visible_camera = False


def face(u, z):
    """Скальная стена тоннеля: крупные уступы и трещины, кверху переходит в свод, у портала уходит за склон."""
    q = [u, 0 * u, z]
    y = WALL + .15 - 1.15 * (fbm3(q, .16, 4, 77) * .8 + .35) - .85 * fbm3(q, .38, 7, 78, kind="r")
    return y - .16 * np.maximum(z - 2.6, 0) ** 2 + 3.0 * ss(HALF - 11, HALF - 2, np.abs(u))


def build(C, x0, kind):
    """kind: lagoon — въезд из лагуны, space_out/space_in — выезд в космос и въезд из него, alps — выезд к горам."""
    grey = lambda: rock("tunnel_moon", "moon_rock_01", 17, .25, 1.0, (.80, .84, .92))
    side, land, mat, seed = {
        "lagoon": (-1, True, lagoon_rock, 3), "space_out": (1, False, grey, 5), "space_in": (-1, False, grey, 8),
        "alps": (1, True, lambda: rock("tunnel_alps", "rock_face_03", 14, .45, 1.0, (1.0, .98, .95), .85), 12)}[kind]
    wall = rock("tunnel_wall", "rock_face_03", 9, .35, .75, (.96, .97, 1.0), x0=x0)
    h = hill(C, x0, mat(), side, land, seed)
    lit = [h]
    if kind == "lagoon":
        green(C, h, "lib_isle_flora", 41, (("shrub", 900, .8, 2.4, .25), ("rooibos", 500, .8, 2.0, .25), ("grass", 1500, 1.6, 3.4, .15), ("tree_small", 60, .5, 1.1, .55)))
    if kind == "alps":
        lit += [green(C, h, "lib_shrub", 42, (("bush", 1700, .9, 2.8, .30),)), green(C, h, "lib_turf", 43, (("", 2600, .8, 1.5, .30),))]
    # склон обращён к поезду теневой стороной, и на выезде окно почти чернело бы: в космосе его подсвечивает Земля, днём — небо
    fill = {"alps": (165, 40, (.80, .88, 1.0), 1.5, 25)}.get(kind) or (None if land else (128 * side, 34, (.62, .76, 1.0), 1.1, 6))
    if fill:
        c = bpy.data.collections.new("tunnel_fill")
        for q in lit:
            if q: c.objects.link(q)
        o = sun(bpy.context.scene, *fill)
        o.light_linking.receiver_collection = c
    # вторая половина и стена одинаковы в обеих сценах: на подмене вида камень обязан совпасть
    d = np.linspace(-HALF, HALF, 1300); h = np.linspace(-3.2, 5.6, 150)
    uu, zz = np.meshgrid(d, h, indexing="ij")
    y = face(uu, zz)
    fast_mesh("tunnel_wall", np.stack([x0 + uu, y, zz], -1).reshape(-1, 3), grid_faces(len(d), len(h)), wall, C)
    bore(C, x0, wall, side)
