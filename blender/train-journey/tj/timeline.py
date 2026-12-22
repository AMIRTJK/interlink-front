"""Сценарий путешествия: что видно, как освещено и где находится камера в каждый момент цикла."""
from world import *
import earth

T = 84.0
FPS = 60


def lerp(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def curve(keys, t):
    """Монотонная (без выбросов) интерполяция ключей [(t, значение или кортеж)], замкнутая на период T."""
    ks = sorted((k for k in keys if k[0] < T), key=lambda k: k[0])
    tt = np.array([k[0] - T for k in ks] + [k[0] for k in ks] + [k[0] + T for k in ks])
    v = np.array([np.atleast_1d(k[1]) for k in ks] * 3, float)
    h = np.diff(tt)[:, None]
    d = np.diff(v, axis=0) / h
    m = np.zeros_like(v)
    a, b = d[:-1], d[1:]
    w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]
    with np.errstate(divide="ignore", invalid="ignore"):
        m[1:-1] = np.where(a * b > 0, (w1 + w2) / (w1 / a + w2 / b), 0)
    i = int(np.clip(np.searchsorted(tt, t, "right") - 1, 0, len(tt) - 2))
    q = (t - tt[i]) / (tt[i + 1] - tt[i])
    H = h[i]
    r = (2 * q**3 - 3 * q**2 + 1) * v[i] + (q**3 - 2 * q**2 + q) * H * m[i] + (-2 * q**3 + 3 * q**2) * v[i + 1] + (q**3 - q**2) * H * m[i + 1]
    return tuple(float(x) for x in r) if len(r) > 1 else float(r[0])


# ---------- раскадровка цикла (секунды) ----------
# природа 0–13 → поля 17–29 → город 34–46 → лагуна 51–61 → тоннель → космос 63–79 → тоннель → природа с 81.
# Поезд всё время едет вправо с одной скоростью и на одной высоте
SKY = {
    "morning": [(0, 1.0), (13, 1.0), (19, 0.0), (70, 0.0), (76, 1.0)],
    "golden": [(13, 0.0), (19, 1.0), (28, 1.0), (35, 0.0)],
    "dusk": [(28, 0.0), (35, 1.0), (44, .85), (50, 0.0)],
    "dusk_g": [(28, 0.0), (35, 1.0), (43, .75), (51, 0.0)],
    "alien": [(43, 0.0), (51, 1.0), (58, .72), (66, .72), (70, 0.0)],
    "stars": [(46, 0.0), (54, .8), (62, 1.0), (70, 1.0), (76, 0.0)],
}
HAZE_D = [(0, 6200), (13, 6200), (20, 3200), (29, 2300), (36, 3200), (44, 3000), (51, 1700), (58, 2600), (62, 3000), (67, 3000), (70, 800), (76, 1500), (80, 6200)]
HAZE_R = [(0, (.33, .49, .74)), (13, (.35, .50, .73)), (20, (.72, .60, .48)), (29, (.62, .42, .32)), (36, (.17, .17, .27)), (44, (.12, .11, .24)), (51, (.052, .058, .065)), (58, (.0375, .042, .047)), (66, (.0375, .042, .047)), (70, (.0375, .042, .047)), (76, (.33, .49, .74))]
HAZE_L = [(0, (.62, .70, .78)), (13, (.64, .70, .76)), (20, (1.05, .78, .50)), (29, (1.0, .55, .28)), (36, (.36, .22, .22)), (44, (.20, .14, .26)), (51, (.058, .065, .073)), (58, (.042, .047, .053)), (66, (.042, .047, .053)), (70, (.042, .047, .053)), (76, (.62, .70, .78))]
SUN_AZ = [(0, -62), (13, -62), (29, -52), (40, -48)]
SUN_EL = [(0, 27), (13, 25), (20, 15), (29, 8), (36, 3), (84, 27)]
SUN_E = [(0, 5.6), (13, 5.6), (20, 6.4), (29, 4.2), (35, 0.0), (72, 0.0), (76, 5.6)]
SUN_C = [(0, (1, .93, .82)), (13, (1, .92, .80)), (20, (1, .74, .46)), (29, (1, .52, .24)), (76, (1, .93, .82))]




