"""Сцена купе для расчёта света: карта окружения вместо улицы, солнце и лампы с управляемой яркостью."""
from common import *
import cabin, props, light
import numpy as np


class Cabin:
    def __init__(self, spp=96, pct=100, with_props=False):
        """with_props=False: мелкие предметы в видео не попадают — их рисует интерактивный слой на сайте."""
        s = self.s = reset()
        self.M, self.L = cabin.build(s)
        self.P = props.build(s, self.M) if with_props else {}
        cabin.camera(s, True)
        w = bpy.data.worlds.new("w"); s.world = w
        if not w.node_tree: w.use_nodes = True
        nt = w.node_tree; nt.nodes.clear()
        bg, out, env, tc = [nt.nodes.new(n) for n in ("ShaderNodeBackground", "ShaderNodeOutputWorld", "ShaderNodeTexEnvironment", "ShaderNodeTexCoord")]
        self.im = bpy.data.images.new("env", light.EW, light.EH, float_buffer=True, alpha=False)
        self.im.colorspace_settings.name = "Non-Color"
        env.image = self.im
        nt.links.new(tc.outputs["Generated"], env.inputs[0]); nt.links.new(env.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
        w.cycles.sampling_method, w.cycles.sample_map_resolution = "MANUAL", 256
        self.suns = []
        for k in range(2):                                  # два соседних положения дают плавное движение тени
            li = bpy.data.lights.new(f"sun{k}", "SUN"); li.angle, li.energy = math.radians(1.4), 0
            self.suns.append(add(bpy.data.objects.new(f"sun{k}", li)))
        setup_cycles(s, spp, cabin.REN_W, cabin.REN_H, bounces=8, clamp=6)
        c = s.cycles
        c.adaptive_threshold, c.adaptive_min_samples = .012, 24
        c.use_animated_seed = False
        s.render.film_transparent = True
        s.render.resolution_percentage = pct
        out_exr(s, "ZIP")
        self.set()

    def sun_at(self, k, az, el, e, col=(1, 1, 1)):
        a, h = math.radians(az), math.radians(el)
        o = self.suns[k]
        o.rotation_euler = Vector((math.sin(a) * math.cos(h), math.cos(a) * math.cos(h), math.sin(h))).to_track_quat("Z", "Y").to_euler()
        o.data.energy, o.data.color = e, col
        o.hide_render = e <= 0

    def set(self, E=None, suns=(), bulb=0.0, cove=0.0):
        """E — яркости узлов неба (NC,3); suns — [(индекс положения, энергия, цвет)] не более двух."""
        self.im.pixels.foreach_set(light.env_image(np.zeros((light.NC, 3)) if E is None else E).ravel())
        self.im.update(); self.im.update_tag()
        for k in range(2):
            if k < len(suns):
                i, e, col = suns[k]
                self.sun_at(k, *light.SUNS[i], e, col)
            else:
                self.sun_at(k, 0, 30, 0)
        for n, v in (("bulb", bulb), ("cove", cove)):
            self.L[n].node_tree.nodes["Emission"].inputs[1].default_value = v
