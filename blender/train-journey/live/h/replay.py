"""Проигрывает записанные вызовы WebGL2 на OpenGL видеокарты и сохраняет кадры: проверка шейдеров без браузера."""
import ctypes as ct, ctypes.wintypes as wt, json, sys, os
import numpy as np
import OpenImageIO as oiio
D, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
u32, g32, ogl = ct.WinDLL("user32"), ct.WinDLL("gdi32"), ct.WinDLL("opengl32")
u32.CreateWindowExW.restype = wt.HWND; u32.CreateWindowExW.argtypes = [wt.DWORD, wt.LPCWSTR, wt.LPCWSTR, wt.DWORD] + [ct.c_int] * 4 + [wt.HWND, wt.HMENU, wt.HINSTANCE, wt.LPVOID]
u32.GetDC.restype = wt.HDC; u32.GetDC.argtypes = [wt.HWND]
class PFD(ct.Structure):
    _fields_ = [("nSize", wt.WORD), ("nVersion", wt.WORD), ("dwFlags", wt.DWORD), ("iPixelType", ct.c_ubyte), ("cColorBits", ct.c_ubyte), ("pad", ct.c_ubyte * 13), ("cDepthBits", ct.c_ubyte), ("cStencilBits", ct.c_ubyte), ("cAuxBuffers", ct.c_ubyte), ("iLayerType", ct.c_ubyte), ("bReserved", ct.c_ubyte), ("m", wt.DWORD * 3)]
hw = u32.CreateWindowExW(0, "STATIC", "tj", 0, 0, 0, 16, 16, None, None, None, None); dc = u32.GetDC(hw)
p = PFD(); p.nSize, p.nVersion, p.dwFlags, p.cColorBits, p.cDepthBits = ct.sizeof(PFD), 1, 0x25, 32, 24
g32.ChoosePixelFormat.argtypes = [wt.HDC, ct.POINTER(PFD)]; g32.SetPixelFormat.argtypes = [wt.HDC, ct.c_int, ct.POINTER(PFD)]
g32.SetPixelFormat(dc, g32.ChoosePixelFormat(dc, ct.byref(p)), ct.byref(p))
ogl.wglCreateContext.restype = ct.c_void_p; ogl.wglCreateContext.argtypes = [wt.HDC]; ogl.wglMakeCurrent.argtypes = [wt.HDC, ct.c_void_p]
ogl.wglGetProcAddress.restype = ct.c_void_p; ogl.wglGetProcAddress.argtypes = [ct.c_char_p]
rc = ogl.wglCreateContext(dc); assert ogl.wglMakeCurrent(dc, rc)
F = {}
def fn(name, *types, ret=None):
    if name not in F:
        a = ogl.wglGetProcAddress(name.encode()) or 0
        F[name] = ct.WINFUNCTYPE(ret, *types)(a) if a > 8 else getattr(ogl, name)
        if a <= 8: F[name].restype, F[name].argtypes = ret, list(types)
    return F[name]
I, UI, FL, PTR, SZ, CH = ct.c_int, ct.c_uint, ct.c_float, ct.c_void_p, ct.c_ssize_t, ct.c_char_p
gs = fn("glGetString", UI, ret=CH); print(gs(0x1F01).decode(), gs(0x1F02).decode())
calls, blob = json.load(open(D + "/calls.json", encoding="utf-8")), np.fromfile(D + "/blobs.bin", np.uint8)
obj, progs, kind = {None: 0}, {}, {}
def ptr(x): return None if x is None else blob[x["b"][0]:].ctypes.data_as(PTR) if isinstance(x, dict) else PTR(x)
def o(x): return 0 if x is None else obj[x["o"]]
def loc(x):
    if x is None: return -1
    k = tuple(x["u"])
    if k not in progs: progs[k] = fn("glGetUniformLocation", UI, CH, ret=I)(obj[k[0]], k[1].encode())
    return progs[k]
one = UI(0)
def gen(n): v = UI(0); fn(n, I, PTR)(1, ct.cast(ct.byref(v), PTR)); return v.value
# «экран»: буфер с четырёхкратным сглаживанием, как холст с antialias
SCR, RES = gen("glGenFramebuffers"), gen("glGenFramebuffers")
def rb(fmt, ms):
    r = gen("glGenRenderbuffers"); fn("glBindRenderbuffer", UI, UI)(0x8D41, r); fn("glRenderbufferStorageMultisample", UI, I, UI, I, I)(0x8D41, ms, fmt, W, H); return r