ALIEN = [(-1, (.052, .058, .065)), (-.01, (.052, .058, .065)), (.05, (.046, .052, .060)), (.14, (.022, .027, .035)), (.3, (.008, .010, .015)), (1, (.003, .004, .007))]


from planets import PLANET_RISE, two_moons, pose_bodies, set_air  # noqa: E402  — планетам нужна curve() отсюда


class World:
    def __init__(self, s, ta, tb):
        self.s = s
        self.cam = ext_camera(s)
        self.haze = Haze()
        self.sky = Sky(s)
        H = ASSETS + "/hdris/{0}/{0}.hdr"
        self.sky.hdri("morning", H.format("kloofendal_48d_partly_cloudy_puresky"), float(os.environ.get("ROT", "-21")), 4.0)
        self.sky.hdri("golden", H.format("table_mountain_2_puresky"), float(os.environ.get("ROT2", "-10")), 4.0, tint=(1.15, 1.0, .88))
        self.sky.hdri("dusk", H.format("industrial_sunset_puresky"), float(os.environ.get("ROT3", "200")), 3.0, tint=(.10, .12, .24))
        self.sky.gradient("dusk_g", [(-1, (.03, .03, .05)), (-.02, (.40, .17, .13)), (.03, (.52, .22, .15)), (.10, (.20, .12, .20)), (.22, (.05, .06, .16)), (1, (.01, .015, .05))])
        self.sky.gradient("alien", ALIEN)
        self.sky.hdri("stars", ASSETS + "/hdris/starmap/starmap_2020_4k.exr", 140, 20.0)
        self.sky.finish()
        self.sun = sun(s, -62, 27, (1, .93, .82), 4.2)
        self.moon = sun(s, -116, 20, (.78, .87, 1.0), 0.0, 3)
        # из тоннеля поезд выезжает к началу цикла: природа продолжается в отрицательные координаты
        self.off = T if ta > 72 else 0.0
        ta, tb = ta - self.off, tb - self.off
        cx0, cx1 = ta * V, tb * V
        # слева запас больше: низкое солнце светит оттуда и заводит в кадр тени деревьев, стоящих за краем окна
        CULL[:] = [cx0 - (150 if 18 < tb < 40 else 80), cx1 + 10]
        C = earth.build(cx0, cx1)
        rng = np.random.default_rng(7)
        import fields
        self.rotors = fields.build(C, G0, G1, np.random.default_rng(103))
        try:
            import city
            self.city = city.build(C, G0, G1, rng)
        except ImportError:
            self.city = None
        import fantasy
        self.fan = fantasy.build(C, G0, G1, rng, self.cam)
        self.bodies, self.star = [], None
        if tb > 42:
            self.bodies = two_moons(C)
            # звёзды те же, что в космосе: карта неба растягивается в крупные цветные пятна и просвечивает вокруг луны
            import space
            self.star = space.star_plane(C)
            self.aur = fantasy.aurora(C)
        import tunnel
        if self.off:
            tunnel.build(C, V * (tunnel.B[1] - T), "alps")
        elif tb > 57:
            tunnel.build(C, V * tunnel.A[1], "lagoon")
        self.haze.apply_all()

    def light(self, t, put):
        """Всё, что меняется во времени, но не движется: небо, солнце, луна, свечение города."""
        for k, l in self.sky.layers.items():
            put(l["w"], 0.0 if k == "stars" and self.star else curve(SKY[k], t))
        if self.star:
            put(self.star.inputs[1], .5 * curve(SKY["stars"], t))
        aim_sun(self.sun, curve(SUN_AZ, t), curve(SUN_EL, t), curve(SUN_C, t), curve(SUN_E, t))
        self.moon.data.energy = curve([(45, 0.0), (52, 5.0), (66, 5.0), (72, 0.0), (84, 0.0)], t)
        if self.bodies:
            for _, m in self.aur:
                put(m.node_tree.nodes["GAIN"].inputs[1], curve(PLANET_RISE, t)[1])
            set_air(curve(SKY["alien"], t), put)
        if self.city:
            import city_light
            city_light.pose_dusk(self.city["glow"], t)

    def keys(self, t, f):
        """Ключи всего движущегося в кадре f сцены, который показывает момент t."""
        self.cam.location = (V * (t - self.off), cabin.CAM_Y, cabin.CAM_Z)
        self.cam.keyframe_insert("location", frame=f)
        if self.star:
            o = bpy.data.objects["stars"]
            o.location = (V * t, 0, 0)                            # звёзды бесконечно далеки и едут вместе с поездом
            o.keyframe_insert("location", frame=f)
        if self.bodies:
            pose_bodies(self.bodies, t, V * t, f)
            for o, _ in self.aur:
                o.location = (V * t - 25 * (t - 56), 0, 0)
                o.keyframe_insert("location", frame=f)
        if self.city:
            import city
            city.pose_cars(self.city, t, f)
        for h, ph, w in self.rotors:
            h.rotation_euler = (0, ph + w * t, 0)
            h.keyframe_insert("rotation_euler", frame=f)

    def bake(self, f0, f1):
        """Готовит кадры f0..f1-1 сразу все; после этого кадр меняется через step()."""
        import bake
        s = self.s
        s.render.fps, s.render.motion_blur_shutter = FPS, bake.SHUTTER
        s.frame_start, s.frame_end = f0, f1
        for f in range(f0 - 1, f1 + 1):
            self.keys(f / FPS, f)
        bake.linear()
        self.haze.set(6200, (0, 0, 0), (0, 0, 0), low=.5, lowh=30)
        t = lambda x: x / V + self.off
        bake.track_haze(self.haze, V * ((f0 - 2) / FPS - self.off), V * ((f1 + 1) / FPS - self.off),
                        lambda x: (curve(HAZE_D, t(x)), curve(HAZE_R, t(x)), curve(HAZE_L, t(x))))
        self.put = bake.put

    def step(self, f):
        self.light(f / FPS, self.put)
        self.s.frame_set(f)

    def pose(self, t, fps=FPS, shutter=.62):
        """Камера едет через ключевые кадры соседних моментов, чтобы Cycles получил честный смаз."""
        self.sky.set(**{k: 0.0 if k == "stars" and self.star else curve(v, t) for k, v in SKY.items()})
        if self.star:
            self.star.inputs[1].default_value = .5 * curve(SKY["stars"], t)
        self.haze.set(curve(HAZE_D, t), curve(HAZE_R, t), curve(HAZE_L, t), low=.5, lowh=30)
        aim_sun(self.sun, curve(SUN_AZ, t), curve(SUN_EL, t), curve(SUN_C, t), curve(SUN_E, t))
        self.moon.data.energy = curve([(45, 0.0), (52, 5.0), (66, 5.0), (72, 0.0), (84, 0.0)], t)
        s = self.s
        s.render.fps = fps
        s.render.motion_blur_shutter = shutter
        c = self.cam
        c.animation_data_clear()
        for f in (0, 1, 2):
            tt = t + (f - 1) / fps
            c.location = (V * (tt - self.off), cabin.CAM_Y, cabin.CAM_Z)
            if self.star:
                o = bpy.data.objects["stars"]
                o.location = (V * tt, 0, 0)                   # звёзды бесконечно далеки и едут вместе с поездом
                o.keyframe_insert("location", frame=f)
            rise = curve(PLANET_RISE, tt)
            pose_bodies(self.bodies, tt, V * tt, f)
            if self.bodies:
                for o, m in self.aur:
                    o.location = (V * tt - 25 * (tt - 56), 0, 0)
                    o.keyframe_insert("location", frame=f)
                    m.node_tree.nodes["GAIN"].inputs[1].default_value = rise[1]
            c.keyframe_insert("location", frame=f)
            if self.city:
                import city
                city.pose_cars(self.city, tt, f)
            for h, ph, w in self.rotors:
                h.rotation_euler = (0, ph + w * tt, 0)
                h.keyframe_insert("rotation_euler", frame=f)
        s.frame_set(1)
