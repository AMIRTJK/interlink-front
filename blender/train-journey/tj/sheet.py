"""Контактный лист из EXR: sheet.py выход.png колонок ширина файлы..."""
import sys, numpy as np, OpenImageIO as oiio, PyOpenColorIO as ocio, subprocess, os
cfg = ocio.Config.CreateFromFile("C:/Program Files/Blender Foundation/Blender 5.2/5.2/datafiles/colormanagement/config.ocio")
g = ocio.GroupTransform([ocio.LookTransform(src="Linear Rec.709", dst="Linear Rec.709", looks="AgX - Medium High Contrast"), ocio.DisplayViewTransform(src="Linear Rec.709", display="sRGB", view="AgX")])
cpu = cfg.getProcessor(g).getDefaultCPUProcessor()
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
T = []
for p in sys.argv[4:]:
    b = oiio.ImageBuf(p); s = b.spec()
    h = round(w * s.height / s.width)
    a = oiio.ImageBufAlgo.resize(b, roi=oiio.ROI(0, w, 0, h, 0, 1, 0, 3)).get_pixels(oiio.FLOAT)[..., :3].copy(order="C")
    cpu.applyRGB(a); T.append(np.clip(a, 0, 1))
while len(T) % cols: T.append(np.zeros_like(T[0]))
S = np.concatenate([np.concatenate(T[i:i + cols], 1) for i in range(0, len(T), cols)], 0)
S = (S * 255 + .5).astype(np.uint8)
o = oiio.ImageOutput.create(out); o.open(out, oiio.ImageSpec(S.shape[1], S.shape[0], 3, oiio.UINT8)); o.write_image(np.ascontiguousarray(S)); o.close()
