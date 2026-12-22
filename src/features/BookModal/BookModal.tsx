import { lazy, Suspense, useState } from "react";
import type { BookModalProps } from "./bookModal/bookModalModel";

const LazyBookModal = lazy(() =>
  import("./ui").then((m) => ({ default: m.BookModal })),
);

/**
 * До первого открытия не грузится и не монтируется. После — остаётся в дереве:
 * закрытие «книги» анимируется около секунды.
 */
export const BookModal = (props: BookModalProps) => {
  const [wasOpened, setWasOpened] = useState(props.isOpen);
  if (props.isOpen && !wasOpened) setWasOpened(true);

  if (!wasOpened) return null;

  return (
    <Suspense fallback={null}>
      <LazyBookModal {...props} />
    </Suspense>
  );
};
