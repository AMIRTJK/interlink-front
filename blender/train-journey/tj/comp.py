"""Сборка кадров: вид из окна + салон, освещённый этим видом, + свечение, вибрация вагона.

Запуск питоном Blender:  comp.py png|video f0 f1 step выход [процент]
"""
from concurrent.futures import ThreadPoolExecutor
import glob, math, os, subprocess, sys
import numpy as np
import OpenImageIO as oiio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import light
from tunnel_time import A, B

ROOT = os.environ["TJ_ROOT"]
T, FPS, NF = 84.0, 60, 5040
RW, RH, OW, OH = 2624, 1476, 2560, 1440
WX0, WY0, WX1, WY1 = 680, 334, 1944, 1060                # область окна в кадре
LO, HI = -10.0, 6.5
TOL = 1e-3                                                # допуск разложения света; на картинке погрешность меньше 1 %
FL0, FL1 = 3600, 4740                                     # кадры невесомости
FBOX = (.155, .28, .845, .985)                            # их область: x0, y0, x1, y1 в долях кадра


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * t * (t * (6 * t - 15) + 10)


def curve(keys, t):
    """Та же монотонная периодическая интерполяция, что и в timeline.py (без зависимости от bpy)."""
    ks = sorted((k for k in keys if k[0] < T), key=lambda k: k[0])
    tt = np.array([k[0] - T for k in ks] + [k[0] for k in ks] + [k[0] + T for k in ks])
    v = np.array([np.atleast_1d(k[1]) for k in ks] * 3, float)
    h = np.diff(tt)[:, None]
    d = np.diff(v, axis=0) / h
    m = np.zeros_like(v)
    a, b = d[:-1], d[1:]
    w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]
    with np.errstate(divide="ignore", invalid="ignore"):
        m[1:-1] = np.where(a * b > 0, (w1 + w2) / (w1 / a + w2 / b), 0)
    i = int(np.clip(np.searchsorted(tt, t, "right") - 1, 0, len(tt) - 2))
    q, H = (t - tt[i]) / (tt[i + 1] - tt[i]), h[i]
    r = (2 * q**3 - 3 * q**2 + 1) * v[i] + (q**3 - 2 * q**2 + q) * H * m[i] + (-2 * q**3 + 3 * q**2) * v[i + 1] + (q**3 - q**2) * H * m[i + 1]
    return r if len(r) > 1 else float(r[0])


# ---------- режиссура света в салоне ----------
G_EXT = [(0, 1.25), (13, 1.25), (22, 1.2), (30, 1.15), (37, 1.12), (45, 1.25), (53, 2.0), (61.5, 2.0), (63.2, 1.15), (79.3, 1.15), (81, 1.25)]
G_ENV = [(0, 3.5), (13, 3.5), (22, 3.4), (30, 4.2), (37, 5.6), (45, 7.0), (53, 13.0), (61.5, 14.0), (63.2, 26.0), (79.3, 26.0), (81, 3.5)]
G_SUN = [(0, 1.15), (13, 1.15), (29, 1.5), (62, 1.0), (75, 1.15)]
BULB = [(0, 10.0), (13, 10.0), (22, 13.0), (30, 26.0), (37, 40.0), (62, 40.0), (63.5, 32.0), (79, 32.0), (81, 10.0)]
COVE = [(0, .85), (13, .85), (22, .80), (30, .90), (37, 1.35), (53, 1.9), (62, 2.1), (63.5, 2.8), (79, 2.8), (81, .85)]
SPACE_SUN = 3.6
SUN_COL_SPACE = (1.0, .97, .92)


def w_space(t):
    """Вид подменяется в середине тоннеля, где обе сцены показывают одну и ту же стену."""
    return float(ss(A[1] - .07, A[1] + .07, t) - ss(B[1] - .07, B[1] + .07, t))


def outdoors(t):
    """1 — под открытым небом, 0 — в тоннеле: прямого солнца там нет."""
    return float(1 - ss(A[0] - .05, A[0] + .08, t) + ss(A[2] - .08, A[2] + .05, t) - ss(B[0] - .05, B[0] + .08, t) + ss(B[2] - .08, B[2] + .05, t))


def inside(t):
    """1 — поезд в тоннеле, с мягкими краями."""
    return float(sum(ss(a - .3, a + .2, t) - ss(b - .2, b + .3, t) for a, _, b in (A, B)))