BF = fn("glBindFramebuffer", UI, UI)
for fb, ms in ((SCR, 4), (RES, 0)):
    c = rb(0x8058, ms); BF(0x8D40, fb); fn("glFramebufferRenderbuffer", UI, UI, UI, UI)(0x8D40, 0x8CE0, 0x8D41, c)
    if ms: d = rb(0x81A6, ms); BF(0x8D40, fb); fn("glFramebufferRenderbuffer", UI, UI, UI, UI)(0x8D40, 0x8D00, 0x8D41, d)
err = fn("glGetError", ret=UI); flip = 0
SIG = {"activeTexture": (UI,), "generateMipmap": (UI,), "useProgram": None, "texStorage2D": (UI, I, UI, I, I), "texParameteri": (UI, UI, I), "viewport": (I,) * 4, "clear": (UI,), "clearColor": (FL,) * 4,
       "enable": (UI,), "disable": (UI,), "blendFunc": (UI, UI), "depthMask": (ct.c_ubyte,), "renderbufferStorage": (UI, UI, I, I), "renderbufferStorageMultisample": (UI, I, UI, I, I), "blitFramebuffer": (I,) * 8 + (UI, UI), "drawArrays": (UI, I, I), "enableVertexAttribArray": (UI,), "drawElements": None}
