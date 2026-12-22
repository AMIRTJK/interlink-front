"""Готовые куски склейки: чёрные кадры, скачки яркости и стыки, включая конец цикла. film.py [номера кусков]"""
import sys, os, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
W, H = 160, 90
def read(a):
    p = f"fr/vid/{a:05d}.mkv"
    if not os.path.exists(p): return a, None
    r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", p, "-vf", f"scale={W}:{H}:flags=area,format=gray16le", "-f", "rawvideo", "-"], capture_output=True).stdout
    return a, np.frombuffer(r, np.uint16).reshape(-1, H, W).astype(np.float32) / 257
todo = [int(x) for x in sys.argv[1:]] or list(range(0, 5040, 120)); os.makedirs("out/film", exist_ok=True)
with ThreadPoolExecutor(6) as ex:
    for a, v in ex.map(read, [t for t in todo if not os.path.exists(f"out/film/{t}.npy")]):
        if v is not None: assert len(v) == 120, (a, len(v)); np.save(f"out/film/{a}.npy", v)
V = {a: np.load(f"out/film/{a}.npy") for a in range(0, 5040, 120) if os.path.exists(f"out/film/{a}.npy")}
print("кусков", len(V)); m = np.ones((H, W), bool); m[18:67, 38:122] = False                   # салон без окна
for a, v in V.items():
    b = (a + 120) % 5040; c = v[:, m].mean(1); d = np.abs(np.diff(c))
    if v.mean((1, 2)).min() < 6: print("  тёмный кадр", a + int(v.mean((1, 2)).argmin()), round(float(v.mean((1, 2)).min()), 1))
    if d.max() > 1.2: print("  рывок света в салоне", a + int(d.argmax()) + 1, round(float(d.max()), 2))
    if b in V:
        s = np.abs(V[b][0] - v[-1]); q = np.abs(v[-1] - v[-2]); n = np.abs(V[b][1] - V[b][0]); w = ~m
        x = float(s[m].mean() - max(q[m].mean(), n[m].mean())), float(s[w].mean() - max(q[w].mean(), n[w].mean()))
        if max(x) > .5: print("  СТЫК", b, "салон сверх обычного", round(x[0], 2), "окно", round(x[1], 2))
print("готово")
