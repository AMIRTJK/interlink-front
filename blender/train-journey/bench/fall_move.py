"""Течёт ли водопад: рисунок струи вдоль падения в соседних кадрах, сдвиг вниз за кадр."""
import sys, os, numpy as np
sys.path.insert(0, "bench"); import fullspeed, OpenImageIO as oiio
F = [3240 + i for i in range(0, 11, 2)]; R = []
for f in F:
    a = oiio.ImageBuf(f"{sys.argv[1]}/{f:05d}.exr").get_pixels(oiio.FLOAT)[..., :3].mean(-1); R.append(a)
h, w = R[0].shape; print(h, w); from numpy.fft import rfft, irfft
def strip(a, x0): # яркая струя: в каждой строке берём максимум рядом с прошлым положением
    out, x = [], x0
    for y in range(int(h * .27), int(h * .50)):
        s = a[y, max(x - 4, 0):x + 5]; x = max(x - 4, 0) + int(s.argmax()); out.append(a[y, x - 2:x + 3].mean())
    v = np.log(np.array(out) + 1e-5); return v - np.convolve(np.pad(v, 12, "edge"), np.ones(25) / 25, "valid")
y = int(h * .30); c = R[0][y]; x = int(w * .30) + int(c[int(w * .30):int(w * .62)].argmax()); print("струя x", x); P = []
for a in R:
    s = a[y, max(x - 14, 0):x + 6]; x = max(x - 14, 0) + int(s.argmax()); P.append(strip(a, x))
for i in range(1, len(P)):
    k = [np.corrcoef(P[0][max(0, -d):len(P[0]) - max(0, d)], P[i][max(0, d):len(P[0]) + min(0, d)])[0, 1] for d in range(-20, 41)]; j = int(np.argmax(k)); print("кадр +", F[i] - F[0], "сдвиг вниз, точек", j - 20, "совпадение", round(k[j], 2), "без сдвига", round(k[20], 2))
