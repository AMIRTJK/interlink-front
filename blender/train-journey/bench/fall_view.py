"""Водопады крупно: fall_view.py выход.png масштаб x0 y0 x1 y1 папка:кадр… (доли кадра)"""
import sys, numpy as np, OpenImageIO as oiio
out, k = sys.argv[1], int(sys.argv[2]); x0, y0, x1, y1 = map(float, sys.argv[3:7]); T = []
for q in sys.argv[7:]:
    d, f = q.rsplit(":", 1); a = oiio.ImageBuf(f"{d}/{int(f):05d}.exr").get_pixels(oiio.FLOAT)[..., :3]; h, w = a.shape[:2]
    c = a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]; c = np.clip(c * 5.5, 0, None); c = (c / (1 + c)) ** (1 / 2.2); T.append(np.kron(c, np.ones((k, k, 1))))
n = 1 if len(T) == 1 else 2; T += [np.zeros_like(T[0])] * (-len(T) % n); im = np.concatenate([np.concatenate(T[i:i + n], 1) for i in range(0, len(T), n)], 0).astype(np.float32)
b = oiio.ImageBuf(oiio.ImageSpec(im.shape[1], im.shape[0], 3, "uint8")); b.set_pixels(oiio.ROI(), im); b.write(out)
