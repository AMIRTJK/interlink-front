import { useSyncExternalStore, type Dispatch, type SetStateAction } from "react";

// Значения, которые меняются на каждый символ ввода или движение мыши: черновик
// сообщения, сообщение под курсором, открытое меню действий. В состоянии экрана
// чата каждое такое изменение перерисовывало бы ленту и список бесед целиком,
// поэтому значение лежит вне React, а подписан на него только тот, кто его рисует.

export interface IValueStore<T extends string | null> {
  get: () => T;
  set: Dispatch<SetStateAction<T>>;
  subscribe: (listener: () => void) => () => void;
}

export const createValueStore = <T extends string | null>(
  initial: T,
): IValueStore<T> => {
  let value = initial;
  const listeners = new Set<() => void>();

  return {
    get: () => value,
    set: (next) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(value) : next;
      if (Object.is(resolved, value)) return;
      value = resolved;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export const useStoreValue = <T extends string | null>(store: IValueStore<T>): T =>
  useSyncExternalStore(store.subscribe, store.get);

/** Равно ли значение хранилища `expected`: перерисовка только при смене ответа. */
export const useIsStoreValue = <T extends string | null>(
  store: IValueStore<T>,
  expected: T,
): boolean =>
  useSyncExternalStore(store.subscribe, () => store.get() === expected);
