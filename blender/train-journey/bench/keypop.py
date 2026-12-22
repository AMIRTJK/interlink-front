"""Видно ли обновление картинки на ключевых кадрах: шаг салона по блокам 8×8 на ключевом кадре против соседних. keypop.py файл"""
import sys, subprocess, numpy as np
sys.path.insert(0, "bench"); import fullspeed
from concurrent.futures import ThreadPoolExecutor
f = sys.argv[1]; w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.split(","))
m = np.ones((h // 8, w // 8), bool); m[int(.19 * h / 8):int(.75 * h / 8), int(.23 * w / 8):int(.77 * w / 8)] = False
def one(k):
    r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-ss", f"{k / 60 - .05:.4f}", "-i", f, "-frames:v", "6", "-pix_fmt", "gray16le", "-f", "rawvideo", "-"], capture_output=True).stdout
    v = np.frombuffer(r, np.uint16).reshape(-1, h, w).astype(np.float32)[:, :h // 8 * 8, :w // 8 * 8] / 257
    b = v.reshape(len(v), h // 8, 8, w // 8, 8).mean((2, 4)); d = np.abs(np.diff(b, axis=0))[:, m]
    return k, np.round(d.mean(1), 2), np.round(np.percentile(d, 99.5, axis=1), 1)
with ThreadPoolExecutor(4) as ex:
    for k, a, p in ex.map(one, (600, 1200, 2100, 3000, 3900, 4800)): print(f"  {k}: средний шаг {a}  самые заметные блоки {p}")
