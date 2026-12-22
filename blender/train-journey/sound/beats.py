"""Насколько стук колёс слышен над гулом: на полном спектре и на динамике ноутбука (без низа)."""
import wave, numpy as np
from dsp import *
w = wave.open("out/rail.wav"); y = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).T[:, SR // 2:-SR // 2].mean(0) / 32768
for nm, lo in (("весь спектр", 20), ("динамик ноутбука", 220)):
    z = filt(y, lambda f: (f > lo) * 1.0); k = int(.02 * SR); e = np.sqrt((z[:len(z) // k * k].reshape(-1, k) ** 2).mean(1)); n = 75; E = 20 * np.log10(e[:len(e) // n * n].reshape(-1, n)); m = E.mean(0)
    print(nm, "фон", round(float(np.median(m)), 1), "удары выше фона на", [round(float(m[int(t / .02):int(t / .02) + 3].max() - np.median(m)), 1) for t in (0, .12, .56, .68)], "дБ")
