"""Конец и начало сжатого файла: сдвиг яркости и шаг против исходника. loop_end.py файл"""
import sys, subprocess, numpy as np
W, H = 320, 180
def rd(p, ss, n, fast=True):
    r = subprocess.run(["ffmpeg", "-v", "error", *(["-ss", str(ss)] if ss else []), "-i", p, "-frames:v", str(n), "-vf", f"scale={W}:{H}:flags=area,format=gray16le", "-f", "rawvideo", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.uint16).reshape(-1, H, W).astype(np.float32) / 257
f = sys.argv[1]; e = rd(f, 83.8, 12); a = rd(f, 0, 6); k = rd(f, 4.9, 12)
se = rd("fr/vid/04080.mkv", 1.8, 12); sa = rd("fr/vid/04200.mkv", 0, 6)
print(f, len(e), len(se)); m = np.ones((H, W), bool); m[36:134, 76:244] = False
for n, x, y in (("конец", e, se), ("начало", a, sa)):
    q = x[:len(y)] - y[:len(x)]; print(" ", n, "сдвиг: салон", np.round(q[:, m].mean(1), 2), "окно", np.round(q[:, ~m].mean(1), 2))
s = np.concatenate([e[-3:], a[:3]]); t = np.concatenate([se[-3:], sa[:3]])
for n, z in (("файл", s), ("исходник", t), ("ключевой кадр 300", k)): print("  шаг", n, "салон", np.round(np.abs(np.diff(z, axis=0))[:, m].mean(1), 2), "окно", np.round(np.abs(np.diff(z, axis=0))[:, ~m].mean(1), 2))