def grav(t):
    """1 — вагон идёт по рельсам и вибрирует, 0 — невесомость."""
    return float(1 - ss(62.4, 65.4, t) + ss(78.4, 81.6, t))


def rd(p):
    i = oiio.ImageInput.open(p)
    if i is None:
        raise FileNotFoundError(p)
    a = i.read_image(oiio.FLOAT); i.close()
    return a


# ---------- кривые освещённости ----------
class Drivers:
    def __init__(self):
        self.d = {}
        for kind in ("world", "space"):
            fs = sorted(glob.glob(os.path.join(ROOT, os.environ.get("ENVD", "fr/env"), kind + "_*.npz")))
            k = np.array([int(os.path.basename(p)[len(kind) + 1:-4]) for p in fs])
            z = [np.load(p) for p in fs]
            E = np.array([q["E"] for q in z], np.float32); v = np.array([float(q["vis"]) for q in z], np.float32)
            self.d[kind] = (k, E, v)

    def _s(self, kind, f, sig):
        """Сглаживание по времени: мелькание деревьев остаётся живым, но не превращается в стробоскоп."""
        k, E, v = self.d[kind]
        if kind == "world":                                 # цикл замкнут через конец
            k = np.concatenate([k - NF, k, k + NF]); E = np.concatenate([E] * 3); v = np.concatenate([v] * 3)
        # в тоннелях замеры чаще: вес по промежутку, иначе густой участок перетягивал бы соседние кадры
        w = np.exp(-.5 * ((k - f) / sig) ** 2) * np.gradient(k.astype(np.float32))
        i = np.nonzero(w > 1e-4)[0]
        if len(i) == 0:
            i = np.array([np.argmin(abs(k - f))]); w = np.ones(len(k))
        ww = w[i] / w[i].sum()
        return np.tensordot(ww, E[i], 1), float(ww @ v[i])

    def at(self, f):
        t = f / FPS
        ws = w_space(t)
        sg = 9 - 5.5 * inside(t)                            # отсвет фонарей должен пройти по купе, а не размазаться
        E, V = 0, 0
        if ws < 1:
            Ew, _ = self._s("world", f, sg)
            _, vis = self._s("world", f, 12)
            E, V = E + (1 - ws) * Ew, V + (1 - ws) * vis
        if ws > 0:
            Es, vis = self._s("space", f, sg)
            E, V = E + ws * Es, V + ws * vis
        return E, V


SUN_EL = [(0, 27), (13, 25), (20, 15), (29, 8), (36, 3), (84, 27)]
SUN_E = [(0, 5.6), (13, 5.6), (20, 6.4), (29, 4.2), (35, 0.0), (72, 0.0), (76, 5.6)]
SUN_C = [(0, (1, .93, .82)), (13, (1, .92, .80)), (20, (1, .74, .46)), (29, (1, .52, .24)), (76, (1, .93, .82))]


def lights(D, f):
    """Все яркости для кадра: узлы неба, солнце (вес каждого положения, цвет), лампы."""
    t = f / FPS
    E, vis = D.at(f)
    ws, vis = w_space(t), vis * outdoors(t)
    se = curve(SUN_E, t) * curve(G_SUN, t) * vis * (1 - ws)
    se_sp = SPACE_SUN * vis * ws
    sw = light.sun_weights(np.interp(curve(SUN_EL, t), [2.6, 27], [2.6, 27]))
    S = sw[:, None] * (se * np.array(curve(SUN_C, t)))[None] + light.sun_weights(27.0)[:, None] * (se_sp * np.array(SUN_COL_SPACE))[None]
    return E * curve(G_ENV, t), S, curve(BULB, t), curve(COVE, t)


def coeffs(D, f):
    E, S, b, c = lights(D, f)
    return np.concatenate([[[b] * 3, [c] * 3], S, E]).astype(np.float32)          # (NB, 3) в порядке passes()


def passes():
    return ["bulb000", "cove000"] + [f"sun{k:03d}" for k in range(len(light.SUNS))] + [f"env{k:03d}" for k in range(light.NC)]


