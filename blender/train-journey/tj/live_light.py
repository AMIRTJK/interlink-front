"""Свет для интерактивного слоя: по каждой дате цикла — окружение у столика и диванов, солнце, вибрация, гравитация.

Окружение раскладывается на несколько главных компонент (SVD): файл выходит в сотни раз меньше, чем набор панорам.
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comp import *
STEP = int(os.environ.get("LSTEP", 6))
LEV = [(96 >> i, 48 >> i) for i in range(5)]                    # уровень 0 — зеркало, дальше всё шероховатее
names = passes()


def dirs(w, h):
    az, el = np.meshgrid(((np.arange(w) + .5) / w - .5) * 2 * np.pi, ((np.arange(h) + .5) / h - .5) * np.pi)
    d = np.stack([np.sin(az) * np.cos(el), np.cos(az) * np.cos(el), np.sin(el)], -1).reshape(-1, 3)
    return d.astype(np.float32), (np.cos(el) * (2 * np.pi / w) * (np.pi / h)).ravel().astype(np.float32)


def load(d):
    """Панорамы всех источников снизу вверх; нить лампы не должна превращать блики в засветку."""
    return np.array([np.minimum(rd(os.path.join(ROOT, d, n + ".exr"))[..., :3], 60)[::-1] for n in names], np.float32)


def prefilter(A):
    """(NB, H, W, 3) -> уровни, свёрнутые с бликом GGX соответствующей шероховатости."""
    nb, H, W = A.shape[:3]; ds, w = dirs(W, H); X = A.reshape(nb, -1, 3); out = []
    for i, (lw, lh) in enumerate(LEV):
        do, _ = dirs(lw, lh); r = max(i / 4.2, .05); a2 = r ** 4
        c = np.clip(do @ ds.T, -1, 1); nh2 = (1 + c) / 2                       # половинный угол при взгляде вдоль нормали
        k = np.where(c > 0, a2 / (nh2 * (a2 - 1) + 1) ** 2 * c, 0) * w
        if i == 0: k = np.exp((c - 1) / .0011) * w                                # лишь сглаживание до размера карты
        out.append(np.einsum("os,bsc->boc", k / k.sum(1, keepdims=True), X))
    return np.concatenate(out, 1)


def harmonics(A):
    nb, H, W = A.shape[:3]; d, w = dirs(W, H); x, y, z = d.T
    Y = np.stack([.282095 + 0 * x, .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)])
    return np.einsum("ys,bsc->byc", Y * w, A.reshape(nb, -1, 3))


def main():
    out = sys.argv[1]; fr = np.arange(0, NF, STEP)
    if len(sys.argv) > 2: fr = np.array([int(x) for x in sys.argv[2].split(",")])
    D = Drivers(); P = [load(d) for d in ("probe", "probe_left", "probe_right")]
    env = prefilter(P[0]); sh = np.concatenate([harmonics(p) for p in P], 1)              # (NB, пиксели, 3), (NB, 27, 3)
    B = np.concatenate([env, sh], 1); ne = env.shape[1]
    C = np.array([coeffs(D, int(f)) for f in fr])                                         # (T, NB, 3)
    X = np.einsum("tbc,bpc->tpc", C, B).astype(np.float32).reshape(len(fr), -1)
    w = 1 / (np.abs(X).mean(1, keepdims=True) + .02)                                      # тёмные сцены не должны потеряться рядом с яркими
    U, s, Vt = np.linalg.svd(X * w, full_matrices=False)
    r = min(16, len(s), int(np.searchsorted(np.cumsum(s**2) / np.sum(s**2), 1 - 1e-6)) + 1)
    K, V = (U[:, :r] * s[:r]) / w, Vt[:r].reshape(r, -1, 3)
    print("rank", r, "err", float(np.abs(K @ Vt[:r] - X).mean() / np.abs(X).mean()))
    sun = []
    for f in fr:
        t = f / FPS; _, S, _, _ = lights(D, int(f)); e = S.sum(1); k = np.array(light.SUNS); W_ = e / max(e.sum(), 1e-9)
        a, h = np.radians(k[:, 0]), np.radians(k[:, 1]); d = (W_[:, None] * np.stack([np.sin(a) * np.cos(h), np.cos(a) * np.cos(h), np.sin(h)], -1)).sum(0)
        sun.append([*(d / max(np.linalg.norm(d), 1e-6)), *(S.sum(0) * .9)])               # .9 — потери в стеклопакете
    vib = np.array([vibration(f / FPS)[0] for f in range(0, NF, 2)], np.float32)
    E = V[:, :ne].reshape(r, -1); vs = np.abs(E).max(1)
    blob = b"".join([K.astype("<f4").tobytes(), np.array(sun, "<f4").tobytes(), V[:, ne:].astype("<f4").tobytes(), vib.astype("<f4").tobytes(), np.round(E / vs[:, None] * 32767).astype("<i2").tobytes()])
    open(out + ".bin", "wb").write(blob)
    json.dump(dict(frames=len(fr), step=STEP, rank=r, levels=LEV, scale=[float(x) for x in vs], vib=len(vib), duration=T), open(out + ".json", "w"))
    print("LIGHT", len(blob))


main()
