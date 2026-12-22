"""Кирпичики звука. Всё считается в частотной области на отрезке длиной в цикл, поэтому петли замкнуты сами собой."""
import numpy as np
SR = 48000


def freqs(n):
    return np.fft.rfftfreq(n, 1 / SR)


def shape(points):
    """АЧХ по точкам (Гц, дБ), между ними прямая в логарифме частоты."""
    f, d = np.array(points, float).T
    return lambda x: 10 ** (np.interp(np.log2(np.maximum(x, 1)), np.log2(f), d) / 20)


def noise(rng, n, resp, together=150):
    """Стереошум с заданной АЧХ. Ниже together Гц каналы одинаковые: у низа в купе нет направления."""
    f = freqs(n); g = lambda: rng.normal(size=len(f)) + 1j * rng.normal(size=len(f))
    mid, k = g(), 1 / (1 + (f / together) ** 2)
    out = [np.fft.irfft((mid * np.sqrt(k) + g() * np.sqrt(1 - k)) * resp(f), n) for _ in range(2)]
    out = np.array(out); return out / np.sqrt((out ** 2).mean())


def wander(rng, n, period, depth_db):
    """Медленное замкнутое дыхание громкости."""
    f = freqs(n); m = np.fft.irfft((rng.normal(size=len(f)) + 1j * rng.normal(size=len(f))) * np.exp(-(f * period) ** 2) * (f > 0), n)
    return 10 ** (depth_db * m / (np.abs(m).max() + 1e-9) / 20)


def modes(rng, n, parts, hit=.0004, jitter=.0):
    """Удар по предмету: сумма затухающих собственных частот (Гц, дБ, время спада на 60 дБ) и короткая мягкая атака."""
    t = np.arange(n) / SR; y = np.zeros(n)
    for f, d, r in parts:
        f *= 1 + rng.uniform(-jitter, jitter); y += 10 ** (d / 20) * rng.uniform(.75, 1.2) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-6.9 * t / r)
    return y * (1 - np.exp(-t / hit))


def burst(rng, n, resp, rise, decay):
    """Шумовая часть удара: шорох, хруст, хлопок ткани."""
    t = np.arange(n) / SR; f = freqs(n)
    y = np.fft.irfft((rng.normal(size=len(f)) + 1j * rng.normal(size=len(f))) * resp(f), n)
    return y / (np.abs(y).max() + 1e-9) * (1 - np.exp(-t / rise)) * np.exp(-6.9 * t / decay)


def room(rng, t60, n, dark=2500):
    """Отклик маленького купе с обивкой: частые ранние отражения и короткий тёмный хвост."""
    t = np.arange(n) / SR; ir = np.zeros((2, n))
    for c in range(2):
        tail = rng.normal(size=n) * np.exp(-6.9 * t / t60) * (t > .004)
        F = np.fft.rfft(tail) / (1 + (freqs(n) / dark) ** 2) ** .5; ir[c] = np.fft.irfft(F, n)
        for d in rng.uniform(.003, .018, 7): ir[c, int(d * SR)] += rng.choice([-1, 1]) * .8 * np.exp(-d / .012) * 6
    ir /= np.sqrt((ir ** 2).sum(1, keepdims=True)); return ir


def ring(x, ir):
    """Свёртка по кругу: хвост конца петли попадает в её начало."""
    n = x.shape[-1]; return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)


def filt(x, resp):
    n = x.shape[-1]; return np.fft.irfft(np.fft.rfft(x, n) * resp(freqs(n)), n)


def place(out, y, t, gain=1.0, pan=0.0):
    """Кладёт короткий звук в стереопетлю с переходом через стык."""
    n = out.shape[1]; i = (int(t * SR) + np.arange(len(y))) % n
    out[0, i] += y * gain * np.cos((pan + 1) * np.pi / 4) * 1.414; out[1, i] += y * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


db = lambda x: 10 ** (x / 20)
rms_db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
