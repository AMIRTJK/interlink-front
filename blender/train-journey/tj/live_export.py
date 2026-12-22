"""Выгрузка предметов для интерактивного слоя: облегчённые сетки, развёртки, запечённое самозатенение, камера, препятствия."""
import sys, os, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabin_scene import *
from mathutils.bvhtree import BVHTree

OUT = os.path.join(ROOT, "live", "assets"); os.makedirs(OUT, exist_ok=True)
C = Cabin(8, 100, True); s = C.s
bpy.context.view_layer.update()
blob, meshes = bytearray(), {}


def decimate(o, ratio):
    if ratio < 1:
        m = o.modifiers.new("dec", "DECIMATE"); m.ratio = ratio


def grab(o):
    """Готовая сетка объекта в мировых координатах: вершины с разрывами по развёртке и нормалям."""
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
    n = len(me.loop_triangles); li = np.zeros(n * 3, int); me.loop_triangles.foreach_get("loops", li)
    vi = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", vi)
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    no = np.zeros(len(me.loops) * 3); me.corner_normals.foreach_get("vector", no); no = no.reshape(-1, 3)
    uv = np.zeros((len(me.loops), 2))
    if me.uv_layers:
        me.uv_layers[0].data.foreach_get("uv", uv.ravel()) if False else None
        u = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get("uv", u); uv = u.reshape(-1, 2)
    mi = np.zeros(n, int); me.loop_triangles.foreach_get("material_index", mi)
    W = np.array(e.matrix_world); e.to_mesh_clear()
    P = co[vi[li]] @ W[:3, :3].T + W[:3, 3]
    N = no[li] @ np.linalg.inv(W[:3, :3]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    if np.linalg.det(W[:3, :3]) < 0:
        P, N, q = P.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3), N.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3), li.reshape(-1, 3)[:, ::-1].ravel()
        uvv = uv[q]
    else:
        uvv = uv[li]
    return P, N, uvv, mi, [m.name if m else "" for m in o.data.materials]


