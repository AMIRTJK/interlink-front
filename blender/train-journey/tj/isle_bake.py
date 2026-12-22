"""Сборка скальных массивов: ядро из isle_sdf обшивается настоящими сканами скал, на готовой форме ищутся места
для растений, лиан и водопадов. Считается один раз и кэшируется в gen/, поэтому не зависит от куска рендера."""
from world import *
from mathutils.bvhtree import BVHTree
import isle_sdf as sdf

VER = 5
PATH = os.path.join(ROOT, "gen", f"isles_v{VER}.npz")
SHRINK = .06                                                # ядро утоплено под обшивку
NA = 24                                                      # направлений поиска русла вокруг острова


def scan_patch(model, tris):
    """Скан стены как рельеф: координаты вдоль средней плоскости (u, v), высота h, развёртка и отступ от края."""
    ms, allo = append_model(model)
    o = next(q for q in ms if q.name.split(".")[0] == model)
    o.modifiers.clear()
    m = o.modifiers.new("d", "DECIMATE")
    m.ratio = min(1, tris / sum(len(p.vertices) - 2 for p in o.data.polygons))
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = e.to_mesh()
    me.calc_loop_triangles()
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3)
    t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); t = t.reshape(-1, 3)
    l = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("loops", l)
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)[l].reshape(-1, 3, 2)
    e.to_mesh_clear()
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    N = n.sum(0); N /= np.linalg.norm(N)
    T = np.cross((0, 0, 1), N); T /= np.linalg.norm(T)
    B = np.cross(N, T)
    q = v - v.mean(0)
    u = np.stack([q @ T, q @ B, q @ N], -1)
    sz = max(np.ptp(u[:, 0]), np.ptp(u[:, 1]))
    u[:, :2] -= (u[:, :2].max(0) + u[:, :2].min(0)) / 2
    u[:, 2] -= np.median(u[:, 2])
    u /= sz
    ed = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1)
    ue, c = np.unique(ed, axis=0, return_counts=True)
    bv = u[np.unique(ue[c == 1]), :2]
    dist = np.min(np.hypot(u[:, None, 0] - bv[None, :, 0], u[:, None, 1] - bv[None, :, 1]), 1)
    for q_ in allo:
        bpy.data.objects.remove(q_, do_unlink=True)
    return dict(u=u, t=t, uv=uv, edge=dist)


def poisson(p, r, rng, n=99999):
    keep = []
    for i in rng.permutation(len(p)):
        if all(np.dot(p[i] - p[k], p[i] - p[k]) > r[i] ** 2 for k in keep):
            keep.append(i)
            if len(keep) >= n:
                break
    return np.array(keep)


