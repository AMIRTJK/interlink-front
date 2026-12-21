import { useCorrespondenceRoute, cn } from "@shared/lib";
import { BlockErrorFallback, ErrorBoundary, If, Loader } from "@shared/ui";
import { RegistrySidebar } from "@widgets/RegistrySidebar";
import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useState, useEffect } from "react";

const renderCorrespondenceFallback = (reset: () => void) => (
  <BlockErrorFallback
    title="Не удалось открыть документ или реестр"
    description="Боковая панель продолжает работать: выберите другой раздел или попробуйте ещё раз."
    onRetry={reset}
  />
);

export const CorrespondencePage = () => {
  const { pathname } = useLocation();
  const { isDetailView, shouldHideUI } = useCorrespondenceRoute();

  const [variant, setVariant] = useState<"horizontal" | "vertical">(() => {
    return (
      (localStorage.getItem("registry-sidebar-variant") as
        | "horizontal"
        | "vertical") || "horizontal"
    );
  });

  useEffect(() => {
    localStorage.setItem("registry-sidebar-variant", variant);
  }, [variant]);

  useEffect(() => {
    return () => {
      if (!window.location.pathname.includes("correspondence")) {
        localStorage.removeItem("correspondence_open_structures");
      }
    };
  }, []);



  return (
    <div
      className={cn(
        "flex w-full h-full",
        variant === "horizontal" ? "flex-col" : "flex-row",
      )}
    >
      <If is={!shouldHideUI}>
        <div className={variant === "vertical" ? "shrink-0 pr-6 pb-6" : "pb-6"}>
          <RegistrySidebar
            isDetailView={isDetailView}
            variant={variant}
            onVariantChange={setVariant}
          />
        </div>
      </If>
      <main className="flex-1 min-w-0 h-full overflow-hidden">
        <div className={cn("h-full w-full mx-auto space-y-4", !shouldHideUI && "pb-6")}>
          <ErrorBoundary
            name="correspondence-route"
            resetKey={pathname}
            fallback={renderCorrespondenceFallback}
          >
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
};
