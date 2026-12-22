"""Средние цвета в контрольных точках: эталон Cycles против живого слоя. measure.py живой.png эталон.png"""
import sys, numpy as np, OpenImageIO as oiio
rd = lambda p: np.asarray(oiio.ImageBuf(p).get_pixels(oiio.FLOAT))[..., :3]
A, B = rd(sys.argv[1]), rd(sys.argv[2])
P = dict(table_sun=(1300,1175), table_shade=(1060,1240), shadow_book=(1220,1160), shadow_glass=(1545,1185), apple_l=(1298,1118), apple_r=(1335,1122), lemon_l=(1360,1112), lemon_r=(1388,1118), page_low=(1110,1190), page_up=(1070,1160), cover=(1085,1145), cover_sun=(1140,1100), tea_top=(1462,1108), tea_mid=(1465,1140), glass_top=(1460,1084), saucer=(1545,1143), sugar=(1540,1128), ticket=(1270,1222), pen=(1390,1228), pillowL=(700,1290), pillowL2=(600,1240), pillowR=(1850,1290), pillowR2=(1950,1240))
for k, (x, y) in P.items():
    a, b = [q[y-4:y+5, x-4:x+5].reshape(-1, 3).mean(0) for q in (A, B)]
    print(f"{k:12s} live {np.round(a*255).astype(int)}  ref {np.round(b*255).astype(int)}  lin-ratio {np.round((b/np.maximum(a,1e-3))**2.2,2)}")