# ---------- движение ----------
def periodic(t, seed, freqs):
    """Сумма гармоник, кратных 1/T: в точке склейки цикла сигнал продолжается без разрыва."""
    r = np.random.default_rng(seed)
    s = 0
    for f in freqs:
        n = round(f * T)
        s += r.uniform(.6, 1) * math.sin(2 * math.pi * n * t / T + r.uniform(0, 6.28))
    return s / len(freqs)


def vibration(t):
    g = grav(t)
    slow = (.55 * periodic(t, 1, (.31, .47, .83)), .55 * periodic(t, 2, (.37, .59, 1.1)))
    fast = (.28 * periodic(t, 3, (3.1, 4.3, 5.9)), .62 * periodic(t, 4, (3.7, 5.3, 7.1, 8.3)))
    # стук на стыках рельсов: короткий затухающий толчок раз в секунду с четвертью
    q = (t % (T / 64)) / .16
    knock = -.55 * math.exp(-q) * math.sin(q * 5.2)
    ex = (.9 * periodic(t, 7, (.7, 1.3, 2.1)), 1.7 * periodic(t, 8, (.9, 1.7, 2.9, 4.1)))
    dr = .35 * (1 - g)
    return (g * (slow[0] + fast[0]) + dr * periodic(t, 11, (.05, .11)), g * (slow[1] + fast[1] + knock) + dr * periodic(t, 12, (.06, .09))), (g * ex[0], g * (ex[1] + .5 * knock))


def shift(a, dx, dy):
    """Субпиксельный сдвиг бикубикой: резкость не «дышит», как при линейной интерполяции."""
    for ax, d in ((1, dx), (0, dy)):
        if abs(d) < 1e-4:
            continue
        n = math.floor(-d); r = -d - n                       # значение в точке x берётся из x - d
        w = (-.5 * r**3 + r**2 - .5 * r, 1.5 * r**3 - 2.5 * r**2 + 1, -1.5 * r**3 + 2 * r**2 + .5 * r, .5 * r**3 - .5 * r**2)
        idx, L, o = np.arange(a.shape[ax]), a.shape[ax], 0
        for k in range(4):
            o = o + np.take(a, np.clip(idx + n - 1 + k, 0, L - 1), axis=ax) * np.float32(w[k])
        a = o
    return a


# ---------- кадр ----------
_DUST = None


def blur(a, s):
    """Гауссово размытие через спектр (для малых картинок свечения)."""
    h, w = a.shape[:2]
    P = 40
    a = np.pad(a, ((P, P), (P, P), (0, 0)), mode="edge")
    fy, fx = np.fft.fftfreq(h + 2 * P)[:, None], np.fft.rfftfreq(w + 2 * P)[None]
    g = np.exp(-2 * (math.pi * s) ** 2 * (fy**2 + fx**2))[..., None]
    return np.fft.irfft2(np.fft.rfft2(a, axes=(0, 1)) * g, (h + 2 * P, w + 2 * P), axes=(0, 1))[P:-P, P:-P].astype(np.float32)


def upsample(a, H, W):
    """Билинейное увеличение до полного размера."""
    h, w = a.shape[:2]
    y, x = np.clip((np.arange(H) + .5) * h / H - .5, 0, h - 1.001), np.clip((np.arange(W) + .5) * w / W - .5, 0, w - 1.001)
    y0, x0 = y.astype(int), x.astype(int)
    fy, fx = (y - y0).astype(np.float32)[:, None, None], (x - x0).astype(np.float32)[None, :, None]
    r = a[:, x0] * (1 - fx) + a[:, x0 + 1] * fx
    return r[y0] * (1 - fy) + r[y0 + 1] * fy


def stacked(basis, names):
    """Все проходы одним файлом: чтение 118 EXR занимает минуту, отображение в память — мгновенно."""
    path = os.path.join(ROOT, "cache", basis + ".npy")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        first = rd(os.path.join(ROOT, basis, names[0] + ".exr"))
        tmp = f"{path}.{os.getpid()}.npy"
        out = np.lib.format.open_memmap(tmp, "w+", np.float16, (len(names),) + first.shape[:2] + (4,))
        def one(i):
            out[i] = rd(os.path.join(ROOT, basis, names[i] + ".exr"))[..., :4]
        with ThreadPoolExecutor(6) as ex:
            list(ex.map(one, range(len(names))))
        out.flush(); del out
        os.replace(tmp, path)
    return np.load(path, mmap_mode="r")


