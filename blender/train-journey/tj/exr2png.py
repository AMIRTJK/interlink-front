import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
a=sys.argv[sys.argv.index("--")+1:]
s=reset(); out_png(s)
for i,o in zip(a[::2],a[1::2]):
    im=bpy.data.images.load(os.path.abspath(i)); im.colorspace_settings.name="Linear Rec.709"; im.save_render(os.path.abspath(o),scene=s)
