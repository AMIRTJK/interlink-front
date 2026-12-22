"""Фигуры прохожих: тело из капсул, сплавленное воксельным ремешем; одежда раскрашена по частям тела."""
from city_tree import *

SKIN, HAIR = (.42, .26, .18), (.05, .035, .025)


def _capsule(bm, a, b, ra, rb, k=10):
    pts = []
    for p, r in ((a, ra), (b, rb)):
        for i in range(k // 2 + 1):
            t = math.pi * i / (k // 2)
            for j in range(k):
                f = 2 * math.pi * j / k
                pts.append(bm.verts.new((p[0] + r * math.sin(t) * math.cos(f), p[1] + r * math.sin(t) * math.sin(f), p[2] + r * math.cos(t))))
    bmesh.ops.remove_doubles(bm, verts=pts, dist=1e-5)
    pts = [v for v in pts if v.is_valid]
    r = bmesh.ops.convex_hull(bm, input=pts)
    bmesh.ops.delete(bm, geom=list({g for g in r["geom_interior"] + r["geom_unused"] if isinstance(g, bmesh.types.BMVert)}), context="VERTS")


def person(name, seed, stride=.0, coat=.0, skirt=False, bag=False, hue=(.10, .11, .14), legs=(.05, .055, .07), arm=.12, h=1.75, doll=False):
    rng = np.random.default_rng(seed); k = h / 1.75
    c1, c2 = np.array(hue), np.array(legs)
    P = lambda x, y, z: np.array((x, y, z)) * k                       # лицом к +X
    hipz, sh = .94, 1.44
    parts = [(P(0, 0, 1.60), P(.02, 0, 1.68), .095 * k, .10 * k, SKIN), (P(-.025, 0, 1.68), P(-.02, 0, 1.70), .108 * k, .10 * k, HAIR), (P(0, 0, 1.45), P(.0, 0, 1.58), .055 * k, .05 * k, SKIN),
             (P(0, -.10, 1.36), P(0, .10, 1.36), .115 * k, .115 * k, c1), (P(0, 0, 1.28), P(0, 0, 1.02), .15 * k, .135 * k, c1), (P(0, -.07, hipz), P(0, .07, hipz), .125 * k, .125 * k, c1)]
    for sg in (-1, 1):
        f = stride * sg; kn, ft = P(f * .30 + .03, sg * .09, .50), P(f * .62 - (.10 if f < 0 else 0), sg * .09, .08 + (.10 if f < 0 else 0))
        parts += [(P(0, sg * .085, .90), kn, .085 * k, .062 * k, c2), (kn, ft, .060 * k, .042 * k, c2 if not skirt else np.array(SKIN) * .8), (ft + P(-.03, 0, -.03), ft + P(.14, 0, -.045), .045 * k, .035 * k, (.03, .025, .022))]
        el, ha = P(-f * .22 - .02, sg * (.20 + arm * .3), 1.14), P(-f * .42 + .08, sg * (.20 + arm * .2), .92)
        parts += [(P(0, sg * .19, sh - .04), el, .062 * k, .048 * k, c1 * .95), (el, ha, .046 * k, .036 * k, c1 * .95), (ha, ha + P(.02, 0, -.07), .040 * k, .030 * k, SKIN)]
    if coat > 0:
        parts.append((P(0, 0, 1.05), P(0, 0, 1.0 - coat), .15 * k, (.17 + .10 * coat) * k, c1))
    if skirt:
        parts.append((P(0, 0, .98), P(0, 0, .62), .14 * k, .20 * k, c2))
    if bag:
        parts.append((P(-.04, .30, .98), P(.08, .30, .78), .07 * k, .09 * k, (.20, .10, .05)))
    bm = bmesh.new()
    for a, b, ra, rb, c in parts:
        _capsule(bm, a, b, ra, rb)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = add(bpy.data.objects.new(name, me))
    m = o.modifiers.new("r", "REMESH"); m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", .022, True
    q = o.modifiers.new("s", "SMOOTH"); q.factor, q.iterations = .5, 2
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    n = len(out.polygons); cen = np.empty(n * 3, np.float32); out.polygons.foreach_get("center", cen); cen = cen.reshape(-1, 3)
    D = []
    for a, b, ra, rb, c in parts:                            # цвет берём у ближайшей части тела
        ab = b - a; t = np.clip((cen - a) @ ab / (ab @ ab + 1e-9), 0, 1); D.append(np.linalg.norm(cen - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t))
    col = np.array([p[4] for p in parts], np.float32)[np.argmin(np.stack(D), 0)]
    if doll:
        col = np.where(np.linalg.norm(col - np.array(SKIN), axis=1, keepdims=True) < .05, np.array((.75, .73, .70)), col)
    at = out.attributes.new("col", "FLOAT_COLOR", "FACE"); at.data.foreach_set("color", np.concatenate([col, np.ones((n, 1))], 1).astype(np.float32).ravel())
    out.materials.clear(); out.materials.append(materials_cached()[PAINT]); out.name = name
    return bpy.data.objects.new(name, out)


def crowd():
    """Набор прохожих: 0–6 идут, 7–9 стоят, 10–11 манекены."""
    return palette("lib_people", [
        person("walk_a", 1, .55, .35, hue=(.045, .05, .065)), person("walk_b", 2, -.6, .55, hue=(.30, .22, .13), bag=True, h=1.68), person("walk_c", 3, .7, 0, hue=(.24, .055, .045), legs=(.05, .07, .13), h=1.80),
        person("walk_d", 4, -.5, .15, True, hue=(.38, .36, .33), legs=(.10, .035, .05), bag=True, h=1.66), person("walk_e", 5, .6, 0, hue=(.08, .14, .12), legs=(.16, .14, .11)), person("walk_f", 6, -.65, .5, hue=(.12, .12, .13), h=1.83),
        person("walk_g", 7, .45, .2, hue=(.33, .28, .10), legs=(.04, .04, .05), h=1.62), person("stand_a", 8, .08, .3, hue=(.06, .07, .10), arm=.2), person("stand_b", 9, .12, 0, True, hue=(.36, .10, .11), legs=(.05, .05, .06), h=1.67),
        person("stand_c", 10, .05, 0, hue=(.40, .40, .40), legs=(.06, .07, .10), arm=.3, h=1.78), person("doll_a", 11, .15, .2, True, hue=(.45, .12, .10), legs=(.12, .12, .13), doll=True), person("doll_b", 12, .1, .5, hue=(.12, .16, .24), legs=(.4, .38, .34), doll=True)])
