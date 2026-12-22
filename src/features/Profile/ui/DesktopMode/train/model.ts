export type TVec3 = [number, number, number];
export type TQuat = [number, number, number, number];
/** Матрица 4×4 по столбцам. */
export type TMat4 = [...TQuat, ...TQuat, ...TQuat, ...TQuat];
export type TPropShape = "box" | "cyl" | "sphere" | "lemon" | "dish" | "pen" | "pillow" | "drop";

export interface IMeshRange {
  vo: number;
  vn: number;
  io: number;
  n: number;
  big: boolean;
  lo: TVec3;
  sz: TVec3;
  uv: [number, number, number, number];
}

export interface IPropPart extends IMeshRange {
  mat: string;
  a?: string;
  nr?: string;
  mt?: string;
}

export interface IPropFloat {
  lift: number;
  drift: [number, number];
  tilt: TVec3;
  spin: TVec3;
  delay: number;
  seed: number;
}

export interface IPropSpec {
  name: string;
  shape: TPropShape;
  mass: number;
  half: TVec3;
  pos: TVec3;
  rot: TQuat;
  parts: IPropPart[];
  float: IPropFloat;
}

export interface ICabinManifest {
  view: TMat4;
  proj: TMat4;
  eye: TVec3;
  bodies: IPropSpec[];
  occluders: IMeshRange;
}

export interface ILightManifest {
  frames: number;
  step: number;
  rank: number;
  /** Размеры уровней карты света; первый — основной, есть всегда. */
  levels: [[number, number], ...[number, number][]];
  scale: number[];
  vib: number;
  duration: number;
}

/** Размеры купе в метрах — те же, что в сцене Blender. Окно в плоскости y = 0, зритель смотрит вдоль +Y. */
export const CABIN = {
  tableTop: 0.735,
  tableHalfW: 0.4,
  tableFront: -0.572,
  tableBack: -0.012,
  wallY: -0.03,
  halfW: 1.12,
  ceiling: 2.26,
  frontY: -1.05,
  seatTop: 0.532,
  seatInner: 0.45,
} as const;

/** Граница и длительность невесомости в секундах цикла: всплытие, спокойный полёт, возврат на места. */
export const FLOAT_TIME = { start: 63.2, end: 80.4, rise: 4.6, fall: 4.2 } as const;

export const EARTH_GRAVITY = 9.81;

/** Размер итогового кадра видео; камера в манифесте рассчитана на него. */
export const FRAME_W = 2560;
export const FRAME_H = 1440;

/** Видеофайл начинается посреди космоса: стык цикла попадает на самую спокойную и тёмную часть пути. */
export const FILE_OFFSET = 70;

/** Момент цикла на неподвижном кадре салона: с него же начинается видео, поэтому подмена кадра видео незаметна. */
export const PLATE_TIME = 4;

/** Секунда файла, с которой начинается показ. */
export const START_TIME = 18;

/** Файлы сцены отдаются как статика: видео слишком тяжёлые, чтобы проходить через сборщик. */
export const SCENE_BASE = "/scenes/train-journey/";
