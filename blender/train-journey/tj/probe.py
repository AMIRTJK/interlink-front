"""Свет, приходящий к столику изнутри купе: панорама вокруг предметов для каждого источника. Нужна интерактивному слою."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabin_scene import *
a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["table"]
POS = dict(table=(0.0, -0.27, 0.735 + 0.10), left=(-.76, -.36, .74), right=(.76, -.36, .74))
D = os.path.join(ROOT, "probe" if a[0] == "table" else "probe_" + a[0]); os.makedirs(D, exist_ok=True)
C = Cabin(256, 100); s = C.s
PW, PH = 128, 64
s.render.resolution_x, s.render.resolution_y = PW, PH
s.render.film_transparent = False
cam = s.camera; cd = cam.data
cd.type, cd.panorama_type = "PANO", "EQUIRECTANGULAR"
cd.dof.use_dof = False
cd.shift_x = cd.shift_y = 0
cam.location = POS[a[0]]                                   # центр столика или место подушки
s.cycles.adaptive_threshold = .02
s.cycles.sample_clamp_indirect = 0
out_exr(s, "ZIP", rgba=False)
jobs = [("bulb", 0), ("cove", 0)] + [("sun", k) for k in range(len(light.SUNS))] + [("env", k) for k in range(light.NC)]
for kind, k in jobs:
    p = os.path.join(D, f"{kind}{k:03d}.exr")
    if os.path.exists(p):
        continue
    if kind == "env":
        E = np.zeros((light.NC, 3)); E[k] = 1; C.set(E)
    elif kind == "sun":
        C.set(suns=[(k, 1.0, (1, 1, 1))])
    else:
        C.set(**{kind: 1.0})
    render(p + ".tmp.exr"); os.replace(p + ".tmp.exr", p)
print("PROBEDONE", len(jobs), flush=True)
