"""Космос: чёрное небо с резкими звёздами, луны-серпы и Земля. Поезд едет вправо, поэтому всё плывёт мимо окна влево.

Въезд и выезд — тоннели в астероидах (tunnel.py). Высота поезда и размеры всех тел постоянны.
"""
from world import *
import timeline as tl
import space_stars as stars
import space_earth as se
import tunnel
from space_nodes import Nodes, quiet

R = se.R
SUN = (-62, 27)

EARTH_D, EARTH_L = 1.62, -1.5                               # расстояние до центра Земли в радиусах и наклон, градусы
AZ_V, MIDDLE = 7.4, 71.25                                   # Земля проплывает справа налево, градусов в секунду; в этот момент она напротив окна


def star_shift(t):
    return 90000.0 * stars.DRIFT * max(0.0, t - tunnel.A[1] + .2)


def star_plane(C):
    """Полотно звёзд складывается с небом, а не заслоняет его: в конце сквозь него проступает голубой воздух."""
    stars.build()
    im = bpy.data.images.load(stars.FILE, check_existing=True)
    im.colorspace_settings.name = "Linear Rec.709"
    g = Nodes("stars")
    e = g.new("Emission"); e.name = "GAIN"
    g.L.new(g.img(im, g.new("UVMap").outputs[0], "Linear", "CLIP").outputs[0], e.inputs[0])
    m = g.done(g.plus(e.outputs[0], g.clear()))
    y = 90000.0
    q = [(stars.X0, stars.Z0), (stars.X1, stars.Z0), (stars.X1, stars.Z1), (stars.X0, stars.Z1)]
    o = mesh_obj("stars", [(a * y, y + cabin.CAM_Y, b * y + cabin.CAM_Z) for a, b in q], [(0, 1, 2, 3)], m, C, smooth=False, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    quiet(o)
    return e


class Space:
    def __init__(self, s, ta=62.0, tb=80.5):
        self.s, self.cam = s, ext_camera(s)
        self.cam.data.clip_start = .02
        C = collection("space")
        sky = self.sky = Sky(s)
        sky.gradient("dark", [(-1, (0, 0, 0)), (1, (0, 0, 0))])
        sky.finish()
        light = sun_dir(*SUN)
        self.star = star_plane(C)
        self.bodies = tl.two_moons(C)
        self.e = se.earth(C, light)
        self.dome, self.air = se.air_dome("earth_air", C, 1.1, 1.8, (.046, .108, .255), light, .80, (.92, .97, 1.0), haze=.25)
        self.sun = sun(s, *SUN, (1, .97, .92), 5.0, .5)
        if ta < 68:
            tunnel.build(C, V * tunnel.A[1], "space_out")
        if tb > 75:
            tunnel.build(C, V * tunnel.B[1], "space_in")

    def pose(self, t, fps=60, shutter=.62):
        s = self.s
        self.sky.set(dark=1.0)
        self.star.inputs[1].default_value = 1.0
        s.render.fps, s.render.motion_blur_shutter = fps, shutter
        for o in (self.cam, self.e, self.dome, bpy.data.objects["stars"]):
            o.animation_data_clear()
        el = math.radians(EARTH_L) - math.asin(1 / EARTH_D)
        for f in (0, 1, 2):
            q = t + (f - 1) / fps
            x = V * q
            az = math.radians(AZ_V * (MIDDLE - q))
            e = np.array([math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)]) * R * EARTH_D
            stars_ = bpy.data.objects["stars"]
            self.cam.location = self.dome.location = (x, cabin.CAM_Y, cabin.CAM_Z)
            self.e.location, self.e.rotation_euler = self.cam.location + Vector(e), (0, 0, -az)
            stars_.location = (x - star_shift(q), 0, 0)
            for o in (self.cam, self.e, self.dome, stars_):
                o.keyframe_insert("location", frame=f)
            self.e.keyframe_insert("rotation_euler", frame=f)
            if f == 1:
                for i in range(3):
                    self.air.inputs[i].default_value = -e[i]
            tl.pose_bodies(self.bodies, q, x, f, True)
        s.frame_set(1)