def skin(g, v, q, scans, rng, ground):
    """Накладывает сканы на ядро: параллельная проекция на поверхность, рельеф скана — вдоль нормали."""
    c = v[q].mean(1)
    n = g.normal(c)
    side = (n[:, 2] < .62) & ((c[:, 2] > -.12) if ground else True)
    V, F, UV, M = [], [], [], []
    off = 0
    SF = .7 * g.S + .3 * g.D                               # мелочь даёт сам скан, ядро нужно сглаженное
    for size, gap, share in ((.92, .33, 1.0), (.46, .24, .5)):
        cand = np.flatnonzero(side)
        cand = rng.choice(cand, min(len(cand), 2600), replace=False)
        keep = cand[poisson(c[cand], np.full(len(cand), gap), rng)]
        keep = keep[rng.random(len(keep)) < share]
        for i in keep:
            si = int(rng.integers(0, len(scans)))
            sc = scans[si]
            s = size * rng.uniform(.75, 1.25)
            N = n[i] * (1, 1, .75); N = N / np.linalg.norm(N)
            T = np.cross((0, 0, 1), N)
            if np.linalg.norm(T) < .15:
                T = np.array((1., 0, 0))
            T = T / np.linalg.norm(T); B = np.cross(N, T)
            a = rng.normal(0, .22) + (math.pi if n[i][2] < -.45 and rng.random() < .5 else 0)
            T, B = T * math.cos(a) + B * math.sin(a), -T * math.sin(a) + B * math.cos(a)
            u = sc["u"]
            p0 = c[i] + s * (u[:, :1] * T + u[:, 1:2] * B)
            hs = np.linspace(.42, -.42, 29) * max(s, .5)
            P = p0[:, None] + hs[None, :, None] * N
            d = g.at(P, SF)
            cr = (d[:, :-1] > 0) & (d[:, 1:] <= 0)
            ok = cr.any(1)
            k = cr.argmax(1)
            r = np.arange(len(k))
            d0, d1 = d[r, k], d[r, k + 1]
            hh = hs[k] + (hs[k + 1] - hs[k]) * d0 / np.where(ok, d0 - d1, 1)
            hit = p0 + hh[:, None] * N
            nn = g.normal(hit)
            ok &= (nn @ N) > .30
            bad = np.flatnonzero(~ok & (sc["edge"] > .02))[::3]
            if len(bad):                                     # край, где скан сходит с ядра, тоже уводим вглубь
                eb = np.min(np.hypot(u[:, None, 0] - u[None, bad, 0], u[:, None, 1] - u[None, bad, 1]), 1)
            else:
                eb = np.ones(len(u))
            sink = .13 * s * (1 - tr.ss(0, .10, np.minimum(sc["edge"], eb * 1.2))) - .01 * s
            w = nn * .6 + N * .4
            w /= np.linalg.norm(w, axis=1, keepdims=True)
            pv = hit + w * (u[:, 2:3] * s * 1.05 - sink[:, None])
            t = sc["t"][ok[sc["t"]].all(1)]
            uv = sc["uv"][ok[sc["t"]].all(1)]
            e = np.linalg.norm(pv[t] - pv[np.roll(t, 1, 1)], axis=2).max(1)
            m = (e < .16 * s) & (g.at(pv[t].reshape(-1, 3)).reshape(-1, 3).max(1) > -SHRINK - .02)
            t, uv = t[m], uv[m]
            if len(t) < 300:
                continue
            us, inv = np.unique(t, return_inverse=True)
            V.append(pv[us]); F.append(inv.reshape(-1, 3) + off); UV.append(uv); M.append(np.full(len(t), si + 1, np.int8))
            off += len(us)
    return np.concatenate(V), np.concatenate(F), np.concatenate(UV), np.concatenate(M), len(M)