TM = {}
for ci, (name, a, *r) in enumerate(calls):
    if name == "__frame":
        BF(0x8CA8, SCR); BF(0x8CA9, RES); fn("glBlitFramebuffer", *([I] * 8), UI, UI)(0, 0, W, H, 0, 0, W, H, 0x4000, 0x2600)
        BF(0x8D40, RES); px = np.zeros((H, W, 4), np.uint8); fn("glPixelStorei", UI, I)(0xD05, 1); fn("glReadPixels", I, I, I, I, UI, UI, PTR)(0, 0, W, H, 0x1908, 0x1401, px.ctypes.data_as(PTR))
        im = px[::-1].astype(np.float32) / 255
        bg = a[0] + ".bg.png"
        if os.path.exists(bg):
            b = oiio.ImageBuf(bg); b = oiio.ImageBufAlgo.resize(b, roi=oiio.ROI(0, W, 0, H, 0, 1, 0, 3)); q = b.get_pixels(oiio.FLOAT)
            im = np.concatenate([im[..., :3] + q[..., :3] * (1 - im[..., 3:]), np.ones((H, W, 1), np.float32)], -1)
        else: im[..., :3] += (1 - im[..., 3:]) * .25; im[..., 3] = 1
        out = oiio.ImageBuf(np.ascontiguousarray(im[..., :3])); out.set_write_format("uint8"); out.write(a[0] + ".png"); print("frame", a[0]); continue
    if name.startswith("create"):
        k = name[6:]
        if k == "Shader": obj[r[0]] = fn("glCreateShader", UI, ret=UI)(a[0])
        elif k == "Program": obj[r[0]] = fn("glCreateProgram", ret=UI)()
        else: obj[r[0]] = gen({"Texture": "glGenTextures", "Buffer": "glGenBuffers", "VertexArray": "glGenVertexArrays", "Framebuffer": "glGenFramebuffers", "Renderbuffer": "glGenRenderbuffers"}[k])
        kind[r[0]] = k
    elif name == "shaderSource":
        s = ct.c_char_p(a[1].encode()); fn("glShaderSource", UI, I, PTR, PTR)(o(a[0]), 1, ct.cast(ct.byref(s), PTR), None)
    elif name == "compileShader":
        fn("glCompileShader", UI)(o(a[0])); v = I(0); fn("glGetShaderiv", UI, UI, PTR)(o(a[0]), 0x8B81, ct.cast(ct.byref(v), PTR))
        if not v.value: b = ct.create_string_buffer(6000); fn("glGetShaderInfoLog", UI, I, PTR, PTR)(o(a[0]), 6000, None, ct.cast(b, PTR)); sys.exit("SHADER " + b.value.decode())
    elif name == "attachShader": fn("glAttachShader", UI, UI)(o(a[0]), o(a[1]))
    elif name == "linkProgram":
        fn("glLinkProgram", UI)(o(a[0])); v = I(0); fn("glGetProgramiv", UI, UI, PTR)(o(a[0]), 0x8B82, ct.cast(ct.byref(v), PTR))
        if not v.value: b = ct.create_string_buffer(6000); fn("glGetProgramInfoLog", UI, I, PTR, PTR)(o(a[0]), 6000, None, ct.cast(b, PTR)); sys.exit("LINK " + b.value.decode())
    elif name in ("deleteShader", "deleteTexture"): pass
    elif name == "bindTexture": fn("glBindTexture", UI, UI)(a[0], o(a[1]))
    elif name == "bindBuffer": fn("glBindBuffer", UI, UI)(a[0], o(a[1]))
    elif name == "bindVertexArray": fn("glBindVertexArray", UI)(o(a[0]))
    elif name == "bindRenderbuffer": fn("glBindRenderbuffer", UI, UI)(a[0], o(a[1]))
    elif name == "bindFramebuffer": BF(a[0], o(a[1]) or SCR)
    elif name == "framebufferTexture2D": fn("glFramebufferTexture2D", UI, UI, UI, UI, I)(a[0], a[1], a[2], o(a[3]), a[4])
    elif name == "framebufferRenderbuffer": fn("glFramebufferRenderbuffer", UI, UI, UI, UI)(a[0], a[1], a[2], o(a[3]))
    elif name == "bufferData":
        n = a[1]["b"][1] if isinstance(a[1], dict) else a[1]; fn("glBufferData", UI, SZ, PTR, UI)(a[0], n, ptr(a[1]) if isinstance(a[1], dict) else None, a[2])
    elif name == "bufferSubData": fn("glBufferSubData", UI, SZ, SZ, PTR)(a[0], a[1], a[2]["b"][1], ptr(a[2]))
    elif name == "pixelStorei":
        if a[0] == 0x9240: flip = a[1]
        else: fn("glPixelStorei", UI, I)(a[0], a[1])
    elif name == "texImage2D":
        T2 = fn("glTexImage2D", UI, I, I, I, I, I, UI, UI, PTR)
        if len(a) == 6:
            w, h = a[5]["img"]; q = blob[a[5]["b"][0]:a[5]["b"][0] + w * h * 4].reshape(h, w, 4)
            q = np.ascontiguousarray(q[::-1] if flip else q); T2(a[0], a[1], a[2], w, h, 0, a[3], a[4], q.ctypes.data_as(PTR))
        else: T2(*a[:8], ptr(a[8]))
    elif name == "texImage3D": fn("glTexImage3D", UI, I, I, I, I, I, I, UI, UI, PTR)(*a[:9], ptr(a[9]))
    elif name == "texSubImage2D": fn("glTexSubImage2D", UI, I, I, I, I, I, UI, UI, PTR)(*a[:8], ptr(a[8]))
    elif name == "vertexAttribPointer": fn("glVertexAttribPointer", UI, I, UI, ct.c_ubyte, I, PTR)(a[0], a[1], a[2], a[3], a[4], PTR(a[5]))
    elif name == "drawElements": fn("glDrawElements", UI, I, UI, PTR)(a[0], a[1], a[2], PTR(a[3]))
    elif name == "useProgram": fn("glUseProgram", UI)(o(a[0]))
    elif name.startswith("uniform"):
        g = "gl" + name[0].upper() + name[1:]
        if name.startswith("uniformMatrix"): fn(g, I, I, ct.c_ubyte, PTR)(loc(a[0]), a[2]["b"][1] // 64, a[1], ptr(a[2]))
        elif name.endswith("v"): fn(g, I, I, PTR)(loc(a[0]), a[1]["b"][1] // 4 // int(name[7]), ptr(a[1]))
        else: fn(g, I, *([I if name.endswith("i") else FL] * (len(a) - 1)))(loc(a[0]), *a[1:])
    else: fn("gl" + name[0].upper() + name[1:], *SIG[name])(*a)
    e = err()
    if e: print("GLERR", hex(e), ci, name, str(a)[:160]); 
