"""Настоящий свет города: витрины, фонари, подсветка фасадов, фары; объёмные буквы вывесок."""
from city_plan import *
from city_shop import Extras


def joined(area):
    """Соседние окна одной витрины светят одинаково: длинная лампа вместо нескольких коротких ускоряет кадр, а вид не меняет.
    В боковых улицах цвет соседних витрин издали сливается, там одна лампа служит всему фасаду."""
    out = []
    for p, n, w, h, c, e in area:
        p, n = np.asarray(p, float), np.asarray(n, float)
        if out:
            q, m, w0, h0, c0, e0 = out[-1]; d = p - q; L = float(np.linalg.norm(d)); deep = min(p[1], q[1]) > 100
            if n @ m > .99 and abs(d @ n) < .1 and abs(d[2]) < (.6 if deep else .1) and (deep or np.allclose(c, c0)) and L < (w + w0) / 2 + (6 if deep else 1.6) and L + (w + w0) / 2 < (19 if deep else 13):
                a, b = q - d / L * w0 / 2, p + d / L * w / 2
                out[-1] = ((a + b) / 2, m, float(np.linalg.norm(b - a)), max(h, h0), tuple((np.array(c0) * e0 + np.array(c) * e) / (e + e0)), e + e0); continue
        out.append((p, n, w, h, c, e))
    return out


def lamps(C, X, pts):
    n = [0, 0, 0]
    # фонари над подъездами в глубине кварталов не видны, вместо них хватает отсвета окон
    door = [(*p, (c, e)) for p, c, e in X.point if p[1] < 100]
    for i, (p, nn, w, h, c, e) in enumerate(joined(X.area)):
        if not visible(p[0], p[1], 15): continue
        li = bpy.data.lights.new(f"shop{i}", "AREA"); li.shape, li.size, li.size_y, li.energy, li.color = "RECTANGLE", w, h, e, c
        o = add(bpy.data.objects.new(f"shop{i}", li), C); o.location = p; o.rotation_euler = (Vector(nn) + Vector((0, 0, -.55))).to_track_quat("-Z", "Z").to_euler()
        o.visible_camera = o.visible_glossy = False; n[0] += 1
    for i, (p, q, c, e, ang) in enumerate(X.spot):
        if not visible(p[0], p[1], 15): continue
        li = bpy.data.lights.new(f"wash{i}", "SPOT"); li.energy, li.color, li.spot_size, li.spot_blend, li.shadow_soft_size = e, c, math.radians(ang), .8, .1
        o = add(bpy.data.objects.new(f"wash{i}", li), C); o.location = p; o.rotation_euler = Vector(np.asarray(q) - np.asarray(p)).to_track_quat("-Z", "Y").to_euler(); n[1] += 1
    kinds = {"road": (3400, (1, .72, .42), .28), "walk": (900, (1, .66, .34), .24), "quay": (1100, (1, .66, .34), .2), "walk2": (1800, (1, .66, .34), .3), "quay2": (2200, (1, .66, .34), .3), "deck": (2600, (1, .72, .42), .3), "far": (15000, (1, .68, .36), .5)}
    for i, (x, y, z, k) in enumerate([*pts, *door]):
        if not visible(x, y, 28): continue
        e, c, r = kinds[k] if isinstance(k, str) else (k[1], k[0], .1)
        li = bpy.data.lights.new(f"street{i}", "POINT"); li.energy, li.color, li.shadow_soft_size = e, c, r
        o = add(bpy.data.objects.new(f"street{i}", li), C); o.location = (x, y, z); o.visible_glossy = k == "road"; n[2] += 1
    for o in C.objects:                                      # второй отскок света ламп на глаз неотличим, а лучей требует вдвое больше
        if o.type == "LIGHT": o.data.cycles.max_bounces = 1
    print("LAMPS", n)


def letters(C, X):
    """Вывески: одинаковые слова делят одну сетку, цвет свечения берётся из цвета объекта."""
    q = Net("c_letters"); m = q.surface(q.node("Emission", {0: q.node("ObjectInfo", out="Color")})); font, cache = None, {}
    for i, (word, p, u, n, h, c) in enumerate(X.text):
        if not visible(p[0], p[1], 8): continue
        if word not in cache:
            if font is None: font = bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf")
            cu = bpy.data.curves.new(word, "FONT"); cu.body, cu.font, cu.size, cu.align_x, cu.extrude, cu.resolution_u = word, font, 1.0, "CENTER", .05, 3
            t = add(bpy.data.objects.new(word, cu)); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear(); me.materials.append(m); cache[word] = me
        o = add(bpy.data.objects.new(f"sign{i}", cache[word]), C); o.color = (*c, 1)
        u, n = Vector(u), Vector(n); o.matrix_world = Matrix.Translation(Vector(p)) @ Matrix((u, (0, 0, 1), n)).transposed().to_4x4() @ Matrix.Scale(h * 1.25, 4)


def dusk(C, far):
    """Отсвет заката и свет восточного неба только для дальнего берега: ближние кварталы освещают фонари."""
    rc = bpy.data.collections.new("dusk_receivers")
    for o in far:
        if o: rc.objects.link(o)
    a = sun_like("afterglow", -66, 7, (1, .46, .24), 24); b = sun_like("eastsky", 150, 38, (.52, .60, 1.0), 70)
    for o in (a, b): add(o, C); o.light_linking.receiver_collection = rc
    return a, b


def sun_like(name, az, el, color, ang):
    li = bpy.data.lights.new(name, "SUN"); li.angle, li.color, li.energy = math.radians(ang), color, 0.0
    o = bpy.data.objects.new(name, li); o.rotation_euler = sun_dir(az, el).to_track_quat("Z", "Y").to_euler()
    o.visible_glossy = False
    return o


def pose_dusk(g, t):
    a, b = np.interp(t, [32, 36, 41, 46], [0, .85, .50, 0]), np.interp(t, [31, 35, 44, 50], [0, .30, .30, 0])
    g[0].data.energy, g[1].data.energy = float(a), float(b)
