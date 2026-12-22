"""Сжатый файл против исходных кусков: число кадров, средний цвет, стык конца с началом. enc_check.py файл"""
import sys, subprocess, numpy as np, os
sys.path.insert(0, "bench"); import fullspeed
W, H = 160, 90
def rd(args): 
    r = subprocess.run(["ffmpeg", "-v", "error", *args, "-vf", f"scale={W}:{H}:flags=area,format=gray16le", "-f", "rawvideo", "-"], capture_output=True)
    if r.stderr: print(r.stderr.decode()[:300])
    return np.frombuffer(r.stdout, np.uint16).reshape(-1, H, W).astype(np.float32) / 257
v = rd(["-i", sys.argv[1]]); src = np.concatenate([np.load(f"out/film/{a}.npy") for a in [*range(4200, 5040, 120), *range(0, 4200, 120)]])
print(sys.argv[1], "кадров", len(v), "из", len(src)); n = min(len(v), len(src)); d = np.abs(v[:n] - src[:n]).mean((1, 2)); b = (v[:n] - src[:n]).mean((1, 2))
print("  расхождение с исходником, из 255: среднее", round(float(d.mean()), 3), "наибольшее", round(float(d.max()), 2), "кадр файла", int(d.argmax()), "| сдвиг яркости", round(float(b.mean()), 3), round(float(np.abs(b).max()), 2))
print("  петля: последний к первому", round(float(np.abs(v[0] - v[-1]).mean()), 3), "обычный шаг", round(float(np.abs(v[1] - v[0]).mean()), 3), "| самый тёмный кадр", round(float(v.mean((1, 2)).min()), 1), "в исходнике", round(float(src.mean((1, 2)).min()), 1))
