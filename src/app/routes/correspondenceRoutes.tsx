import { Suspense } from "react";
import { Route, Navigate } from "react-router-dom";
import { ApiRoutes } from "@shared/api";
import { Loader } from "@shared/ui/Loader";
import { InternalReadRedirect } from "./InternalReadRedirect";
import {
  incomingParams,
  outgoingParams,
  archivedParams,
  pinnedParams,
  trashedParams,
} from "./routesModel";
import {
  RegistryTable,
  NewRegistry,
  CorrespondencePage,
  CreateCorrespondencePage,
  ShowCorrespondencePage,
  CorrespondenceTableWrapper,
  NewCorrespondenceTableWrapper,
} from "./lazyPages";

/* Возвращает элементы, а не компонент: <Routes> принимает детьми только <Route>
   и фрагменты, собственный компонент-обёртку он не разворачивает. */
export const renderCorrespondenceRoutes = () => (
  <Route path="correspondence" element={<CorrespondencePage />}>
    <Route index element={<Navigate to="external" replace />} />

    {/* External Correspondence (Legacy API) */}
    <Route path="external">
      <Route index element={<Navigate to="incoming" replace />} />
      <Route path="incoming">
        <Route
          index
          element={
            <CorrespondenceTableWrapper
              type="external-incoming"
              createButtonText="Добавить письмо"
              baseParams={{
                ...incomingParams,
              }}
            />
          }
        />
        <Route
          path="create"
          element={
            <CreateCorrespondencePage type="external-incoming" />
          }
        />
        <Route
          path=":id"
          element={
            <ShowCorrespondencePage type="external-incoming" />
          }
        />
      </Route>
      <Route path="outgoing">
        <Route
          index
          element={
            <CorrespondenceTableWrapper
              type="external-outgoing"
              createButtonText="Добавить письмо"
              baseParams={{
                ...outgoingParams,
              }}
            />
          }
        />
        <Route
          path="create"
          element={
            <CreateCorrespondencePage type="external-outgoing" />
          }
        />
        <Route
          path=":id"
          element={
            <ShowCorrespondencePage type="external-outgoing" />
          }
        />
      </Route>
    </Route>

    {/* Internal Correspondence (Internal API) */}
    <Route path="internal">
      <Route
        path="read/:id"
        element={<InternalReadRedirect />}
      />
      <Route index element={<Navigate to="incoming" replace />} />
      <Route path="folder/:id">
        <Route
          index
          element={
            <NewCorrespondenceTableWrapper type="internal-incoming" />
          }
        />
      </Route>
      <Route path="incoming">
        <Route
          index
          element={
            <NewCorrespondenceTableWrapper type="internal-incoming" />
          }
        />
        <Route
          path="create"
          element={
            <CreateCorrespondencePage type="internal-incoming" />
          }
        />
        <Route
          path=":id"
          element={
            <ShowCorrespondencePage type="internal-incoming" />
          }
        />
      </Route>
      <Route path="outgoing">
        <Route
          index
          element={
            <NewCorrespondenceTableWrapper
              type="internal-outgoing"
              createButtonText="Добавить"
            />
          }
        />
        <Route
          path="create"
          element={
            <Suspense fallback={<Loader fullScreen />}>
              <CreateCorrespondencePage type="internal-outgoing" />
            </Suspense>
          }
        />
        <Route
          path=":id"
          element={
            <Suspense fallback={<Loader fullScreen />}>
              <ShowCorrespondencePage type="internal-outgoing" />
            </Suspense>
          }
        />
      </Route>
      <Route path="drafts">
        <Route
          index
          element={
            <NewCorrespondenceTableWrapper type="internal-drafts" />
          }
        />
      </Route>
      <Route path="archive">
        <Route
          index
          element={
            <NewRegistry
              type="internal-archived"
              url={ApiRoutes.GET_INTERNAL_CORRESPONDENCES}
              extraParams={archivedParams}
            />
          }
        />
      </Route>
      <Route path="pinned">
        <Route
          index
          element={
            <NewRegistry
              type="internal-pinned"
              url={ApiRoutes.GET_INTERNAL_CORRESPONDENCES}
              extraParams={pinnedParams}
            />
          }
        />
      </Route>
      <Route path="trashed">
        <Route
          index
          element={
            <NewRegistry
              type="internal-trashed"
              url={ApiRoutes.GET_INTERNAL_TRASH}
            />
          }
        />
      </Route>
    </Route>
    <Route path="archive">
      <Route
        index
        element={
          <RegistryTable
            type="archived"
            extraParams={archivedParams}
          />
        }
      />
    </Route>
    <Route path="pinned">
      <Route
        index
        element={
          <RegistryTable type="pinned" extraParams={pinnedParams} />
        }
      />
    </Route>
    <Route path="trashed">
      <Route
        index
        element={
          <RegistryTable
            type="trashed"
            extraParams={trashedParams}
          />
        }
      />
    </Route>
  </Route>
);
