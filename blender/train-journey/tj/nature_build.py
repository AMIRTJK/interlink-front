"""Сборка природной части: рельеф, хребты, лес, река, луг."""
from world import *


def build(cx0, cx1, seed=1, only=None):
    C = collection("earth")
    on = lambda k: only is None or k in only
    if on("ground"):
        import nature_ground as ng
        g = ng.ground_material()
        near = np.concatenate([np.arange(2.6, 30, .8), np.arange(30, 170, 1.7)])
        ng.terrain_mesh("near", cx0 - 95, cx1 + 95, near, 1.6, g, C)
        far = 168.3 * (2900 / 168.3) ** np.linspace(0, 1, 420)
        ng.terrain_mesh("mid", cx0 - 330, cx1 + 330, far[far < 760], 3.2, g, C)
        f2 = far[far < 760][-1]
        w = 1090 if cx0 > 1400 else 900                      # за городом горизонт открыт до края окна, и обрез холмов был бы виден на стыке кусков
        ng.terrain_mesh("far", cx0 - w, cx1 + w, np.concatenate([np.arange(f2, 1750, 3.4), np.arange(1750, 2980, 6)]), 3.2, g, C)
    if on("alps"):
        import nature_alps
        nature_alps.build(C, np.random.default_rng(111))
        if CULL[0] < 2300:
            nature_alps.cliffs(C, np.random.default_rng(112))
    if on("forest"):
        import nature_forest
        nature_forest.build(C, np.random.default_rng(101))
    if on("river"):
        import nature_river
        nature_river.build(C, cx0, cx1, np.random.default_rng(102))
    return C