class Comp:
    def __init__(self, basis="basis", float_dir="fr/float", frames=None, ext=("fr/ext", "fr/spc")):
        self.D = Drivers()
        self.ext = ext
        self.fdir = os.path.join(ROOT, float_dir) if float_dir else None
        names = passes()
        frames = frames if frames is not None else range(0, NF, 6)
        P = stacked(basis, names)                                          # (NB, H, W, 4), отображён в память
        self.H, self.W = P.shape[1:3]
        self.alpha = np.clip(np.asarray(P[0, ..., 3], np.float32), 0, 1)
        self.fm = None
        # Главные компоненты освещения считаются только под свои кадры: на весь цикл 28 компонент не хватало, и ночью белое желтело.
        # Проход весит столько, сколько даёт в кадре, а кадры равноправны: иначе дневные забирают всю точность у тёмных.
        w = np.sqrt((np.asarray(P[:, ::37, ::41, :3], np.float32) ** 2).mean((1, 2, 3), dtype=np.float64)) + 1e-12
        C = np.array([coeffs(self.D, f) for f in frames])                 # (F, NB, 3)
        X = C.transpose(0, 2, 1).reshape(-1, C.shape[1]) * w
        X = X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-12)
        Vt = np.linalg.svd(X, full_matrices=False)[2]
        for r in range(1, len(Vt) + 1):
            if np.linalg.norm(X - X @ Vt[:r].T @ Vt[:r], axis=1).max() < TOL:
                break
        self.V, self.sc, self.r = Vt[:r], 1 / w, r
        W8 = (self.V * self.sc[None]).astype(np.float32)                   # (r, NB)
        self.B = np.empty((3, self.H * self.W, r), np.float32)
        rows = 48
        def part(y):
            x = np.asarray(P[:, y:y + rows, :, :3], np.float32)
            n = x.shape[1] * self.W
            x = x.reshape(len(names), -1, 3)
            for c in range(3):
                self.B[c, y * self.W:y * self.W + n] = x[..., c].T @ W8.T
        with ThreadPoolExecutor(int(os.environ.get("SETUP_T", 6))) as ex:
            list(ex.map(part, range(0, self.H, rows)))
        self.k = self.W / RW
        self.box = [int(round(v * self.k)) for v in (WX0, WY0, WX1, WY1)]
        x, y = np.meshgrid(np.linspace(-1, 1, self.W), np.linspace(-1, 1, self.H))
        self.vig = (1 - .20 * ss(.45, 1.55, np.hypot(x, y * .85))).astype(np.float32)[..., None]

    def interior(self, f):
        c = coeffs(self.D, f)                                              # (NB,3)
        q = (self.V @ (c / self.sc[:, None])).astype(np.float32)           # (r,3)
        return np.stack([self.B[k] @ q[:, k] for k in range(3)], -1).reshape(self.H, self.W, 3)

    def exterior(self, f):
        t = f / FPS
        ws = w_space(t)
        img = 0
        if ws < 1:
            img = rd(os.path.join(ROOT, self.ext[0], f"{f:05d}.exr"))[..., :3] * (1 - ws)
        if ws > 0:
            img = img + rd(os.path.join(ROOT, self.ext[1], f"{f:05d}.exr"))[..., :3] * ws
        bw, bh = self.box[2] - self.box[0], self.box[3] - self.box[1]
        if img.shape[0] != bh or img.shape[1] != bw:
            img = upsample(img, bh, bw)
        return img * curve(G_EXT, t)

    def floats(self, f, I, A):
        """Подменяет салон кадрами невесомости; на краях интервала предметы ещё неподвижны, и замена незаметна."""
        if not self.fdir or not FL0 <= f < FL1:
            return I, A
        a, b = f - f % 2, min(f - f % 2 + 2, FL1 - 2)
        p = lambda k: os.path.join(self.fdir, f"{k:05d}.exr")
        x = rd(p(a))
        if f % 2:
            x = .5 * (x + rd(p(b)))
        k = float(min(ss(FL0, FL0 + 24, f), 1 - ss(FL1 - 26, FL1 - 2, f)))
        h, w = x.shape[:2]
        ya, xa = int(round(FBOX[1] * self.H)), int(round(FBOX[0] * self.W))
        if self.fm is None or self.fm.shape[:2] != (h, w):    # мягкий край, чтобы разница шумов не рисовала рамку
            e = 40 * self.k
            yy, xx = np.minimum(np.arange(h), np.arange(h)[::-1]), np.minimum(np.arange(w), np.arange(w)[::-1])
            self.fm = (ss(0, e, yy)[:, None] * ss(0, e, xx)[None]).astype(np.float32)[..., None]
        m = self.fm * np.float32(k)
        A = A.copy()
        I[ya:ya + h, xa:xa + w] = I[ya:ya + h, xa:xa + w] * (1 - m) + x[..., :3] * m
        A[ya:ya + h, xa:xa + w] = A[ya:ya + h, xa:xa + w] * (1 - m[..., 0]) + np.clip(x[..., 3], 0, 1) * m[..., 0]
        return I, A

    def frame(self, f):
        t = f / FPS
        I, A = self.floats(f, self.interior(f), self.alpha)
        ext = self.exterior(f)
        (vx, vy), (ex, ey) = vibration(t)
        ext = shift(ext, ex * self.k, ey * self.k)
        x0, y0, x1, y1 = self.box
        F = I
        F[y0:y1, x0:x1] += (1 - A[y0:y1, x0:x1])[..., None] * ext
        # свечение: яркое окно мягко засвечивает раму, как в реальном объективе
        q = 4
        h, w = self.H // q * q, self.W // q * q
        s = np.minimum(F[:h, :w], 12).reshape(h // q, q, w // q, q, 3).mean((1, 3))
        kk = self.k
        g = .55 * blur(s, 3.2 * kk) + .30 * blur(s, 14 * kk) + .15 * blur(s, 48 * kk)
        F = F * .955 + .045 * upsample(g, self.H, self.W)
        F = F * self.vig
        F = shift(F, vx * self.k, vy * self.k)
        mx, my = int(round(32 * self.k)), int(round(18 * self.k))
        return F[my:self.H - my, mx:self.W - mx]


SAT = 1.10


def encode_log(F):
    l = F @ np.array([.2126, .7152, .0722], np.float32)
    F = np.maximum(l[..., None] + (F - l[..., None]) * SAT, 0)
    return np.clip((np.log2(F + 2 ** LO) - LO) / (HI - LO), 0, 1)


LUT = os.path.join(ROOT, "gen", "agx_AgX .cube")


def ff_vf(lut):
    p = lut.replace("\\", "/").replace(":", "\\:")
    return f"lut3d=file='{p}':interp=tetrahedral"


def main():
    mode, f0, f1, step, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    basis = sys.argv[6] if len(sys.argv) > 6 else "basis"
    fdir = os.environ.get("FLOAT", "fr/float")
    ext = tuple(os.environ.get("EXT", "fr/ext,fr/spc").split(","))
    fr = list(range(f0, f1, step))
    C = Comp(basis, None if fdir == "none" else fdir, frames=sorted({*fr[::2], fr[-1]}), ext=ext)
    print("rank", C.r, C.W, C.H, flush=True)
    if fdir == "none":                                       # быстрый путь; Comp.frame остаётся образцом (bench/comp_same.py)
        import strips
        make = lambda f: strips.frame16(C, f, coeffs, vibration, encode_log)
    else:
        make = lambda f: (encode_log(C.frame(f)) * 65535 + .5).astype(np.uint16)
    a = make(fr[0])
    h, w = a.shape[:2]
    base = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{w}x{h}", "-r", os.environ.get("RATE", "60"), "-i", "-"]
    if mode == "png":
        cmd = base + ["-vf", ff_vf(LUT), "-pix_fmt", "rgb24", "-start_number", "0", out]
    else:
        vf = ff_vf(LUT) + ",scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p10le"
        cmd = base + ["-vf", vf, "-c:v", "ffv1", "-level", "3", "-g", "1", "-slices", "16", "-threads", "4", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with ThreadPoolExecutor(1) as ex:                       # пока ffmpeg принимает кадр, считается следующий
        w = None
        for i, f in enumerate(fr):
            if i:
                a = make(f)
            if w: w.result()
            w = ex.submit(p.stdin.write, a.data)
        w.result()
    p.stdin.close(); p.wait()
    print("COMP", f0, f1, p.returncode, flush=True)


if __name__ == "__main__":
    main()
