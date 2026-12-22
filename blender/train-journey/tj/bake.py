"""Подготовка куска целиком: движение и дымка задаются один раз, и от кадра к кадру в сцене почти ничего не меняется.

Раньше дымка, встроенная в каждый материал, переписывалась каждый кадр, а ключи камеры ставились заново: Blender
пересобирал все материалы и связи сцены, и видеокарта ждала процессор дольше, чем считала лучи.
"""
import bpy
import numpy as np

# Прежние три ключа на кадр давали плавные концы кривой: за половину затвора камера проходила в 1.452 раза больше.
# Движение теперь прямолинейное, поэтому та же длина смаза задаётся самим затвором.
SHUTTER = .62 * 1.452


def lut(N, L, name, x, col, a):
    """Цвет и число как функция положения камеры: рампа из 32 точек, линейная между ними."""
    r = N.new("ShaderNodeValToRGB"); r.name = name
    cr = r.color_ramp; cr.interpolation = "LINEAR"
    n = len(col)
    for i in range(1, n - 1):
        cr.elements.new(i / (n - 1))
    # точки хранятся по порядку положений: крайние уже стоят на 0 и 1, поэтому цвета раздаём после вставки всех
    for i, e in enumerate(cr.elements):
        assert abs(e.position - i / (n - 1)) < 1e-4, "порядок точек рампы нарушен"
        e.color = (*col[i], a[i])
    L.new(x, r.inputs[0])
    return r


def track_haze(haze, x0, x1, fn, n=32):
    """Дымка зависит от места камеры, а не от кадра: материалы не меняются. fn(x) -> (дальность, справа, слева)."""
    N, L = haze.g.nodes, haze.g.links
    v = [fn(x) for x in np.linspace(x0, x1, n)]
    vt = N.new("ShaderNodeVectorTransform"); vt.vector_type, vt.convert_from, vt.convert_to = "POINT", "CAMERA", "WORLD"
    vt.inputs[0].default_value = (0, 0, 0)
    sp, mr = N.new("ShaderNodeSeparateXYZ"), N.new("ShaderNodeMapRange")
    L.new(vt.outputs[0], sp.inputs[0]); L.new(sp.outputs[0], mr.inputs[0])
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = x0, x1
    a = lut(N, L, "HAZE_R", mr.outputs[0], [q[1] for q in v], [q[0] / 1e4 for q in v])
    b = lut(N, L, "HAZE_L", mr.outputs[0], [q[2] for q in v], [1.0] * n)
    k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.inputs[1].default_value = 1e4
    L.new(a.outputs[1], k.inputs[0])
    for old, new in ((haze.dist, k.outputs[0]), (haze.col, a.outputs[0]), (haze.col2, b.outputs[0])):
        for l in list(old.outputs[0].links):
            L.new(new, l.to_socket)


def linear():
    for a in bpy.data.actions:
        for c in curves(a):
            for k in c.keyframe_points:
                k.interpolation = "LINEAR"


def curves(a):
    for la in a.layers:
        for st in la.strips:
            for b in st.channelbags:
                yield from b.fcurves


def put(sock, v):
    """Запись даже того же числа помечает материал изменённым, поэтому пишем только новое."""
    old = sock.default_value
    same = abs(old - v) < 1e-6 if isinstance(v, float) else all(abs(p - q) < 1e-6 for p, q in zip(old, v))
    if not same:
        sock.default_value = v