def bake_asset(i, scans):
    spec = sdf.SPECS[i]
    rng = np.random.default_rng(500 + i)
    g = sdf.Grid(spec, 100 + i * 31)
    v, q = g.mesh(SHRINK)
    ground = bool(spec.get("ground"))
    pv, pf, puv, pm, np_ = skin(g, v, q, scans, rng, ground)
    core = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    V = np.concatenate([v, pv]).astype(np.float32)
    F = np.concatenate([core, pf + len(v)]).astype(np.int32)
    UV = np.concatenate([np.zeros((len(core), 3, 2), np.float32), puv]).astype(np.float32)
    M = np.concatenate([np.zeros(len(core), np.int8), pm])
    bvh = BVHTree.FromPolygons(V.tolist(), F.tolist(), all_triangles=True)
    # места для растительности: видимые снаружи точки поверхности
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    n = np.cross(b - a, c - a)
    ar = np.linalg.norm(n, axis=1)
    n /= ar[:, None] + 1e-12
    k = rng.choice(len(F), 40000, p=ar / ar.sum())
    r1, r2 = np.sqrt(rng.random(len(k))), rng.random(len(k))
    P = a[k] * (1 - r1)[:, None] + b[k] * (r1 * (1 - r2))[:, None] + c[k] * (r1 * r2)[:, None]
    n = n[k]
    out = []
    for p, nn in zip(P, n):
        o = Vector(p + nn * .006)
        dv = nn + np.array([0, 0, .35]); dv /= np.linalg.norm(dv)
        if bvh.ray_cast(o, Vector(dv), .22)[0] is not None:
            continue
        up = bvh.ray_cast(o, Vector((0, 0, 1)), 3)[3]
        dn = bvh.ray_cast(Vector(p + nn * .03), Vector((0, 0, -1)), 3)[3]
        if up is not None and up < .06:
            continue
        out.append((*p, *nn, 3.0 if up is None else up, 3.0 if dn is None else dn))
    pts = np.array(out, np.float32)
    # русла: для каждого направления край верхней кромки и профиль передней стенки под ним
    lips, prof = np.full((NA, 12, 3), np.nan, np.float32), np.full((NA, 40), np.nan, np.float32)
    zs = np.linspace(0, -2.6 if not ground else -1.6, 40)
    for j in range(NA):
        al = 2 * math.pi * j / NA
        dr = np.array([math.cos(al), math.sin(al)])
        path = []
        for r in np.arange(.02, 1.5, .02):
            h = bvh.ray_cast(Vector((dr[0] * r, dr[1] * r, 2.2)), Vector((0, 0, -1)), 6)
            if h[0] is None:
                break
            path.append((r, h[0].z))
        path = np.array(path)
        if len(path) < 14:
            continue
        # ищем место, за которым рельеф обрывается
        z = path[:, 1]
        drop = z[:-4] - z[4:]
        e = np.flatnonzero(drop > .16)
        e = e[e > 8]
        if not len(e):
            e = np.array([len(path) - 3])
        e = int(e[np.argmax(z[e] - .4 * np.abs(path[e, 0] - .6))])
        seg = path[max(0, e - 22):e + 1]
        zz = np.minimum.accumulate(seg[:, 1])                 # вода течёт только вниз
        s_ = np.linspace(0, len(seg) - 1, 12)
        rr, zz = np.interp(s_, np.arange(len(seg)), seg[:, 0]), np.interp(s_, np.arange(len(seg)), zz)
        lips[j] = np.stack([dr[0] * rr, dr[1] * rr, zz], -1)
        for k_, dz in enumerate(zs):
            h = bvh.ray_cast(Vector((dr[0] * 2.4, dr[1] * 2.4, float(zz[-1] + dz - .03))), Vector((-dr[0], -dr[1], 0)), 4.8)
            if h[0] is not None:
                prof[j, k_] = h[0].x * dr[0] + h[0].y * dr[1]
    print("ISLE", i, "patches", np_, "tris", len(F), "pts", len(pts), flush=True)
    return dict(V=V, F=F, UV=UV, M=M, pts=pts, lips=lips, prof=prof)


def bake():
    t = __import__("time").time()
    scans = [scan_patch("rock_face_01", 5200), scan_patch("rock_face_02", 5200)]
    d = {}
    for i in range(len(sdf.SPECS)):
        for k, v in bake_asset(i, scans).items():
            d[f"{k}{i}"] = v
    np.savez(PATH + ".tmp.npz", **d)
    os.replace(PATH + ".tmp.npz", PATH)
    print("isle bake", round(__import__("time").time() - t, 1), flush=True)


_D = None


def load():
    global _D
    if _D is None:
        if not os.path.exists(PATH):
            bake()
        _D = dict(np.load(PATH))
    return _D


def asset_mesh(i, mats):
    """Сетка массива; материалы: ядро и по одному на каждый скан."""
    d = load()
    V, F, UV, M = (d[f"{k}{i}"] for k in ("V", "F", "UV", "M"))
    me = bpy.data.meshes.new(f"isle_mass{i}")
    me.vertices.add(len(V)); me.vertices.foreach_set("co", V.ravel())
    me.loops.add(len(F) * 3); me.loops.foreach_set("vertex_index", F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(len(F), dtype=np.int32) * 3)
    me.update(calc_edges=True)
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", UV.ravel())
    me.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set("material_index", M.astype(np.int32))
    return me

