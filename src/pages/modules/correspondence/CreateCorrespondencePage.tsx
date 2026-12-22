import { lazy, Suspense } from "react";
import { Spin } from "antd";
import { ApiRoutes } from "@shared/api";
import { useMutationQuery, determineCorrespondenceBackRoute } from "@shared/lib";
import { ErrorBoundary, renderBlockErrorFallback } from "@shared/ui";
import type { CorrespondenceFormData } from "@widgets/CorrespondenceForm";
import { useNavigate, useLocation } from "react-router-dom";

const CorrespondenceForm = lazy(() =>
  import("@widgets/CorrespondenceForm").then((m) => ({
    default: m.CorrespondenceForm,
  })),
);
const CreateInternalCorrespondence = lazy(() =>
  import("@widgets/CreateInternalCorrespondence").then((m) => ({
    default: m.CreateInternalCorrespondence,
  })),
);

export const CreateCorrespondencePage = ({ type }: { type: string }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    const locState =
      (location.state as {
        fromRegistry?: string;
        lastOpenedId?: string | number;
      }) || {};
    const fromState = locState.fromRegistry;
    const lastOpenedId = locState.lastOpenedId;
    const backRoute = determineCorrespondenceBackRoute({
      type,
      fromState,
    });
    navigate(backRoute, {
      state: { highlightedId: lastOpenedId ? String(lastOpenedId) : undefined },
    });
  };

  const {
    mutate: createLetterMutate,
    isPending: createLetterIsPending,
    isAllowed,
  } = useMutationQuery({
    url: ApiRoutes.CREATE_CORRESPONDENCES,
    method: "POST",
    preload: true,
    preloadConditional: ["correspondence.create"],
    messages: {
      success: "Письмо успешно создано",
      error: "Ошибка при создании письма",
    },
  });

  const title = type.includes("incoming")
    ? "Новое входящее письмо"
    : "Новое исходящее письмо";

  const handleFinish = (values: CorrespondenceFormData) => {
    createLetterMutate(values);
  };

  const isInternal = type.includes("internal");

  if (isInternal) {
    return (
      <ErrorBoundary
        name="correspondence-editor"
        fallback={renderBlockErrorFallback}
      >
        <Suspense fallback={<Spin />}>
          <CreateInternalCorrespondence onBack={handleBack} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 h-full overflow-hidden">
        <ErrorBoundary
          name="correspondence-editor"
          fallback={renderBlockErrorFallback}
        >
          <Suspense fallback={<Spin />}>
            <CorrespondenceForm
              type={type}
              title={title}
              onFinish={handleFinish}
              onBack={handleBack}
              isLoading={createLetterIsPending}
              isReadOnly={false}
              isAllowed={isAllowed}
              variant="create"
            />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
};
