import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BlockErrorFallback, ErrorBoundary } from "@shared/ui";
import { Loader } from "@shared/ui/Loader";

interface IProps {
  context?: unknown;
}

const renderRouteFallback = (reset: () => void) => (
  <BlockErrorFallback
    title="Не удалось открыть раздел"
    description="Навигация продолжает работать: выберите другой раздел или попробуйте ещё раз."
    onRetry={reset}
  />
);

/**
 * Outlet раскладки со своей границей ошибок и Suspense: падение или загрузка
 * страницы не гасит навигацию. Смена маршрута сбрасывает упавшую границу.
 */
export const RouteOutlet = ({ context }: IProps) => {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary name="route" resetKey={pathname} fallback={renderRouteFallback}>
      <Suspense fallback={<Loader />}>
        <Outlet context={context} />
      </Suspense>
    </ErrorBoundary>
  );
};
