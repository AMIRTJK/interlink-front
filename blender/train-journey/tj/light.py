"""Описание света, приходящего в купе: сетка направлений, положения солнца, перевод панорамы в коэффициенты."""
import math
import numpy as np

AZ = np.array([-88., -66, -48, -32, -16, 0, 16, 32, 48, 66, 88])     # от нормали окна, + вправо
EL = np.array([-60., -35, -18, -6, 5, 16, 28, 45, 70])
NC = len(AZ) * len(EL)
EW, EH = 256, 128                                                      # карта окружения для Cycles


def tent(c, x, i):
    """Кусочно-линейная функция узла i; крайние узлы продолжаются константой."""
    lo = np.interp(x, c, np.eye(len(c))[i])
    return lo


def weights(az, el):
    """Веса всех узлов сетки для массивов направлений (градусы): форма (..., NC)."""
    a = np.stack([tent(AZ, az, i) for i in range(len(AZ))], -1)
    e = np.stack([tent(EL, el, j) for j in range(len(EL))], -1)
    w = (e[..., :, None] * a[..., None, :]).reshape(*np.shape(az), NC)
    return w * (np.abs(az) <= 100)[..., None]


def env_dirs():
    """Направления пикселей равнопромежуточной карты Blender: центр карты смотрит на -X... переводим в наши углы."""
    u, v = (np.arange(EW) + .5) / EW, (np.arange(EH) + .5) / EH
    U, V = np.meshgrid(u, v)
    # Cycles: u = -atan2(y, x) / 2pi + .5, v = atan2(z, hypot) / pi + .5
    ph = -(U - .5) * 2 * np.pi
    x, y = np.cos(ph), np.sin(ph)
    return np.degrees(np.arctan2(x, y)), np.degrees((V - .5) * np.pi)


_W = None


def env_image(E):
    """E (NC, 3) -> пиксели RGBA карты окружения (снизу вверх, как хранит Blender)."""
    global _W
    if _W is None:
        _W = weights(*env_dirs()).astype(np.float32)
    px = np.ones((EH, EW, 4), np.float32)
    px[..., :3] = _W @ np.asarray(E, np.float32)
    return px


def pano_to_cells(img, az, el):
    """Панорама (H, W, 3) с углами пикселей -> средняя яркость по каждому узлу."""
    w = weights(az, el) * np.cos(np.radians(el))[..., None]
    n = w.reshape(-1, NC)
    return (n.T @ img.reshape(-1, 3)) / np.maximum(n.sum(0)[:, None], 1e-6)


# солнце движется по дуге (азимут, высота); узлы достаточно часты, чтобы соседние тени сливались в полутень
SUNS = [(-62, 27.0), (-62, 26.0), (-62, 25.0), (-61, 23.4), (-60, 21.8), (-59, 20.2), (-58, 18.6), (-57, 17.0), (-56, 15.4), (-55, 13.8), (-54, 12.2), (-53, 10.6), (-52, 9.0), (-51, 7.4), (-50, 5.8), (-49, 4.2), (-48, 2.6)]


def sun_weights(el):
    e = np.array([s[1] for s in SUNS])[::-1]
    return np.array([np.interp(el, e, r[::-1]) for r in np.eye(len(SUNS))])
