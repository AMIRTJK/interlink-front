"""Прослушивание без браузера: mix.py выход.wav начало длина [1] — кусок пути с громкостями из train/audio/model.ts, 1 — добавить удары предметов по очереди."""
import re, sys, wave
import numpy as np
from dsp import *
from ambient import save, EDGE
out, start, length = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); knocks = len(sys.argv) > 4
src = open("D:/Разработка/Проекты/interlink-front/src/features/Profile/ui/DesktopMode/train/audio/model.ts", encoding="utf-8").read()
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels()).T / 32768
n = int(length * SR); t = (start + np.arange(n) / SR) % 84; y = np.zeros((2, n))
for name, L, path in re.findall(r'(\w+): \{ file: "\w+\.mp3", length: (\d+), path: (\[\[.*?\]\]) \}', src):
    a = rd(f"out/{name}.wav")[:, int(EDGE * SR):int((EDGE + int(L)) * SR)]; p = np.array(eval(path), float)
    y += a[:, np.arange(n) % a.shape[1]] * np.interp(t, p[:, 0], p[:, 1])
if knocks:
    from props import KINDS, SLOT, VARIANTS
    s = rd("out/props.wav")[0]; names = [k.__name__ for k in KINDS]; at = 4.0
    for k, lev in (("glass", .9), ("metal", .6), ("china", .8), ("book", 1), ("fruit", .9), ("frame", .6), ("pen", .5), ("sugar", .5), ("paper", .3), ("cloth", .9)):
        for v, force in enumerate((.35, .8)):
            for q, g in ((k, lev), ("cloth" if k == "cloth" else "wood", .35)):
                i = (names.index(q) * VARIANTS + v) * int(SLOT * SR); place(y, s[i:i + int(SLOT * SR)], at + v * .7, g * force ** .8)
        at += 1.9
save(out, y * .8); print("пик", round(float(np.abs(y * .8).max()), 2))
