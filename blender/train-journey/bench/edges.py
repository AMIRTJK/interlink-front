"""Стыки кусков по готовым кадрам: шаг яркости и цвета на границе сравнивается с обычными шагами рядом.
Пример: edges.py fr/ext 120 0 3720"""
import sys, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np, OpenImageIO as oiio
d, step, a, b = sys.argv[1], *map(int, sys.argv[2:5]); off = int(sys.argv[5]) if len(sys.argv) > 5 else 0
def bands(f):
    p = f"{d}/{f:05d}.exr"
    if not os.path.exists(p): return None
    x = np.clip(oiio.ImageBuf(p).get_pixels(oiio.FLOAT)[..., :3], 0, 4) ** (1 / 2.2) * 255
    h = x.shape[0] // 6
    return np.stack([x[i * h:(i + 1) * h].mean((0, 1)) for i in range(6)])
def edge(e):
    v = [bands(f) for f in range(e - 5, e + 5)]
    if any(q is None for q in v): return e, None, None
    s = np.abs(np.diff(np.stack(v), axis=0)); at = s[4]; near = np.delete(s, 4, 0).max(0)
    return e, float(at.max()), float((at - near).max())
with ThreadPoolExecutor(4) as ex:
    R = list(ex.map(edge, range(a + off, b + 1, step)))
for e, at, over in R:
    print(e, "нет кадров" if at is None else f"шаг {at:.2f} сверх обычного {over:+.2f} {'СМОТРЕТЬ' if over > 1 else 'ok'}")
