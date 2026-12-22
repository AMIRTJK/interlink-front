"""Эталон Cycles: салон с предметами под светом кадра f. Аргументы: кадр выход.exr сэмплы x0 x1 y0 y1 (доли кадра, y снизу)."""
import sys, os
sys.path.insert(0, os.path.join(os.environ["TJ_ROOT"], "tj"))
from cabin_scene import *
a = sys.argv[sys.argv.index("--") + 1:]
z = np.load(a[1] + ".light.npz")
C = Cabin(int(a[2]), 100, with_props=True)
i = np.argsort(-z["S"].sum(1))[:2]
C.set(z["E"], [(int(k), float(z["S"][k].max()), tuple(z["S"][k] / max(z["S"][k].max(), 1e-9))) for k in i if z["S"][k].max() > 1e-6], float(z["b"]), float(z["c"]))
props.pose_all(C.P, float(a[0]) / 60, 60, 79)
r = C.s.render
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, a[3:7])
import time; t = time.time(); render(a[1]); print("REF_SEC", round(time.time() - t, 1))
