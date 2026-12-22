"""Звуки предметов: каждый — по материалу, по VARIANTS вариантов, чтобы повторный удар не звучал одинаково.

Все лежат в одном файле без потерь на сетке SLOT секунд: старт звука известен с точностью до отсчёта.
"""
import sys
import numpy as np
from dsp import *
from ambient import save

SLOT, VARIANTS = .7, 3
N = int(SLOT * SR)
WOODY = shape([(60, -20), (180, 0), (600, -6), (2000, -22), (6000, -45)])
SOFT = shape([(40, -12), (110, 0), (260, -8), (700, -22), (2500, -45), (9000, -70)])
PAPER = shape([(300, -40), (900, -16), (2200, -3), (4500, 0), (8000, -8), (14000, -26)])
TICKY = shape([(500, -40), (1800, -8), (4200, 0), (9000, -6), (15000, -22)])


def late(y, t, g):
    out = np.zeros(N); i = int(t * SR); out[i:] = y[:N - i] * g; return out


def glass(r):
    # Стакан с чаем в металлическом подстаканнике: чай глушит звон, стекло успевает дважды задеть оправу.
    g = lambda: modes(r, N, [(1710, 0, .20), (2930, -3, .16), (4260, -7, .11), (5890, -11, .08), (7700, -16, .05)], .00025, .012)
    m = modes(r, N, [(930, -5, .30), (2240, -8, .26), (3510, -11, .20), (6240, -17, .12)], .0004, .01)
    return .7 * g() + .6 * m + late(g(), r.uniform(.028, .045), .33) + late(g(), r.uniform(.065, .09), .14) + .25 * modes(r, N, [(210, 0, .06), (380, -5, .04)], .001)


def metal(r): return modes(r, N, [(1420, -4, .34), (3890, 0, .30), (5230, -9, .2), (7600, -6, .2), (11200, -13, .1)], .0002, .012) + late(modes(r, N, [(3890, 0, .2), (7600, -5, .12)], .0002, .012), r.uniform(.04, .07), .3)
def china(r): return modes(r, N, [(1930, 0, .16), (3340, -3, .13), (5120, -8, .09), (7280, -13, .06), (640, -10, .05)], .00025, .012) + late(modes(r, N, [(1930, -1, .1), (3340, -5, .08)], .0003, .012), r.uniform(.03, .05), .28)
def book(r): return modes(r, N, [(92, 0, .11), (158, -3, .08), (247, -8, .06), (410, -14, .04)], .0015, .05) + .5 * burst(r, N, WOODY, .0006, .05) + .10 * burst(r, N, PAPER, .004, .10)
def fruit(r): return modes(r, N, [(172, 0, .06), (305, -4, .045), (520, -12, .03)], .0012, .06) + .28 * burst(r, N, WOODY, .0006, .03)
def frame(r):
    c = lambda: modes(r, N, [(1180, -6, .03), (2310, 0, .035), (3720, -4, .03), (5250, -9, .025)], .0002, .03) + .25 * burst(r, N, TICKY, .0002, .012)
    return c() + late(c(), r.uniform(.022, .034), .55) + late(c(), r.uniform(.055, .08), .22)
def pen(r):
    c = lambda: modes(r, N, [(640, -9, .03), (2620, 0, .03), (4130, -4, .025), (6900, -10, .02)], .0002, .03) + .2 * burst(r, N, TICKY, .0002, .010)
    return c() + late(c(), r.uniform(.03, .05), .5) + late(c(), r.uniform(.075, .1), .25)
def sugar(r): return modes(r, N, [(2150, -7, .018), (3240, 0, .02), (5420, -4, .015), (8300, -9, .012)], .00015, .04) + .5 * burst(r, N, TICKY, .0003, .022)
def paper(r):
    y = np.zeros(N)
    for k in range(9): y += late(burst(r, N, PAPER, .002, r.uniform(.02, .05)), r.uniform(0, .13), r.uniform(.2, 1))
    return y
def cloth(r): return burst(r, N, SOFT, .006, .17) + .05 * burst(r, N, PAPER, .015, .16)
def drop(r):
    t = np.arange(N) / SR; f = r.uniform(520, 640) * (1 + 1.5 * (1 - np.exp(-t / .018))); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .016) * (1 - np.exp(-t / .002))
def wood(r): return modes(r, N, [(118, -2, .10), (203, 0, .08), (337, -4, .06), (548, -9, .04), (905, -15, .03)], .0007, .04) + .22 * burst(r, N, WOODY, .0004, .03)


KINDS = [glass, metal, china, book, fruit, frame, pen, sugar, paper, cloth, drop, wood]

if __name__ == "__main__":
    out = []; ir = room(np.random.default_rng(1), .16, N)[0]
    for i, k in enumerate(KINDS):
        for v in range(VARIANTS):
            y = k(np.random.default_rng(100 * i + v)); y = filt(y, lambda f: 1 / (1 + (45 / np.maximum(f, 1)) ** 4)); y /= np.abs(y).max(); y = y + .35 * ring(y, ir); y *= np.minimum(1, (N - np.arange(N)) / (.06 * SR)); y /= np.abs(y).max() / .7
            e = np.cumsum(y ** 2) / (y ** 2).sum(); F = np.abs(np.fft.rfft(y)) ** 2
            if v == 0: print(f"{k.__name__:6s} длится {np.searchsorted(e, .99) / SR * 1000:4.0f} мс, центр тяжести {(F * freqs(N)).sum() / F.sum():5.0f} Гц, громкость {rms_db(y[:SR // 10]):5.1f}")
            out.append(y)
    save(f"{sys.argv[1]}/props.wav", np.concatenate(out)[None]); print("секунд", len(out) * SLOT, "порядок", ",".join(k.__name__ for k in KINDS))
