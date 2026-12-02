// Временное окно выбора: кнопка блокировки есть в трёх раскладках, а окно одно,
// в SessionGuard, поэтому открытость живёт вне React.
let isOpen = false;
const listeners = new Set<() => void>();

const setOpen = (value: boolean) => {
  isOpen = value;
  listeners.forEach((listener) => listener());
};

export const openLockChoice = () => setOpen(true);
export const closeLockChoice = () => setOpen(false);
export const readLockChoice = () => isOpen;

export const subscribeLockChoice = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
