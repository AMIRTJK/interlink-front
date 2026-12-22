"""Ветряки: пропорции настоящих трёхмегаваттных машин, башня 95 м и ротор 117 м."""
from world import *

TURBINES = ((1010, 1180, .30), (1195, 1420, -.15), (1335, 1130, .22), (1290, 1700, .1), (880, 1560, .35))


def blade_mesh(R):
    """Лопасть: профиль крыла, крутка у корня, сужение и изгиб к концу. Размах вдоль X, вращение вокруг Y."""
    st, m = 26, 14
    v, f = [], []
    a = np.linspace(0, 2 * np.pi, m, endpoint=False)
    for i in range(st):
        q = i / (st - 1)
        r = 1.6 + (R - 1.6) * q
        ch = np.interp(q, [0, .04, .18, .5, .9, .985, 1], [2.3, 2.3, 4.1, 2.6, 1.15, .7, .08])
        th = np.interp(q, [0, .06, .2, .5, 1], [1.0, .95, .34, .20, .14])
        tw = np.interp(q, [0, .2, .5, 1], [.36, .24, .08, -.02])
        x, y = np.cos(a) * .5 + .18 * (q > .05), np.sin(a) * .5 * th * (1 - .45 * np.cos(a) * min(q * 8, 1))
        x, y = x * ch, y * ch
        for j in range(m):
            v.append((r, x[j] * math.sin(tw) + y[j] * math.cos(tw) - 2.6 * q ** 2.4, -(x[j] * math.cos(tw) - y[j] * math.sin(tw))))
    for i in range(st - 1):
        for j in range(m):
            f.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
    return v, f


def turbines(C, white, grey):
    anim = []
    H, R = 95.0, 58.5
    for i, (x, y, yaw) in enumerate(TURBINES):
        z = float(tr.height(x, y))
        ring = [(2.15 - 1.0 * q ** 1.15, H * q) for q in np.linspace(0, 1, 9)]
        prof = []
        for a, b in zip(ring, ring[1:]):                                               # между секциями башни видны фланцы
            prof += [a, (b[0] + .02, b[1] - .12), (b[0] + .06, b[1] - .10)]
        lathe(f"tower{i}", prof + [ring[-1]], white, C, (x, y, z), seg=28)
        lathe(f"tbase{i}", [(0, -2), (3.6, -2), (3.6, .5), (2.4, .9), (0, .9)], grey, C, (x, y, z), seg=28)
        root = add(bpy.data.objects.new(f"yaw{i}", None), C)
        root.location, root.rotation_euler = (x, y, z + H + 1.9), (0, 0, yaw)
        nac = rounded_box(f"nac{i}", (3.9, 11.5, 3.9), 1.1, (0, 2.2, 0), white, C, n=(6, 10, 6), sub=1, deform=lambda a, b, c: (a * (1 - .16 * max(b, 0) / 5.7), b, c))
        cool = box(f"cool{i}", (3.0, 1.0, 1.3), (0, 6.2, 2.3), white, C, .1)
        hub = add(bpy.data.objects.new(f"hub{i}", None), C)
        nose = lathe(f"nose{i}", [(0, 2.3), (.9, 2.0), (1.55, 1.1), (1.8, 0), (1.75, -1.6), (0, -1.6)], white, C, (0, 0, 0), seg=24)
        nac.parent = cool.parent = hub.parent = root
        hub.location = (0, -5.4, 0)
        nose.parent, nose.rotation_euler = hub, (math.pi / 2, 0, 0)
        v, f = blade_mesh(R)
        for b in range(3):
            o = mesh_obj(f"blade{i}{b}", v, f, white, C)
            o.parent, o.rotation_euler = hub, (0, b * 2 * math.pi / 3, 0)
        anim.append((hub, i * 1.3, 1.22 + .07 * (i % 3)))
    return anim
