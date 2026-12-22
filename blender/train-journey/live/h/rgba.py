import os, glob, numpy as np, OpenImageIO as oiio
A=os.environ["TJ_ROOT"]+"/live/assets"; os.makedirs(A+"/rgba",exist_ok=True)
for p in glob.glob(A+"/*.png"):
    b=oiio.ImageBuf(p).get_pixels(oiio.UINT8); h,w=b.shape[:2]; o=np.full((h,w,4),255,np.uint8); o[...,:b.shape[2]]=b
    o=np.ascontiguousarray(o[::-1])
    o.tofile(f"{A}/rgba/{os.path.basename(p)}@{w}@{h}")
