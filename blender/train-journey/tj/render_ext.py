"""Покадровый рендер вида из окна. Аргументы: world|space, первый и последний кадр, шаг, папка, процент размера."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.join(os.environ["TJ_ROOT"], "bench"))
import fullspeed                                           # Windows держит фоновые программы на части ядер
from world import *
import timeline

kind, f0, f1, step, out, pct = sys.argv[sys.argv.index("--") + 1:][:6]
f0, f1, step, pct = int(f0), int(f1), int(step), int(pct)
fr = [f for f in range(f0, f1, step) if not os.path.exists(os.path.join(out, f"{f:05d}.exr"))]
if not fr:
    sys.exit(0)
s = reset()
t0 = time.time()
if kind == "world":
    W = timeline.World(s, f0 / 60 - .05, f1 / 60 + .05)
else:
    import space
    W = space.Space(s, f0 / 60, f1 / 60)
# замер на городе: 24 луча вместо 48 быстрее на четверть, а ошибка против эталона почти та же (2,57 и 2,34 из 255)
setup_cycles(s, 24 if kind == "world" else 40, cabin.REN_W, cabin.REN_H, clamp=6)
c = s.cycles
s.render.resolution_percentage = pct
c.adaptive_threshold, c.adaptive_min_samples = (.06, 8) if kind == "world" else (.04, 12)
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 4, 2, 3, 3, 8
c.use_animated_seed = False
window_border(s)
s.render.use_motion_blur = True
out_exr(s, "DWAA", rgba=False)
s.render.image_settings.quality = 92
print("BUILD", round(time.time() - t0, 1), flush=True)
t0 = time.time()
fast = hasattr(W, "bake") and not os.environ.get("SLOW")
if fast:
    W.bake(fr[0], fr[-1] + 1)
    print("BAKE", round(time.time() - t0, 1), flush=True); t0 = time.time()
g = os.environ.get("GATE")
if g:                                                      # сцена готова: ждём, пока освободится видеокарта (blw.sh)
    open(g + ".ready", "w").close()
    while not os.path.exists(g + ".go"):
        if not os.path.exists(g + ".alive") or time.time() - os.path.getmtime(g + ".alive") > 90:
            sys.exit("очередь остановлена")
        time.sleep(.1)
    print("WAIT", round(time.time() - t0, 1), flush=True); t0 = time.time()
for i, f in enumerate(fr):
    W.step(f) if fast else W.pose(f / 60)
    p = os.path.join(out, f"{f:05d}.exr")
    render(p + ".tmp.exr")
    os.replace(p + ".tmp.exr", p)
    if i == 0:
        print("FIRST", round(time.time() - t0, 1), flush=True); t0 = time.time()
print("DONE", f0, f1, "avg", round((time.time() - t0) / max(len(fr) - 1, 1), 2), flush=True)
