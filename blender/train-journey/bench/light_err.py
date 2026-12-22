"""Точность света для предметов по кадрам: light.bin против точной суммы источников (сферические гармоники у столика)."""
import os as _o, sys as _s; _s.path.insert(0, _o.path.join(_o.environ["TJ_ROOT"], "bench")); import fullspeed
import sys, os, json
sys.path.insert(0, os.path.join(os.environ["TJ_ROOT"], "tj")); sys.argv = ["x", "none", "0"]
src = open("tj/live_light.py", encoding="utf-8").read().replace("\nmain()\n", "\n"); __file__ = os.path.abspath("tj/live_light.py"); exec(src)
j = json.load(open("live/assets/light.json")); n, r = j["frames"], j["rank"]; b = open("live/assets/light.bin", "rb").read()
K = np.frombuffer(b, "<f4", n * r).reshape(n, r); V = np.frombuffer(b, "<f4", r * 27 * 3, (n * r + n * 6) * 4).reshape(r, 27, 3)
D = Drivers(); H = np.concatenate([harmonics(load(d)) for d in ("probe", "probe_left", "probe_right")], 1); e = []
for i in range(0, n, 7):
    a = np.einsum("bc,bpc->pc", coeffs(D, i * j["step"]), H); q = np.einsum("r,rpc->pc", K[i], V); e.append((np.abs(q - a).max() / np.abs(a[0]).mean(), a[0].mean(), i * j["step"]))
e = np.array(e); o = e[:, 1].argsort()
print("наибольшая ошибка, % от яркости: все кадры", round(e[:, 0].max() * 100, 2), "кадр", int(e[e[:, 0].argmax(), 2]), "| 10 самых тёмных", np.round(e[o[:10], 0] * 100, 2), e[o[:10], 2].astype(int))
