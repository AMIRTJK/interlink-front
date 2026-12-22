import { SCENE_BASE } from "../model";
import type { TLevelPath } from "./mix";

export const SOUND_BASE = `${SCENE_BASE}sound/`;

/** Запас по краям петли, секунды: сжатие в MP3 добавляет тишину в начало, поэтому крутим только середину. */
export const LOOP_EDGE = 0.5;

/** Общая громкость: фон не должен мешать разговору в кабинете. */
export const MASTER_LEVEL = 0.8;

export type TLayer = "rail" | "tunnel" | "space" | "lagoon";

interface ILayer {
  file: string;
  length: number;
  /** Громкость по ходу цикла: [секунда, уровень], между точками прямая. */
  path: TLevelPath;
}

/**
 * Что слышно в пути. Моменты совпадают с въездом и выездом из тоннелей (61,5–63,2 и 79,3–81 с):
 * стук колёс пропадает, когда поезд отрывается от рельсов, и возвращается вместе с горами.
 */
export const LAYERS: Record<TLayer, ILayer> = {
  rail: { file: "rail.mp3", length: 24, path: [[0, 1], [62.2, 1], [64.8, 0], [79.5, 0], [80.6, 1]] },
  tunnel: { file: "tunnel.mp3", length: 10, path: [[61.2, 0], [61.6, 1], [62.9, 0.9], [63.8, 0], [79, 0], [79.4, 0.9], [80.8, 1], [81.4, 0]] },
  space: { file: "space.mp3", length: 24, path: [[62.6, 0], [65.5, 1], [78.4, 1], [79.6, 0]] },
  lagoon: { file: "lagoon.mp3", length: 20, path: [[47, 0], [51.5, 0.7], [54, 1], [60.5, 1], [61.5, 0]] },
};

export const LAYER_NAMES = Object.keys(LAYERS) as TLayer[];

/** Порядок звуков в общем файле предметов; у каждого несколько вариантов, чтобы повторный удар не звучал одинаково. */
export const KINDS = ["glass", "metal", "china", "book", "fruit", "frame", "pen", "sugar", "paper", "cloth", "drop", "wood"] as const;
export const KNOCKS_FILE = "props.flac";
export const SLOT = 0.7;
export const VARIANTS = 3;

export type TKind = (typeof KINDS)[number];

interface IVoice {
  kind: TKind;
  level: number;
  /** Высота: меньше единицы — предмет крупнее и глуше. */
  pitch: number;
}

/** Чем звучит предмет. Ключ — имя из манифеста без номера. */
export const VOICES: Record<string, IVoice> = {
  holder: { kind: "glass", level: 0.9, pitch: 1 },
  spoon: { kind: "metal", level: 0.6, pitch: 1 },
  saucer: { kind: "china", level: 0.8, pitch: 1 },
  book: { kind: "book", level: 1, pitch: 1 },
  apple: { kind: "fruit", level: 0.9, pitch: 1 },
  lemon: { kind: "fruit", level: 0.7, pitch: 1.12 },
  glasses: { kind: "frame", level: 0.6, pitch: 1 },
  pen: { kind: "pen", level: 0.5, pitch: 1 },
  sugar: { kind: "sugar", level: 0.5, pitch: 1 },
  ticket: { kind: "paper", level: 0.3, pitch: 1 },
  pillow: { kind: "cloth", level: 0.9, pitch: 1 },
  blob: { kind: "drop", level: 0.35, pitch: 0.7 },
  drop: { kind: "drop", level: 0.25, pitch: 1.2 },
};
