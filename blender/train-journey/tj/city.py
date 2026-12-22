"""Вечерний город: сборка кварталов, набережных, панорамы, моста, лодок и потока машин; положение в каждый момент — pose_cars()."""
from city_plan import *
import city_blocks, city_boats, city_bridge, city_cars, city_edge, city_light, city_people, city_shore, city_street
from city_props import library_props

FLEET = (("sedan", "black"), ("hatch", "red"), ("suv", "white"), ("wagon", "grey"), ("van", "white"), ("sedan", "silver"), ("hatch", "blue"), ("suv", "black"), ("wagon", "green"), ("sedan", "sand"))
KINDS, TONES = ("sedan", "hatch", "suv", "wagon", "sedan", "van", "hatch"), ("white", "black", "silver", "blue", "grey", "red", "sand", "green")


def build(C, cx0, cx1, rng):
    """Расстановка не зависит от cx0..cx1: у каждого раздела свой генератор, а невидимое отсекает visible()."""
    if CULL[1] < 1130 or CULL[0] > 2900:
        return None
    mats, X = materials_cached(), city_light.Extras()
    if visible(1670., 300., 420):
        G, X = city_blocks.build_blocks(C); G.build("blocks", mats, C)
    city_street.ground(C)
    I, T, P, L = city_street.furniture(C, np.random.default_rng(61), X)
    city_street.park(C, np.random.default_rng(62), T, I)
    city_edge.slope(C, T, I); city_edge.hills(C)
    far = [city_shore.skyline(C).build("skyline", mats, C), city_shore.waterfront(C, I, T, L).build("waterfront", mats, C), city_shore.headland(C, T).build("headland", mats, C)]
    far.append(city_bridge.bridge(C, I, L))
    put("street_kit", library_props(), I, C)
    put("street_trees", palette("lib_citytree", [tree("lime_a", 1), tree("lime_b", 2, 10.5, 3.6, 3.0, 32000), tree("lime_c", 3, 7.6, 2.6, 2.4, 20000), hedge("hedge", 4)]), T, C)
    put("people", city_people.crowd(), P, C)
    put("parked", palette("lib_parked", [bpy.data.objects.new(f"{k}_{c}", city_cars.car_mesh(f"p_{k}_{c}", k, c, False)) for k, c in FLEET]), city_street.parked(np.random.default_rng(63)), C)
    ferry = city_boats.boats(C)
    city_light.lamps(C, X, L); city_light.letters(C, X)
    if visible(3000., 100., 1200):
        mesh_obj("bay", [(QUAY, 54, -7.0), (2330, 54, -7.0), (2330, 30, -7.0), (12000, 30, -7.0), (12000, 9000, -7.0), (QUAY, 9000, -7.0)], [(0, 1, 2, 3, 4, 5)], bay_water(), C, smooth=False)
    return {"cars": cars(C), "ferry": ferry, "glow": city_light.dusk(C, far)}


def bay_water():
    """Вечерняя вода: рябь вытягивает отражения огней в дорожки, порывы ветра оставляют матовые пятна."""
    m, nt, b, out = new_mat("bay_water")
    N, L = nt.nodes, nt.links
    b.inputs["Base Color"].default_value = (.008, .016, .026, 1)
    b.inputs["IOR"].default_value = 1.33
    geo, mp = N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (.30, 1.0, 1)
    L.new(geo.outputs["Position"], mp.inputs[0])
    g, r = N.new("ShaderNodeTexNoise"), N.new("ShaderNodeMapRange"); g.inputs["Scale"].default_value, g.inputs["Detail"].default_value = .016, 4
    L.new(mp.outputs[0], g.inputs["Vector"]); L.new(g.outputs[0], r.inputs[0])
    for i, v in ((1, .42), (2, .62), (3, .045), (4, .13)): r.inputs[i].default_value = v
    L.new(r.outputs[0], b.inputs["Roughness"])
    prev = None
    for sc, st in ((.35, .10), (1.7, .045)):
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = sc, 3
        L.new(mp.outputs[0], n.inputs["Vector"])
        bu = N.new("ShaderNodeBump"); bu.inputs["Strength"].default_value, bu.inputs["Distance"].default_value = 1, st
        L.new(n.outputs[0], bu.inputs["Height"])
        if prev: L.new(prev, bu.inputs["Normal"])
        prev = bu.outputs[0]
    L.new(prev, b.inputs["Normal"])
    return m


# ---------- движение ----------
def cars(C):
    """Поток по четырём полосам: с холма вдоль набережной на мост и обратно. Полоса едет с одной скоростью, поэтому никто не сталкивается."""
    ta, tb = (CULL[0] - 20) / V, (CULL[1] + 60) / V
    end, rng, lib, out = ALEN[-1], np.random.default_rng(77), {}, []
    for lane, (off, sp) in enumerate(((4.7, 13.5), (1.8, 17.0), (1.8, 16.0), (4.7, 13.0))):
        fwd, s, i = lane < 2, 0.0, 0
        while s < end - 12:
            s += float(rng.uniform(22, 74)); k, c, r = KINDS[int(rng.integers(0, 7))], TONES[int(rng.integers(0, 8))], rng.random(); i += 1
            key = ("bus", "bus") if r < .07 and off > 3 else ("sedan", "taxi") if r < .22 else (k, c)
            tt = np.linspace(ta, tb, 24); x, y, z, a = on_road(_way(s, sp, tt, fwd, end), off if fwd else -off)
            if not np.any(np.abs(x - V * tt) < .36 * (y + 2.3) + 45):
                continue
            if key not in lib:
                lib[key] = city_cars.bus_mesh("bus", (.50, .06, .05)) if key[0] == "bus" else city_cars.car_mesh("m_" + "_".join(key), key[0], key[1], True, key[1] == "taxi")
            e = add(bpy.data.objects.new(f"car{lane}_{i}", lib[key]), C); near = np.min(np.where(np.abs(x - V * tt) < .36 * (y + 2.3) + 45, y, 1e9))
            if near < 70:                                    # у дальних машин пятно света на асфальте уже не видно
                li = bpy.data.lights.new("beam", "SPOT"); li.energy, li.color, li.spot_size, li.spot_blend, li.shadow_soft_size = 900, (1, .90, .74), math.radians(64), .7, .08
                h = add(bpy.data.objects.new("beam", li), C); h.parent = e; h.location = (2.6 if key[0] != "bus" else 6.2, 0, .70); h.rotation_euler = Vector((1, 0, -.13)).to_track_quat("-Z", "Y").to_euler(); h.visible_glossy = False; li.cycles.max_bounces = 1
            out.append((e, s, sp, off, fwd, end))
    return out


def _way(s, sp, t, fwd, end):
    q = (s + sp * (np.asarray(t, float) - 40)) % end
    return q if fwd else end - q


def pose_cars(city, t, frame):
    for e, s, sp, off, fwd, end in city["cars"]:
        x, y, z, a = on_road(_way(s, sp, t, fwd, end), off if fwd else -off)
        e.location = (float(x), float(y), float(z)); e.rotation_euler = (0, 0, float(a) + (0 if fwd else math.pi))
        e.keyframe_insert("location", frame=frame); e.keyframe_insert("rotation_euler", frame=frame)
    if city["ferry"]:
        city_boats.pose_ferry(city["ferry"], t, frame)
    city_light.pose_dusk(city["glow"], t)