def occlusion(P, N, tris, reach):
    """Доля неба, видимая вершиной: лучи по полусфере в пределах самого предмета."""
    bv = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(k) for k in t) for t in tris])
    r = np.random.default_rng(5); K = 40
    d = r.normal(size=(K, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    out = np.ones(len(P))
    for i in range(len(P)):
        n = N[i]; q = d + n * 1.02; q /= np.linalg.norm(q, axis=1, keepdims=True)
        o = Vector(P[i] + n * reach * .012); h = 0.0
        for v in q:
            z = bv.ray_cast(o, Vector(v), reach)[3]
            h += 0 if z is None else 1 - z / reach
        out[i] = 1 - h / K
    return out


def pack(name, P, N, UV, Rb, c, ao_reach=0):
    """Вершины (квантованные 16 байт) и индексы дописываются в общий файл."""
    Q = (P - c) @ Rb; M_ = N @ Rb
    key = np.concatenate([np.round(Q, 6), np.round(M_, 2), np.round(UV, 5)], 1)
    _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    Q, M_, UV = Q[idx], M_[idx], UV[idx]
    T_ = inv.reshape(-1, 3); T_ = T_[(T_[:, 0] != T_[:, 1]) & (T_[:, 1] != T_[:, 2]) & (T_[:, 0] != T_[:, 2])]
    ao = occlusion(Q, M_, T_, ao_reach) if ao_reach else np.ones(len(Q))
    lo, hi = Q.min(0), Q.max(0); sz = np.maximum(hi - lo, 1e-6)
    u0, u1 = UV.min(0), UV.max(0); us = np.maximum(u1 - u0, 1e-6)
    v = np.zeros(len(Q), np.dtype([("p", "<u2", 4), ("n", "i1", 4), ("t", "<u2", 2)]))
    v["p"][:, :3] = np.round((Q - lo) / sz * 65535); v["n"][:, :3] = np.round(M_ * 127); v["n"][:, 3] = np.round(np.clip(ao, 0, 1) * 127)
    v["t"] = np.round((UV - u0) / us * 65535)
    big = len(Q) > 65535
    ib = T_.astype("<u4" if big else "<u2").tobytes()
    while len(blob) % 4: blob.append(0)
    vo = len(blob); blob.extend(v.tobytes()); io = len(blob); blob.extend(ib)
    print("MESH", name, len(Q), "v", len(T_), "t", flush=True)
    r = lambda a: [round(float(x), 6) for x in a]
    return dict(vo=vo, vn=len(Q), io=io, n=int(T_.size), big=big, lo=r(lo), sz=r(sz), uv=r([*u0, *us]))


# ---------- предметы ----------
RATIO = dict(ps_ring=.07, ps_f=.11, ps_c=.085, ps_handle=.5, ps_curl=.25, spoon=.10, rim=.10, temple=.6, book=.8, sugar=.5, ticket=1, tea_glass=.8, ps_base=.6, throw=.8)
frames = {}
def rot_of(o): return np.array(o.matrix_world.to_3x3().normalized())
ID = np.eye(3)
def yaw(d): return np.array(Euler((0, 0, math.radians(d))).to_matrix())
GR = {
    "holder": ("cyl", ID, 1.25), "spoon": ("box", yaw(158), .35), "book0": ("box", None, 1.1), "book1": ("box", None, .7), "glasses": ("box", yaw(24), .3),
    "apple": ("sphere", None, .5), "lemon": ("lemon", None, .4), "saucer": ("dish", ID, .5), "ticket": ("box", yaw(-7), .06), "pen": ("pen", None, .15),
    "sugar0": ("box", None, .12), "sugar1": ("box", None, .12), "sugar2": ("box", None, .12), "sugar3": ("box", None, .12), "pillow0": ("pillow", None, .5), "pillow1": ("pillow", None, .5)}
bodies = []
for k, (shape, Rb, mass) in GR.items():
    p = C.P[k]; objs = p.objs
    for o in objs:
        decimate(o, next((v for q, v in RATIO.items() if o.name.startswith(q) or q in o.name[:6]), 1.0))
    bpy.context.view_layer.update()
    if Rb is None:
        Rb = rot_of(objs[0])
        if np.linalg.det(Rb) < 0: Rb[:, 0] *= -1
    data = [grab(o) for o in objs]
    allP = np.concatenate([d[0] for d in data]); Q = allP @ Rb
    lo, hi = Q.min(0), Q.max(0); c = Rb @ ((lo + hi) / 2)
    groups = {}
    for P, N, UV, mi, mats in data:
        for j, mn in enumerate(mats):
            t = np.repeat(mi == j, 3)
            if t.any():
                groups.setdefault(mn, []).append((P[t], N[t], UV[t]))
    parts = []
    for mn, g in groups.items():
        P, N, UV = [np.concatenate([q[i] for q in g]) for i in range(3)]
        reach = float(np.min(hi - lo)) if k not in ("glasses", "spoon", "ticket", "pen") else .02
        parts.append(dict(mat=mn, **pack(f"{k}/{mn}", P, N, UV, Rb, c, 0 if mn in ("glass", "lens") else reach)))
    q = Matrix(Rb.tolist()).to_quaternion()
    r6 = lambda a: [round(float(x), 6) for x in a]
    f = p
    bodies.append(dict(name=k, shape=shape, mass=mass, half=r6((hi - lo) / 2), pos=r6(c), rot=r6((q.x, q.y, q.z, q.w)), parts=parts,
                       float=dict(lift=round(f.lift, 4), drift=r6(f.drift), tilt=r6(f.tilt), spin=r6(f.spin), delay=f.delay, seed=f.seed)))

# ---------- препятствия и приёмники теней: столик, диваны, подлокотники ----------
occ = []
for o in bpy.data.objects:
    nm = o.name
    r = {"table_top": 1.0, "table_edge": .6, "cushion": .05, "back-1": .02, "back1": .02, "arm-1": .08, "arm1": .08, "arm_wood": .3, "head-10": .08, "head10": .08}
    q = next((v for kk, v in r.items() if nm.startswith(kk)), None)
    if q is None: continue
    decimate(o, q); bpy.context.view_layer.update()
    P, N, UV, _, _ = grab(o)
    occ.append((P, N, UV * 0))
P, N, UV = [np.concatenate([q[i] for q in occ]) for i in range(3)]
occm = pack("occluders", P, N, UV, ID, np.zeros(3))

# ---------- камера: итоговый кадр 2560x1440 вырезан из 2624x1476 ----------
dg = bpy.context.evaluated_depsgraph_get(); cam = s.camera
Pm = np.array(cam.calc_matrix_camera(dg, x=cabin.REN_W, y=cabin.REN_H)); V = np.array(cam.matrix_world.inverted())
Pm = np.diag([2624 / 2560, 1476 / 1440, 1, 1]) @ Pm
man = dict(view=[round(float(x), 7) for x in V.T.ravel()], proj=[round(float(x), 7) for x in Pm.T.ravel()], eye=list(cam.location), bodies=bodies, occluders=occm)
open(os.path.join(OUT, "props.bin"), "wb").write(blob)
json.dump(man, open(os.path.join(OUT, "props.json"), "w"), separators=(",", ":"))
print("BLOB", len(blob))

# ---------- текстуры: вырезаем занятую часть атласа ----------
import OpenImageIO as oiio
TX = {"book_encyclopedia_set_01_cover": 768, "book_encyclopedia_set_01_paper": 256, "food_apple_01": 384, "lemon": 320, "tea_set_01": 256, "ticket": 1024, "throw_pillows_01": 768}
use = {}
for b in bodies:
    for p in b["parts"]:
        if p["mat"] in TX: use.setdefault(p["mat"], []).append((b["name"], p))
for mn, L in use.items():
    m = bpy.data.materials[mn]
    im = {}
    for n in m.node_tree.nodes:
        if n.type == "TEX_IMAGE" and n.image:
            f = n.image.name
            im["d" if "diff" in f or f.startswith("ticket") else "r" if "rough" in f else "m" if "metal" in f else "n"] = n.image
    for name, p in L:
        u0, v0, du, dv = p["uv"]
        print("TEX", mn, name, "uv", [round(x, 3) for x in p["uv"]], list(im))
        W, H = im["d"].size
        def crop(i):
            w, h = i.size; a = np.array(i.pixels[:], np.float32).reshape(h, w, 4)
            x0, x1 = int(np.floor(u0 * w)) - 2, int(np.ceil((u0 + du) * w)) + 2; y0, y1 = int(np.floor(v0 * h)) - 2, int(np.ceil((v0 + dv) * h)) + 2
            return a[np.ix_(np.arange(y0, y1) % h, np.arange(x0, x1) % w)][..., :3], (x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h)
        d, (cx, cy, cw, chh) = crop(im["d"])
        p["uv"] = [round(float(x), 6) for x in ((u0 - cx) / cw, (v0 - cy) / chh, du / cw, dv / chh)]
        n_ = crop(im["n"])[0] if "n" in im else np.full(d.shape, .5, np.float32)
        r_ = crop(im["r"])[0][..., 0] if "r" in im else np.full(d.shape[:2], .62, np.float32)
        nr = np.stack([n_[..., 0], n_[..., 1], r_], -1)
        S_ = TX[mn] / max(d.shape[:2]); 
        size = [max(8, int(round(x * min(S_, 1)))) for x in d.shape[:2]]
        def save(a, tag):
            a = np.ascontiguousarray(a[::-1]).astype(np.float32); b_ = oiio.ImageBuf(a)
            o_ = oiio.ImageBufAlgo.resize(b_, roi=oiio.ROI(0, size[1], 0, size[0], 0, 1, 0, 3)); fn = os.path.join(OUT, f"{name}_{mn[-5:]}_{tag}.png")
            o_.set_write_format("uint8"); o_.write(fn); return os.path.basename(fn)
        p["a"], p["nr"] = save(d, "a"), save(nr, "n")
        if "m" in im: p["mt"] = save(np.repeat(crop(im["m"])[0][..., :1], 3, 2), "m")
        print("  ->", size)
json.dump(man, open(os.path.join(OUT, "props.json"), "w"), separators=(",", ":"))
