import type { IBody } from "./body";
import type { IContact } from "./contacts";
import type { TSurface } from "./obstacles";

export interface IImpact {
  body: IBody;
  other: IBody | null;
  /** Обо что: дерево, обивка, другой предмет или рука, которая его взяла. */
  surface: TSurface | "hand";
  /** Скорость сближения, м/с. */
  speed: number;
}

/** Предмет, который уже лежит или прижат рукой, не стучит: удар считается, только если касания не было столько секунд. */
const APART = 0.06;
const MIN_SPEED = 0.07;

/** Замечает удары в потоке контактов. На саму физику не влияет. */
export const createImpactTracker = () => {
  const touched = new Map<IBody, Map<IBody | TSurface, number>>();
  const fresh: (IImpact & { at: number })[] = [];
  let now = 0;

  const noteOne = (c: IContact) => {
    if (!c.surface) return;
    // Пара предметов приходит дважды, с обеих сторон: сводим к одному порядку.
    const isSwapped = c.b !== null && c.b.spec.name < c.a.spec.name;
    const body = isSwapped && c.b ? c.b : c.a, other = isSwapped ? c.a : c.b, key = other ?? c.surface;
    let times = touched.get(body);
    if (!times) touched.set(body, (times = new Map()));
    const last = times.get(key) ?? -1;
    times.set(key, now);
    if (now - last > APART) fresh.push({ body, other, surface: c.surface, speed: c.speed, at: now });
    else if (last === now) {
      const same = fresh.find((i) => i.at === now && i.body === body && i.other === other && i.surface === c.surface);
      if (same) same.speed = Math.max(same.speed, c.speed);
    }
  };

  return {
    note: (contacts: IContact[], dt: number) => {
      now += dt;
      contacts.forEach(noteOne);
    },
    flush: (onImpact: ((impact: IImpact) => void) | null) => {
      if (onImpact) for (const impact of fresh) if (impact.speed > MIN_SPEED) onImpact(impact);
      fresh.length = 0;
    },
  };
};
