export const MAX_OCCLUDERS = 24;
export const SHADOW_SIZE = 2048;
export const ENV_LEVELS = 5;
/** Разрешение отражения в столешнице относительно экрана: оно размыто, полное не нужно. */
export const MIRROR_SCALE = 0.5;

export const ATTR = { position: 0, normal: 1, uv: 2 } as const;
export const VERTEX_BYTES = 16;

/** Номера текстурных блоков: постоянные привязки не переустанавливаем на каждый предмет. */
export const UNIT = { env: 0, lut: 1, shadow: 2, mirror: 3, albedo: 4, detail: 5, metal: 6, screen: 7 } as const;
