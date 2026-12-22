"""Освещённость снаружи во времени: панорама вокруг поезда и видимость солнца. Аргументы: world|space f0 f1 step."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *
import timeline, light

kind, f0, f1, step = sys.argv[sys.argv.index("--") + 1:][:4]
f0, f1, step = int(f0), int(f1), int(step)
D = os.path.join(ROOT, os.environ.get("ENVD", "fr/env")); os.makedirs(D, exist_ok=True)
if all(os.path.exists(os.path.join(D, f"{kind}_{f:05d}.npz")) for f in range(f0, f1, step)):
    sys.exit(0)                                            # всё готово: сцену не строим
s = reset()
if kind == "world":
    W = timeline.World(s, f0 / 60 - .5, f1 / 60 + .5)
else:
    import space
    W = space.Space(s, f0 / 60 - .5, f1 / 60 + .5)
PW, PH = 80, 72
setup_cycles(s, 32, PW, PH, denoise=False, clamp=6)
c = s.cycles
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 3, 1, 2, 8
c.use_animated_seed = False
cam = W.cam.data
cam.type, cam.panorama_type = "PANO", "EQUIRECTANGULAR"
cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = -math.radians(96), math.radians(96), -math.pi / 2, math.pi / 2
s.render.use_motion_blur = False
out_exr(s, "NONE", rgba=False)
az, el = np.meshgrid(-96 + 192 * (np.arange(PW) + .5) / PW, 90 - 180 * (np.arange(PH) + .5) / PH)
tmp = os.path.join(D, f"_{kind}{f0}.exr")
im = None
for f in range(f0, f1, step):
    p = os.path.join(D, f"{kind}_{f:05d}.npz")
    if os.path.exists(p):
        continue
    t = f / 60
    q0 = time.time(); W.pose(t); q1 = time.time()
    render(tmp); q2 = time.time()
    if im is None:
        im = bpy.data.images.load(tmp)
    else:
        im.reload()
    x = np.empty(PW * PH * 4, np.float32); im.pixels.foreach_get(x)
    img = x.reshape(PH, PW, 4)[::-1, :, :3]
    E = light.pano_to_cells(img, az, el)
    vis = 1.0
    sky_sun = space.SUN if kind == "space" else (timeline.curve(timeline.SUN_AZ, t), timeline.curve(timeline.SUN_EL, t)) if timeline.curve(timeline.SUN_E, t) > 0 else None
    if sky_sun:
        # доля солнечного света, прошедшая сквозь деревья: лучи из плоскости окна в сторону солнца; камень тоннеля закрывает его полностью
        dg = bpy.context.evaluated_depsgraph_get()
        d = sun_dir(*sky_sun)
        o = W.cam.matrix_world.translation
        hit = []
        for a in np.linspace(-1.6, 1.6, 9):
            for b in (-.4, 0, .4):
                ok, _, _, _, ob, _ = s.ray_cast(dg, Vector((o.x + a, 1.5, o.z - .16 + b)), d, distance=900)
                hit.append(0 if not ok else 1 if ob.name.startswith("tunnel") else .75)
        vis = 1 - float(np.mean(hit))
    np.savez(p, E=E, vis=vis)
    if os.environ.get('TIMING'): print('TM', f, round(q1 - q0, 2), round(q2 - q1, 2), round(time.time() - q2, 2), flush=True)
print("DRV", kind, f0, f1, flush=True)
