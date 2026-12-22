export const MINUTES_IN_DAY = 24 * 60;

const DEFAULT_DURATION_MIN = 60;

export interface ITimedEvent {
  id: string;
  time: string;
  endTime?: string;
}

export interface ILayoutOptions {
  /** Сколько колонок помещается рядом; лишнее складывается в «+N». */
  maxLanes: number;
  /** Короткие события растягиваются до этой длины, чтобы подпись поместилась. */
  minDuration: number;
}

export interface ILayoutItem<T> {
  kind: "event" | "more";
  /** Одно событие для `event`, скрытые события для `more`. */
  events: T[];
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

interface IPrepared<T> {
  event: T;
  start: number;
  end: number;
  lane: number;
}

export const timeToMinutes = (time?: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours > 23 || minutes > 59 ? null : hours * 60 + minutes;
};

/** Границы события внутри дня: конец не позже начала — событие уходит за полночь, рисуем до 24:00. */
export const getEventRange = (event: ITimedEvent): { start: number; end: number } => {
  const start = timeToMinutes(event.time) ?? 0;
  const end = timeToMinutes(event.endTime);
  if (end === null) return { start, end: Math.min(start + DEFAULT_DURATION_MIN, MINUTES_IN_DAY) };
  return { start, end: end <= start ? MINUTES_IN_DAY : end };
};

const prepare = <T extends ITimedEvent>(events: T[], minDuration: number): IPrepared<T>[] =>
  events
    .map((event) => {
      const range = getEventRange(event);
      // У короткого события в конце суток сдвигаем начало, иначе оно выйдет за сетку.
      const start = Math.min(range.start, MINUTES_IN_DAY - minDuration);
      return { event, start, end: Math.max(range.end, start + minDuration), lane: 0 };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end || a.event.id.localeCompare(b.event.id));

const splitIntoClusters = <T>(prepared: IPrepared<T>[]): IPrepared<T>[][] => {
  const clusters: IPrepared<T>[][] = [];
  let clusterEnd = -1;
  prepared.forEach((item) => {
    const current = clusters[clusters.length - 1];
    if (!current || item.start >= clusterEnd) clusters.push([item]);
    else current.push(item);
    clusterEnd = Math.max(clusterEnd, item.end);
  });
  return clusters;
};

/** Назначает каждому событию первую свободную дорожку; возвращает их число. */
const assignLanes = <T>(cluster: IPrepared<T>[]): number => {
  const laneEnds: number[] = [];
  cluster.forEach((item) => {
    const free = laneEnds.findIndex((end) => end <= item.start);
    item.lane = free === -1 ? laneEnds.length : free;
    laneEnds[item.lane] = item.end;
  });
  return laneEnds.length;
};

const toEventItem = <T>(item: IPrepared<T>, lanes: number): ILayoutItem<T> => ({
  kind: "event",
  events: [item.event],
  start: item.start,
  end: item.end,
  lane: item.lane,
  lanes,
});

/** Дорожки событий дня: пересекающиеся стоят рядом, не поместившиеся собраны в «+N». */
export const layoutDay = <T extends ITimedEvent>(
  events: T[],
  { maxLanes, minDuration }: ILayoutOptions,
): ILayoutItem<T>[] =>
  splitIntoClusters(prepare(events, minDuration)).flatMap((cluster) => {
    const lanes = assignLanes(cluster);
    if (lanes <= maxLanes) return cluster.map((item) => toEventItem(item, lanes));

    const lastLane = maxLanes - 1;
    const visible = cluster.filter((item) => item.lane < lastLane);
    const hidden = cluster.filter((item) => item.lane >= lastLane);

    const groups = splitIntoClusters(hidden).map((group): ILayoutItem<T> => {
      const [first] = group;
      if (first && group.length === 1) return { ...toEventItem(first, maxLanes), lane: lastLane };
      return {
        kind: "more",
        events: group.map((item) => item.event),
        start: Math.min(...group.map((item) => item.start)),
        end: Math.max(...group.map((item) => item.end)),
        lane: lastLane,
        lanes: maxLanes,
      };
    });

    return [...visible.map((item) => toEventItem(item, maxLanes)), ...groups];
  });
