import { Suspense, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BlockErrorFallback, ErrorBoundary } from "@shared/ui";

interface IProps {
  open: boolean;
  /** Окно, загруженное через React.lazy. */
  children: ReactNode;
}

/**
 * Монтирует ленивое окно при первом открытии и дальше не размонтирует: иначе
 * пропали бы анимация закрытия и введённые в окно данные. Собственная граница
 * ошибок нужна, чтобы незагрузившийся чанк не уронил экран с несохранённым
 * письмом.
 */
export const MountOnOpen = ({ open, children }: IProps) => {
  const [wasOpened, setWasOpened] = useState(open);
  if (open && !wasOpened) setWasOpened(true);
  if (!wasOpened) return null;

  return (
    <ErrorBoundary
      name="lazy-modal"
      fallback={() =>
        createPortal(
          open && (
            <div className="fixed right-5 bottom-5 z-[100000] max-w-sm">
              <BlockErrorFallback
                title="Не удалось открыть окно"
                description="Сохраните изменения и обновите страницу."
              />
            </div>
          ),
          document.body,
        )
      }
    >
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
};
