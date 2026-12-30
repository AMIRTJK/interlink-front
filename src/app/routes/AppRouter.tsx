import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppRoutes } from "@shared/config/AppRoutes";
import { tokenControl } from "@shared/lib";
import { Suspense } from "react";
import { Loader } from "@shared/ui/Loader";
import PrivateRoute from "./PrivateRoute";
import WelcomeRoute from "./WelcomeRoute";
import { TabNavigation } from "@widgets/TabNavigation";
import { ChatConnector } from "../providers";
import { renderCorrespondenceRoutes } from "./correspondenceRoutes";
import {
  Auth,
  AuthWelcomePage,
  ProfileLayout,
  MainLayout,
  ProfilePage,
  CalendarPage,
  AnalyticsPage,
  PlaceholderPage,
  NotFoundPage,
  HrLayoutPage,
  TasksModulePage,
  HrEmployeesPage,
  HrEmployeePage,
  HrDocumentsPage,
  HrEmployeeDocumentPage,
  HrEmployeeDocumentsPage,
  HrOrderPage,
  HrOrdersPage,
  HrTimesheetPage,
  HrStaffingPage,
  AdministrationLayoutPage,
  AdministrationHomePage,
  AdminUsersPage,
  AdminRolesPage,
  AdminAccessPage,
  AdminTabsLayout,
  ChatModulePage,
  PROFILE_WARMUP_IMPORTS,
} from "./lazyPages";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <TabNavigation />
      <Suspense fallback={<Loader fullScreen />}>
        <Routes>
          {/* Редирект с корня */}
          <Route
            path="/"
            element={
              tokenControl.get() ? (
                <Navigate to={AppRoutes.PROFILE} replace />
              ) : (
                <Navigate to={AppRoutes.LOGIN} replace />
              )
            }
          />

          {/* Публичный маршрут */}
          <Route
            path={AppRoutes.LOGIN}
            element={<Auth warmupImports={PROFILE_WARMUP_IMPORTS} />}
          />

          {/* Экран приветствия сразу после входа */}
          <Route element={<WelcomeRoute />}>
            <Route
              path={AppRoutes.AUTH_WELCOME}
              element={
                <AuthWelcomePage warmupImports={PROFILE_WARMUP_IMPORTS} />
              }
            />
          </Route>

          {/* Приватные маршруты */}
          <Route element={<PrivateRoute />}>
            {/* Профиль */}
            <Route element={<ProfileLayout ChatConnector={ChatConnector} />}>
              <Route path={AppRoutes.PROFILE} element={<ProfilePage />}>
                <Route path="tasks" />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="files" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Модули */}
            <Route path={AppRoutes.MODULES} element={<MainLayout ChatConnector={ChatConnector} />}>
              <Route path="hr" element={<HrLayoutPage />}>
                <Route index element={<Navigate to="employees" replace />} />
                <Route path="employees" element={<HrEmployeesPage />} />
                <Route path="employees/:id" element={<HrEmployeePage />} />
                <Route path="documents" element={<HrDocumentsPage />} />
                <Route path="documents/:employeeId" element={<HrEmployeeDocumentsPage />} />
                <Route
                  path="documents/:employeeId/:documentKey"
                  element={<HrEmployeeDocumentPage />}
                />
                {/* Раздел переехал в «Администрирование»: старые ссылки продолжают открываться. */}
                <Route
                  path="access"
                  element={
                    <Navigate to={AppRoutes.ADMINISTRATION_ACCESS} replace />
                  }
                />
                <Route path="orders" element={<HrOrdersPage />} />
                <Route path="orders/:orderKey" element={<HrOrderPage />} />
                <Route path="timesheet" element={<HrTimesheetPage />} />
                <Route path="staffing" element={<HrStaffingPage />} />
              </Route>
              <Route path="tasks" element={<TasksModulePage />} />
              <Route path="chat" element={<ChatModulePage />} />
              <Route
                path="administration"
                element={<AdministrationLayoutPage />}
              >
                <Route index element={<AdministrationHomePage />} />
                <Route element={<AdminTabsLayout />}>
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="roles" element={<AdminRolesPage />} />
                  <Route path="access" element={<AdminAccessPage />} />
                </Route>
              </Route>
              {renderCorrespondenceRoutes()}
              <Route path="*" element={<PlaceholderPage />} />
            </Route>
          </Route>

          {/* fallback для всех остальных */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
