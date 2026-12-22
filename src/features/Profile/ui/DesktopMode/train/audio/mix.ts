export type TLevelPoint = [time: number, level: number];
export type TLevelPath = [TLevelPoint, ...TLevelPoint[]];

/** Уровень слоя в момент t: до первой точки и после последней он держится на их значениях. */
export const levelAt = (path: TLevelPath, t: number) => {
  let [t0, a] = path[0];
  if (t < t0) return a;
  for (const [t1, b] of path) {
    if (t1 > t) return a + ((b - a) * (t - t0)) / (t1 - t0);
    t0 = t1;
    a = b;
  }
  return a;
};
