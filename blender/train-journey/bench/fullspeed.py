"""Windows считает программы, запущенные из фоновой оболочки, фоновыми и держит их на части ядер (EcoQoS).
import fullspeed — снимает это со своего процесса; fullspeed.py PID… — с перечисленных."""
import ctypes as C, sys
class S(C.Structure): _fields_ = [("v", C.c_uint32), ("c", C.c_uint32), ("m", C.c_uint32)]
k = C.WinDLL("kernel32", use_last_error=True); k.OpenProcess.restype = k.GetCurrentProcess.restype = C.c_void_p
k.SetProcessInformation.argtypes = [C.c_void_p, C.c_int, C.c_void_p, C.c_uint32]
def full(h): s = S(1, 1, 0); return bool(k.SetProcessInformation(h, 4, C.byref(s), 12))
if __name__ == "__main__":
    for p in sys.argv[1:]: print(p, full(k.OpenProcess(0x0200, False, int(p))))
else: full(k.GetCurrentProcess())
