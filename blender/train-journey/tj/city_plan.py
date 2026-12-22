"""План города: сетка кварталов, отметки земли и осевая линия дороги."""
from city_tree import *

RZ, SZ = -4.95, -4.80                                        # проезжая часть и тротуар
COLS = ((1576, 1632), (1646, 1700), (1714, 1764))
FRONT, DEPTH, PITCH = 78.0, 46.0, 62.0                       # линия ближних фасадов, глубина квартала, шаг улиц
X0, QUAY = 1556.0, 1791.0                                    # край полей и кромка западной набережной
BRX = 2262.0                                                 # ось моста
SHORE = 528.0                                                # стенка дальнего берега
_GX, _GY = np.arange(1540, 1801, 4.0), np.arange(20, 620, 4.0)
_GZ = None


def gz(x, y):
    """Отметка улицы: ровная площадка у воды, дальше город поднимается на холм вместе с рельефом."""
    global _GZ
    if _GZ is None:
        X, Y = np.meshgrid(_GX, _GY); Z = tr.height(X, Y) + .35
        Z = np.where(X > 1766, np.minimum(Z, RZ), Z)
        for _ in range(3):
            Z = np.maximum.reduce([Z, np.roll(Z, 1, 0), np.roll(Z, -1, 0), np.roll(Z, 1, 1), np.roll(Z, -1, 1)])
        Z = np.maximum(Z, RZ)
        for _ in range(10):
            P = np.pad(Z, 1, "edge"); Z = np.maximum((P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:] + 4 * Z) / 8, RZ)
        Z = RZ + (Z - RZ) * tr.ss(130, 210, Y) * (1 - tr.ss(1735, 1766, X))
        _GZ = Z
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    px, py = np.clip((x - _GX[0]) / 4, 0, len(_GX) - 1.001), np.clip((y - _GY[0]) / 4, 0, len(_GY) - 1.001)
    i, j = px.astype(int), py.astype(int); fx, fy = px - i, py - j
    return (_GZ[j, i] * (1 - fx) + _GZ[j, i + 1] * fx) * (1 - fy) + (_GZ[j + 1, i] * (1 - fx) + _GZ[j + 1, i + 1] * fx) * fy


def deck_z(y):
    """Высота полотна моста: пандус от набережной, выпуклая середина, спуск на дальний берег."""
    return np.interp(y, [47, 56, 140, 230, 320, 430, 560, 700], [RZ, RZ + .1, 1.6, 3.0, 3.5, 2.2, -3.9, -3.9])


# осевая линия: холм → поворот на набережную → поворот на мост; дуги скруглены
def _axis():
    P = [(1566.0, y) for y in np.arange(330, 56, -6.0)]
    a = np.linspace(0, math.pi / 2, 9); P += [(1566 + 13 * (1 - math.cos(t)), 54.5 - 13 * math.sin(t)) for t in a]
    P += [(x, 41.5) for x in np.arange(1585, BRX - 13, 8.0)]
    P += [(BRX - 13 + 13 * math.sin(t), 41.5 + 13 * (1 - math.cos(t))) for t in a]
    P += [(BRX, y) for y in np.arange(58, 640, 8.0)]
    P = np.array(P); return P, np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])


AXIS, ALEN = _axis()


def on_road(s, off):
    """Точка на дороге: s — путь вдоль оси, off — вправо от оси по ходу. Возвращает x, y, z, направление."""
    s = np.asarray(s, float)
    x, y = np.interp(s, ALEN, AXIS[:, 0]), np.interp(s, ALEN, AXIS[:, 1])
    a, b = np.clip(s - 1.5, 0, ALEN[-1]), np.clip(s + 1.5, 0, ALEN[-1])
    dx, dy = np.interp(b, ALEN, AXIS[:, 0]) - np.interp(a, ALEN, AXIS[:, 0]), np.interp(b, ALEN, AXIS[:, 1]) - np.interp(a, ALEN, AXIS[:, 1])
    n = np.hypot(dx, dy); dx, dy = dx / n, dy / n
    x, y = x + dy * off, y - dx * off
    z = np.where(x < 1790, gz(x, y), np.where(np.abs(x - BRX) < 7, deck_z(y), RZ))
    return x, y, z, np.arctan2(dy, dx)
