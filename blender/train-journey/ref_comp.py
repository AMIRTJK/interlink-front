"""Проявляет эталон Cycles тем же путём, что и видео: ref_comp.py кадр папка_вида эталон.exr выход.png | light кадр выход.exr"""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.environ["TJ_ROOT"], "tj"))
from comp import *
if sys.argv[1] == "light":
    E, S, b, c = lights(Drivers(), int(sys.argv[2])); np.savez(sys.argv[3] + ".light.npz", E=E, S=S, b=b, c=c); sys.exit()
f = int(sys.argv[1]); C = Comp("cab100", None, frames=[f], ext=(sys.argv[2],) * 2)
R = rd(sys.argv[3]); base, al = C.interior(f), C.alpha.copy(); m = R[..., 3] > 0
m &= np.abs(R[..., :3]).sum(-1) > 0
C.interior = lambda _: np.where(m[..., None], R[..., :3], base).astype(np.float32)
C.alpha = np.where(m, np.clip(R[..., 3], 0, 1), al)
a = C.frame(f); h, w = a.shape[:2]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{w}x{h}", "-i", "-", "-vf", ff_vf(LUT), "-pix_fmt", "rgb24", sys.argv[4]], input=(encode_log(a) * 65535 + .5).astype(np.uint16).tobytes(), check=True)
print("REF", w, h)
