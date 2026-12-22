import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *
import space
s = reset(); S = space.Space(s)
setup_cycles(s, 32, cabin.REN_W, cabin.REN_H, clamp=6)
s.render.resolution_percentage = int(os.environ.get("PCT", "60"))
s.cycles.max_bounces, s.cycles.transparent_max_bounces = 3, 8
window_border(s); s.render.use_motion_blur = True; out_png(s)
for t in [float(x) for x in os.environ["T"].split(",")]:
    t0 = time.time(); S.pose(t); render(os.path.join(OUT, f"{os.environ.get('NAME','spc')}_{t:05.1f}.png")); print("FRAME", t, round(time.time() - t0, 2))
