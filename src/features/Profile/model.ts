import type { ComponentType } from "react";
import type { TWelcomeAnimation } from "@shared/config";

/** Экран из верхнего слоя: ленивый компонент и прогрев его чанка до показа. */
export interface IProfileSlot<TProps = object> {
  Component: ComponentType<TProps>;
  preload: () => Promise<unknown>;
}

export interface IWelcomePreviewProps {
  animation: TWelcomeAnimation;
  onClose: () => void;
}

/**
 * Виджеты личного кабинета. Фича не вправе импортировать их сама (§3 AGENTS.md),
 * поэтому страница передаёт их сверху.
 */
export interface IProfileSlots {
  tasks: IProfileSlot;
  calendar: IProfileSlot;
  welcomePreview: IProfileSlot<IWelcomePreviewProps>;
}
