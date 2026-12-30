export const PX_PER_PT = 96 / 72;

/** Ядро отдаёт размер в целых пикселях; пустая строка — в выделении разные размеры. */
export const toPoints = (px: string) => (px ? String(Math.round(Number(px) / PX_PER_PT)) : "");

export const toPixels = (points: string) => String(Math.round(Number(points) * PX_PER_PT * 100) / 100);
