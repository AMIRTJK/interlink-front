"""Сравнение двух папок кадров с одинаковыми именами в единицах экрана 0..255: same.py папка_а папка_б [кадры...]"""
import sys, os, numpy as np, OpenImageIO as oiio, PyOpenColorIO as ocio
cfg = ocio.Config.CreateFromFile("C:/Program Files/Blender Foundation/Blender 5.2/5.2/datafiles/colormanagement/config.ocio")
g = ocio.GroupTransform([ocio.LookTransform(src="Linear Rec.709", dst="Linear Rec.709", looks="AgX - Medium High Contrast"), ocio.DisplayViewTransform(src="Linear Rec.709", display="sRGB", view="AgX")])
cpu = cfg.getProcessor(g).getDefaultCPUProcessor()
def rd(p):
    a = oiio.ImageBuf(p).get_pixels(oiio.FLOAT)[..., :3].copy(order="C"); cpu.applyRGB(a); return 255 * np.clip(a, 0, 1)
a, b = sys.argv[1:3]
for n in sorted(set(os.listdir(a)) & set(os.listdir(b))):
    x, y = rd(f"{a}/{n}"), rd(f"{b}/{n}"); e = np.abs(x - y).max(-1)
    print(n, "mean %.2f p99 %.1f max %.0f  bias %s" % (e.mean(), np.percentile(e, 99), e.max(), np.round((x - y).mean((0, 1)), 2)))
