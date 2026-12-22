import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *
import timeline
ts = [float(x) for x in os.environ["T"].split(",")]
pct = float(os.environ.get("PCT", "60")) / 100
s = reset()
t0 = time.time()
W = timeline.World(s, min(ts), max(ts))
print("BUILD", round(time.time() - t0, 1))
setup_cycles(s, int(os.environ.get("SPP", "48")), cabin.REN_W, cabin.REN_H, clamp=6)
s.render.resolution_percentage = int(pct * 100)
s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transparent_max_bounces = 5, 2, 3, 12
print("BORDER", window_border(s))
s.render.use_motion_blur = True
out_png(s, exposure=float(os.environ.get("EXP", "0")))
for t in ts:
    t0 = time.time()
    W.pose(t)
    render(os.path.join(OUT, f"{os.environ.get('NAME', 'w')}_{t:05.1f}.png"))
    print("FRAME", t, round(time.time() - t0, 2))
