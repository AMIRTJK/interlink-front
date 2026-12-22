"""Фоновые петли: rail — вагон изнутри, tunnel — гул стен, space — почти тишина, lagoon — водопады и ночь за стеклом.

ambient.py имя папка — пишет петлю с запасом по краям (EDGE секунд): сжатие в MP3 добавляет тишину в начало,
а проигрыватель крутит только середину, поэтому щелчка на стыке нет.
"""
import sys, wave
import numpy as np
from dsp import *

EDGE = .5
LEN = {"rail": 24, "tunnel": 10, "space": 24, "lagoon": 20}
LOUD = {"rail": -21, "tunnel": -18, "space": -33, "lagoon": -33}   # средняя громкость петли, дБ


def rail(n):
    rng = np.random.default_rng(11)
    # Качение: низ проходит через кузов, верх съедают обивка и двойные стёкла.
    roll = noise(rng, n, shape([(18, -30), (34, -8), (55, 0), (95, -3), (150, -7), (230, -10), (420, -16), (900, -24), (2200, -37), (6000, -56), (16000, -85)]), 180) * wander(rng, n, .8, 2.2)
    hiss = noise(rng, n, shape([(100, -60), (500, -14), (1100, -4), (2300, 0), (4200, -6), (9000, -24), (16000, -50)]), 60) * wander(rng, n, 1.7, 2.5)
    hits = np.zeros((2, n)); m = int(.6 * SR)
    BODY = [(43, 0, .30), (61, -2, .26), (88, -5, .20), (131, -8, .15), (196, -10, .11), (287, -12, .09), (460, -16, .07), (690, -21, .05)]
    TICK = shape([(120, -30), (320, -4), (700, 0), (1500, -8), (3500, -24), (9000, -50)])
    beat = 1.5                                                # одна длина рельса: две тележки, у каждой две оси
    for k in range(int(n / SR / beat)):
        a = rng.uniform(.82, 1.12); side = rng.choice([-.15, .15])
        for d, g, pan in ((0, 1.0, -.25), (.118, .84, -.2), (.56, .62, .3), (.678, .52, .35)):
            y = modes(rng, m, BODY, .0022, .03) + 1.5 * burst(rng, m, TICK, .0009, .075)
            place(hits, y, k * beat + d + rng.normal(0, .004), g * a * rng.uniform(.92, 1.08), pan + side)
    hits = .8 * hits + .55 * ring(hits, room(rng, .22, n, 900))
    small = np.zeros((2, n))
    for t in (4.13, 10.72, 17.9):                             # поскрипывает деревянная обшивка
        y = sum(modes(rng, int(.05 * SR), [(f, -6 * i, .03) for i, f in enumerate((410, 760, 1240, 2100))], .001, .05).repeat(1) for _ in range(1))
        for q in range(rng.integers(6, 11)): place(small, y, t + .021 * q * rng.uniform(.9, 1.15), .5 * np.sin(np.pi * (q + 1) / 12), rng.choice([-.7, .7]))
    small += .7 * ring(small, room(rng, .16, n))
    return roll / 1 * db(-25) + hiss * db(-47) + hits * db(-12) + small * db(-33)


def tunnel(n):
    rng = np.random.default_rng(5)
    # Звук колёс возвращается от стен: появляется середина, которой на открытом пути нет.
    roar = noise(rng, n, shape([(20, -26), (45, -3), (80, 0), (160, -2), (320, -5), (640, -9), (1200, -15), (2500, -25), (6000, -42), (16000, -75)]), 220)
    f = freqs(n); walls = sum(np.exp(-((f - c) / w) ** 2) * a for c, w, a in ((96, 9, 1.1), (171, 12, .9), (255, 16, .7), (344, 20, .5), (520, 30, .35)))
    t = np.arange(n) / SR
    return ring(filt(roar, lambda x: 1 + walls), room(rng, .9, n, 1400)) * (1 + .16 * np.sin(2 * np.pi * 2.4 * t)) * db(-20) * wander(rng, n, .5, 1.5)


def space(n):
    rng = np.random.default_rng(3); T = n / SR; t = np.arange(n) / SR; out = np.zeros((2, n))
    for f, d in ((55, 0), (82.5, -4), (110, -5), (164.8, -11), (220, -14), (329.6, -20), (440, -25), (659.3, -32)):
        for c in range(2):
            f0 = round((f * (1 + (c - .5) * .0016)) * T) / T; k = rng.integers(1, 4)
            out[c] += db(d) * np.sin(2 * np.pi * f0 * t + rng.uniform(0, 6.28)) * (.62 + .38 * np.sin(2 * np.pi * k * t / T + rng.uniform(0, 6.28)))
    air = noise(rng, n, shape([(60, -40), (400, -12), (1500, -6), (3000, 0), (5200, -10), (12000, -40)]), 40) * wander(rng, n, 4, 5)
    return out / np.sqrt((out ** 2).mean()) * db(-33) + air * db(-56)


def lagoon(n):
    rng = np.random.default_rng(8); T = n / SR
    # Вода далеко и за двойным стеклом: ровный шелест без плеска.
    water = noise(rng, n, shape([(60, -26), (150, -9), (400, -1), (900, 0), (1800, -5), (3600, -14), (8000, -34), (16000, -60)]), 120) * wander(rng, n, .9, 2.5)
    night = np.zeros((2, n))
    for voice in range(5):                                    # сверчки на разных берегах
        f, rate, pan, g = rng.uniform(3900, 4700), rng.uniform(1.1, 1.7), rng.uniform(-.9, .9), rng.uniform(.35, 1)
        for k in range(int(T / rate)):
            if rng.random() < .25: continue
            for q in range(3):
                m = int(.022 * SR); y = np.sin(2 * np.pi * f * np.arange(m) / SR) * np.hanning(m); place(night, y, k * rate + q * .036 + rng.normal(0, .02), g, pan)
    night += .8 * ring(night, room(rng, .7, n, 5000))
    return water * db(-34) + night * db(-51)


def save(path, y):
    y = np.clip(y, -.98, .98); p = (y.T * 32767 + np.random.default_rng(0).triangular(-1, 0, 1, y.T.shape)).round().astype("<i2")
    with wave.open(path, "wb") as w: w.setnchannels(p.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes(p.tobytes())


if __name__ == "__main__":
    name, out = sys.argv[1:3]; n = LEN[name] * SR; y = globals()[name](n); y *= db(LOUD[name] - rms_db(y)); y = .75 * np.tanh(y / .75); e = int(EDGE * SR)
    print(name, "громкость", round(rms_db(y), 1), "пик", round(20 * np.log10(np.abs(y).max()), 1), "шаг на стыке", round(float(np.abs(y[:, 0] - y[:, -1]).max()), 4), "обычный шаг", round(float(np.percentile(np.abs(np.diff(y)), 99)), 4))
    save(f"{out}/{name}.wav", np.concatenate([y[:, -e:], y, y[:, :e]], 1))
