/** Уровень слоя в момент t: до первой точки и после последней он держится на их значениях. */
export const levelAt = (path: [number, number][], t: number) => {
  const next = path.findIndex(([at]) => at > t);
  if (next === 0) return path[0][1];
  if (next < 0) return path[path.length - 1][1];
  const [t0, a] = path[next - 1], [t1, b] = path[next];
  return a + ((b - a) * (t - t0)) / (t1 - t0);
};
