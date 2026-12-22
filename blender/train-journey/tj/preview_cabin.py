import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import cabin
s = reset()
M, L = cabin.build(s)
try:
    import props
    P = props.build(s, M)
except ImportError as e:
    print("no props", e)
cabin.camera(s, False)
L["bulb"].node_tree.nodes["Emission"].inputs[1].default_value = 60
L["cove"].node_tree.nodes["Emission"].inputs[1].default_value = 2
w = bpy.data.worlds.new("w"); s.world = w
nt = w.node_tree or (setattr(w, "use_nodes", True) or w.node_tree)
nt.nodes.clear()
bg, out = nt.nodes.new("ShaderNodeBackground"), nt.nodes.new("ShaderNodeOutputWorld")
env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(ASSETS + "/hdris/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky.hdr")
mp, tc = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexCoord")
mp.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("ROT", "100"))))
nt.links.new(tc.outputs["Generated"], mp.inputs[0]); nt.links.new(mp.outputs[0], env.inputs[0])
nt.links.new(env.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
lp, mr = nt.nodes.new("ShaderNodeLightPath"), nt.nodes.new("ShaderNodeMapRange")
mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 5.0, 0.8
nt.links.new(lp.outputs["Is Camera Ray"], mr.inputs[0]); nt.links.new(mr.outputs[0], bg.inputs[1])
if "T" in os.environ:
    props.pose_all(P, float(os.environ["T"]), 0, 19)
    cabin.pose_curtains(1.0, float(os.environ["T"]))
p = float(os.environ.get("PCT", "50")) / 100
setup_cycles(s, int(os.environ.get("SPP", "96")), int(2560 * p), int(1440 * p))
out_png(s, exposure=float(os.environ.get("EXP", "0.6")))
import time; t = time.time()
render(os.path.join(OUT, os.environ.get("NAME", "cabin") + ".png"))
print("RENDER_SEC", time.time() - t)

