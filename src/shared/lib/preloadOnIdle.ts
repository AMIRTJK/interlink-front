/**
 * Подгружает ленивый модуль, когда браузер освободился: в стартовый бандл он не
 * входит, но к первому открытию уже в кэше. Возвращает отмену для useEffect.
 * Ошибку сети глушим намеренно: при открытии модуль запросится ещё раз.
 */
export const preloadOnIdle = (load: () => Promise<unknown>): (() => void) => {
  const run = () => void load().catch(() => undefined);

  // В Safari requestIdleCallback нет.
  if (typeof window.requestIdleCallback !== "function") {
    const timer = window.setTimeout(run, 2000);
    return () => window.clearTimeout(timer);
  }
  const handle = window.requestIdleCallback(run, { timeout: 5000 });
  return () => window.cancelIdleCallback(handle);
};
