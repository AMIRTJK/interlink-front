"""Готовит 3D-LUT для ffmpeg: логарифмически сжатый линейный свет -> экранный цвет с плёночной кривой AgX."""
import sys, numpy as np, PyOpenColorIO as ocio
cfg = ocio.Config.CreateFromFile(sys.argv[1])
LO, HI, N = -10.0, 6.5, 65
look = sys.argv[3]
g = np.linspace(0, 1, N)
b, gr, r = np.meshgrid(g, g, g, indexing="ij")
rgb = 2 ** (np.stack([r, gr, b], -1).reshape(-1, 3) * (HI - LO) + LO) - 2 ** LO
dv = ocio.DisplayViewTransform(src="Linear Rec.709", display="sRGB", view="AgX")
grp = ocio.GroupTransform()
if look != "none":
    grp.appendTransform(ocio.LookTransform(src="Linear Rec.709", dst="Linear Rec.709", looks=look))
grp.appendTransform(dv)
cpu = cfg.getProcessor(grp).getDefaultCPUProcessor()
a = rgb.astype(np.float32).copy()
cpu.applyRGB(a)
a = np.clip(a, 0, 1)
with open(sys.argv[2], "w") as f:
    f.write(f"LUT_3D_SIZE {N}\n" + "\n".join("%.6f %.6f %.6f" % tuple(q) for q in a) + "\n")
i = [np.argmin(abs(rgb - v).sum(1)) for v in (.0, .02, .18, 1.0, 4.0)]
print("LUT", [np.round(a[k], 3).tolist() for k in i])
