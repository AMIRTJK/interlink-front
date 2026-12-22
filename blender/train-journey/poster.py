"""Неподвижный кадр салона без предметов: poster.py кадр папка_вида выход.png. Базис считается только под этот кадр."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.environ["TJ_ROOT"], "tj"))
import comp
from comp import *
f, ext, out = int(sys.argv[1]), sys.argv[2], sys.argv[3]
C = Comp("cab100", None, frames=[f], ext=(ext, ext))
a = C.frame(f); h, w = a.shape[:2]
np.save(out + ".npy", a.astype(np.float16))
cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{w}x{h}", "-i", "-", "-vf", ff_vf(LUT), "-pix_fmt", "rgb24", out]
subprocess.run(cmd, input=(encode_log(a) * 65535 + .5).astype(np.uint16).tobytes(), check=True)
print("POSTER", w, h, "rank", C.r)
