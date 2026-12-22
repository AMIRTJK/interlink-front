import React, { lazy, Suspense, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import type { CorrespondenceFormData } from "@widgets/CorrespondenceForm";
import { Spin } from "antd";
import { ApiRoutes } from "@shared/api";
import { ErrorBoundary, renderBlockErrorFallback } from "@shared/ui";
import {
  useCorrespondenceRoute,
  useGetQuery,
  determineCorrespondenceBackRoute,
} from "@shared/lib";

const importForm = () => import("@widgets/CorrespondenceForm");
const importEditor = () => import("@widgets/CreateInternalCorrespondence");
const importIncomingView = () =>
  import("@widgets/InternalCorrespondenceIncomingView");

const CorrespondenceForm = lazy(() =>
  importForm().then((m) => ({ default: m.CorrespondenceForm })),
);
const CreateInternalCorrespondence = lazy(() =>
  importEditor().then((m) => ({ default: m.CreateInternalCorrespondence })),
);
const InternalCorrespondenceIncomingView = lazy(() =>
  importIncomingView().then((m) => ({
    default: m.InternalCorrespondenceIncomingView,
  })),
);

interface ShowCorrespondencePageProps {
  type?: string;
}

export const ShowCorrespondencePage: React.FC<ShowCorrespondencePageProps> = ({
  type = "external-incoming",
}) => {
  const { id } = useParams<{ id: string }>();

  const location = useLocation();
  const navigate = useNavigate();

  const { shouldHideUI } = useCorrespondenceRoute();

  const isInternalView = type === "internal-incoming" || shouldHideUI;

  // Экран грузим вместе с письмом, а не после него: иначе к ожиданию ответа
  // добавилось бы ещё и ожидание чанка. Ошибку сети покажет сам lazy.
  useEffect(() => {
    let load: () => Promise<unknown> = importForm;
    if (type === "internal-incoming") load = importIncomingView;
    else if (isInternalView) load = importEditor;
    load().catch(() => undefined);
  }, [type, isInternalView]);

  const currentApi = shouldHideUI
    ? ApiRoutes.GET_INTERNAL_BY_ID
    : ApiRoutes.GET_CORRESPONDENCE_BY_ID;

  const currentParam = shouldHideUI ? {} : { view: "full" };

  const { isLoading, data: correspondenceData } = useGetQuery({
    url: currentApi.replace(":id", String(id || "")),
    params: currentParam,
  });

  const handleBack = () => {
    const locState =
      (location.state as {
        fromRegistry?: string;
        lastOpenedId?: string | number;
      }) || {};
    const fromState = locState.fromRegistry;
    const lastOpenedId = locState.lastOpenedId || id;
    const backRoute = determineCorrespondenceBackRoute({
      type,
      data: correspondenceData?.data,
      fromState,
    });
    navigate(backRoute, {
      state: { highlightedId: lastOpenedId ? String(lastOpenedId) : undefined },
    });
  };

  const handleFinish = (_values: CorrespondenceFormData) => {
    // Редактирование внешней корреспонденции на экране просмотра не подключено к API.
  };

  if (isLoading) return <Spin />;

  const title = type.includes("incoming")
    ? `Входящее письмо #${id}`
    : `Исходящее письмо #${id}`;

  const data = correspondenceData?.data;

  const shouldOpenExecution = (location.state as { openExecution?: boolean })
    ?.openExecution;

  if (isInternalView) {
    // Если это именно ВХОДЯЩЕЕ внутреннее письмо — показываем твою новую страницу просмотра
    if (type === "internal-incoming") {
      const letterItem = data?.item || data;
      // Поля с префиксом my_ (my_prefix, my_folder) приходят в корне ответа,
      // а не внутри item — прокидываем my_prefix в item для «Номер (ВХ)».
      const incomingItem = letterItem
        ? {
            ...letterItem,
            my_prefix: data?.my_prefix ?? letterItem.my_prefix,
            // Списки действий над письмом бэкенд может отдать как внутри item,
            // так и в корне ответа (как my_prefix) — берём отовсюду.
            acknowledged_users:
              letterItem.acknowledged_users ?? data?.acknowledged_users,
            replied_users: letterItem.replied_users ?? data?.replied_users,
            forwarded_users:
              letterItem.forwarded_users ?? data?.forwarded_users,
            // Флаги визирования и создания поручений считает бэкенд по правам
            // пользователя — они тоже могут прийти в корне ответа.
            visors: letterItem.visors ?? data?.visors,
            is_visor: letterItem.is_visor ?? data?.is_visor,
            can_invite_visor:
              letterItem.can_invite_visor ?? data?.can_invite_visor,
            can_create_assignment:
              letterItem.can_create_assignment ?? data?.can_create_assignment,
            // Динамическая роль пользователя в этом документе и его список
            // разрешённых действий — бэкенд кладёт объект и в item, и в корень.
            current_user_context:
              letterItem.current_user_context ?? data?.current_user_context,
          }
        : {
            id,
            subject: "",
            sender: "",
            date: "",
            inboundNumber: "",
            outboundNumber: "",
            status: "на резолюции",
          };
      return (
        <ErrorBoundary
          name="correspondence-view"
          resetKey={id}
          fallback={renderBlockErrorFallback}
        >
          <Suspense fallback={<Spin />}>
            <InternalCorrespondenceIncomingView
              item={incomingItem}
              onBack={handleBack}
            />
          </Suspense>
        </ErrorBoundary>
      );
    }

    // Во всех остальных внутренних случаях (исходящие/черновики) рендерим форму редактора
    return (
      <ErrorBoundary
        name="correspondence-editor"
        resetKey={id}
        fallback={renderBlockErrorFallback}
      >
        <Suspense fallback={<Spin />}>
          <CreateInternalCorrespondence
            id={id}
            initialData={data}
            onBack={handleBack}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 h-full overflow-hidden">
        <ErrorBoundary
          name="correspondence-view"
          resetKey={id}
          fallback={renderBlockErrorFallback}
        >
          <Suspense fallback={<Spin />}>
            <CorrespondenceForm
              type={type}
              title={title}
              initialValues={data}
              onFinish={handleFinish}
              onBack={handleBack}
              isReadOnly={false}
              isLoading={isLoading}
              isAllowed={true}
              initialExecutionOpen={shouldOpenExecution}
              variant="view"
            />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
};
