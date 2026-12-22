"""Водопады парящих островов: русло по верхней кромке, падение перед стеной, водяная пыль и пена внизу; полосы тумана."""
from world import *
import isle_bake
import isle_mats as im

WIDE = 1.65                                                  # ширина струи к записанной в плане: уже — издали белая черта
WZ = -6.97                                                   # поверхность воды лагуны


def strips(name, S, mat, col):
    """Собирает ленты одной сеткой. S — список (точки n×k×3, v n, метры вдоль n, метры поперёк k, номер)."""
    V, F, UV, FL, off = [], [], [], [], 0
    for P, v, ln, wd, seed in S:
        n, k = P.shape[:2]
        V.append(P.reshape(-1, 3))
        u = np.linspace(0, 1, k)
        UV.append(np.stack(np.broadcast_arrays(u[None, :], v[:, None]), -1).reshape(-1, 2))
        FL.append(np.stack(np.broadcast_arrays(wd * (u[None, :] - .5) if np.ndim(wd) == 0 else wd[:, None] * (u[None, :] - .5), ln[:, None], np.float64(seed)), -1).reshape(-1, 3))
        i = (np.arange(n - 1)[:, None] * k + np.arange(k - 1)[None, :]).ravel() + off
        F.append(np.stack([i, i + 1, i + k + 1, i + k], -1))
        off += n * k
    if not V:
        return None
    V, F, UV, FL = (np.concatenate(q) for q in (V, F, UV, FL))
    o = mesh_obj(name, V, F, mat, col, uvs=UV)
    a = o.data.attributes.new("flow", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", FL.astype(np.float32).ravel())
    return o


def fall_time(h):
    """Время падения до глубины h, с: свободное падение с сопротивлением воздуха, предел 26 м/с."""
    d = np.linspace(0, h[-1], 600); v = np.sqrt(1.8 ** 2 + 26.0 ** 2 * (1 - np.exp(-2 * 9.8 * d / 26.0 ** 2)))
    t = np.concatenate([[0], np.cumsum(np.diff(d) * .5 * (1 / v[1:] + 1 / v[:-1]))])
    return np.interp(h, d, t)


def fall(isle, rng, w0, want):
    """Одна струя: isle = (форма, x, y, z, R, поворот, sz), want — желаемое направление излива (рад, мир)."""
    a, x, y, z, R, rz, sz = isle
    d = isle_bake.load()
    lips, prof = d[f"lips{a}"], d[f"prof{a}"]
    na = len(lips)
    j = min(range(na), key=lambda q: 9 if np.isnan(lips[q]).any() else abs(math.remainder(2 * math.pi * q / na + rz - want, 2 * math.pi)) - .5 * lips[q, -1, 2])
    if np.isnan(lips[j]).any():
        return None
    c, s = math.cos(rz), math.sin(rz)
    al = 2 * math.pi * j / na + rz
    dr = np.array([math.cos(al), math.sin(al)])
    L = lips[j].astype(float)
    top = np.stack([x + R * (L[:, 0] * c - L[:, 1] * s), y + R * (L[:, 0] * s + L[:, 1] * c), z + R * sz * L[:, 2] + .15], -1)
    r0 = math.hypot(L[-1, 0], L[-1, 1])
    lip = top[-1]
    drop = lip[2] - WZ
    full = min(drop, w0 * rng.uniform(30, 48))
    w0 = w0 * WIDE
    n = 46
    h = full * np.linspace(0, 1, n)[1:] ** 1.25
    # вода летит по параболе, но если стена выступает — стекает по ней
    p = prof[j].astype(float)
    p = np.where(np.isnan(p), 0, p)
    zs = np.linspace(0, -2.6 if a < 6 else -1.6, len(p))
    wall = np.maximum.accumulate(np.interp(-h / (R * sz), zs[::-1], p[::-1]))
    wall = np.minimum(wall, r0 + .35)
    r = np.maximum(r0 * R + 1.1 * np.sqrt(2 * h / 9.8), wall * R + .8)
    r = np.convolve(np.pad(r, 3, "edge"), np.ones(7) / 7, "valid")
    cx, cy = x + dr[0] * r, y + dr[1] * r
    path = np.concatenate([top, np.stack([cx, cy, lip[2] - h], -1)])
    ln = np.concatenate([np.linspace(-.5 * r0 * R, 0, len(top)), h])
    tau = im.FALL_U * np.concatenate([ln[:len(top)] / 1.8, fall_time(h)])
    reach = full >= drop - 1e-3
    v = np.concatenate([np.linspace(0, .03, len(top)), .03 + .97 * h / (full * (1.45 if reach else 1.0))])
    side = np.array([-dr[1], dr[0], 0]) * (1 if dr[1] < 0 else -1)
    q = np.clip(ln / (6 * w0), 0, 1)[:, None]
    ax = side * (1 - q) + np.array([1., 0, 0]) * q
    out = []
    drift = rng.normal(0, .05) * h                            # лёгкий снос ветром
    m = len(top)
    # несколько тонких прядей разной длины и за ними широкая полупрозрачная вуаль
    for lay in range(int(rng.integers(5, 8)) + 1):
        veil = lay == 0
        part = 1.0 if veil or lay == 1 else rng.uniform(.45, .95)
        off = 0.0 if veil else rng.uniform(-.62, .62) * w0
        wd = np.full(len(path), w0 * (1.0 if veil else .34))
        wd[m:] = w0 * ((1.0 + .085 * (h / w0) ** 1.05) if veil else rng.uniform(.30, .62) * (1 + .075 * h / w0))
        wob = np.interp(np.arange(len(path)), np.linspace(0, len(path), 13), rng.normal(0, .20, 13)) * np.clip(ln / 9, 0, 1) * w0
        ctr = path.copy()
        ctr[:, 0] += wob + off * np.clip(ln / 6 + .75, .30, 1)           # вода переливается через край широко, а не из одной точки
        ctr[m:, 0] += drift + off * .035 * h / w0             # пряди книзу расходятся
        ctr[:, 1] -= (-.4 if veil else .25 * lay * w0) * np.clip(ln / 10, 0, 1)
        k = 5
        u = np.linspace(-.5, .5, k)
        P = ctr[:, None] + ax[:, None] * (wd[:, None] * u[None])[..., None]
        P[..., 1] += (u[None] ** 2) * wd[:, None] * .9        # выпуклость навстречу камере
        vv = np.minimum(v / part, 1.0) if not veil else np.maximum(v, .22)
        i0 = m - 5
        out.append((P[i0:], vv[i0:], tau[i0:], wd[i0:], rng.uniform(0, 400)))
    base = np.array([ctr[-1, 0], ctr[-1, 1], WZ]) if reach else None
    return out, base


def cards(name, C, mat, items):
    """Вертикальные плоскости лицом к поезду: (x, y, низ, ширина, высота)."""
    V, F, UV = [], [], []
    for x, y, z, w, h in items:
        i = len(V)
        V += [(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z + h), (x - w / 2, y, z + h)]
        UV += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((i, i + 1, i + 2, i + 3))
    if not V:
        return None
    o = mesh_obj(name, V, F, mat, C, smooth=False, uvs=UV)
    o.visible_shadow = False
    return o


def build(C, isles, plan, rng):
    """plan — для каждого острова список ширин струй."""
    S, spray, foam = [], [], []
    for isle, ws in zip(isles, plan):
        for k, w in enumerate(ws):
            want = -math.pi / 2 + (rng.uniform(-.25, .25) if len(ws) == 1 else (-.62, .55, .05)[k] + rng.uniform(-.2, .2))
            res = fall(isle, rng, w, want)
            if res is None:
                continue
            S += res[0]
            if res[1] is not None:
                bx, by, _ = res[1]
                spray.append((bx, by - 1.6 * w, WZ - .4, 18 * w, 11.0 * w))
                spray.append((bx + rng.normal(0, 2) * w, by - 3.4 * w, WZ - .3, 24 * w, 4.6 * w))
                foam.append((bx, by - .8 * w, 11 * w, 6.5 * w))
    o = strips("isle_falls", S, im.fall_mat(), C)
    if o:
        o.visible_shadow = False
    cards("isle_spray", C, im.cloud_mat("spray", .70, .16, rise=2.2), spray)
    if foam:
        V, F, UV = [], [], []
        for x, y, rx, ry in foam:
            i = len(V)
            V += [(x - rx, y - ry, WZ + .03), (x + rx, y - ry, WZ + .03), (x + rx, y + ry, WZ + .03), (x - rx, y + ry, WZ + .03)]
            UV += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((i, i + 1, i + 2, i + 3))
        mesh_obj("isle_foam", V, F, im.foam_mat(), C, smooth=False, uvs=UV)
    # полосы тумана между планами: дают глубину, которой нет у прозрачного воздуха
    cards("mist_low", C, im.cloud_mat("mist_low", .62, .014, foot=.60), [(3250, 345, WZ - 1, 1500, 15), (3300, 690, WZ - 1, 1700, 26)])
    cards("mist_far", C, im.cloud_mat("mist_far", .85, .0065, foot=.60), [(3900, 1250, WZ - 1, 2900, 58), (4400, 2350, WZ - 1, 4200, 120)])
