import { lazy, Suspense, type ComponentProps } from "react";

// Боковые панели беседы: карточка контакта и ветка ответов. Нужны не в каждой
// переписке, поэтому их код грузится при первом открытии. Suspense стоит внутри
// AnimatePresence оболочки: анимация закрытия работает как прежде.

const LazyContactInfoDrawer = lazy(() =>
  import("./ContactInfoDrawer").then((m) => ({ default: m.ContactInfoDrawer })),
);
const LazyThreadPanel = lazy(() =>
  import("./ThreadPanel").then((m) => ({ default: m.ThreadPanel })),
);

export const ContactInfoDrawer = (
  props: ComponentProps<typeof LazyContactInfoDrawer>,
) => (
  <Suspense fallback={null}>
    <LazyContactInfoDrawer {...props} />
  </Suspense>
);

export const ThreadPanel = (props: ComponentProps<typeof LazyThreadPanel>) => (
  <Suspense fallback={null}>
    <LazyThreadPanel {...props} />
  </Suspense>
);
