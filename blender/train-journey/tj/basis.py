"""Считает вклад каждого источника света в картинку купе. Аргументы: доля i/n для параллельного запуска."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabin_scene import *
a = [int(x) for x in sys.argv[sys.argv.index("--") + 1:]]
i, n, pct = a[:3]
limit = a[3] if len(a) > 3 else 999
D = os.path.join(ROOT, f"cab{pct}")
os.makedirs(D, exist_ok=True)
jobs = [("bulb", 0), ("cove", 0)] + [("sun", k) for k in range(len(light.SUNS))] + [("env", k) for k in range(light.NC)]
jobs = [j for j in jobs[i::n] if not os.path.exists(os.path.join(D, f"{j[0]}{j[1]:03d}.exr"))][:limit]
if not jobs:
    sys.exit(0)
C = Cabin(128, pct)
for kind, k in jobs:
    t = time.time()
    if kind == "env":
        E = np.zeros((light.NC, 3)); E[k] = 1
        C.set(E)
    elif kind == "sun":
        C.set(suns=[(k, 1.0, (1, 1, 1))])
    else:
        C.set(**{kind: 1.0})
    p = os.path.join(D, f"{kind}{k:03d}.exr")
    render(p + ".tmp.exr"); os.replace(p + ".tmp.exr", p)
    print("PASS", kind, k, round(time.time() - t, 1), flush=True)
