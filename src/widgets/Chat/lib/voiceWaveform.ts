export const BAR_COUNT = 20;

/**
 * Форма волны — оформление, а не реальный анализ звука. Считаем её от id
 * вложения, чтобы у каждого сообщения был свой рисунок, но он не прыгал на
 * каждом ререндере (раньше высоты брались из `Math.random()` прямо в теле).
 */
export const buildBars = (seed: number) =>
  Array.from({ length: BAR_COUNT }, (_, i) => {
    const noise = Math.abs(Math.sin((seed + 1) * 12.9898 + i * 78.233)) % 1;
    return 0.3 + Math.sin(i * 0.8) * 0.4 + noise * 0.3;
  });
