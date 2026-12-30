import { lazy } from "react";
import type { TWarmupImport } from "@widgets/AuthWelcome";

const loadLayout = () => import("@widgets/layout");
const loadProfilePage = () => import("@pages/modules/profile/ProfilePage");

/** Код экрана, который откроется сразу после входа. */
export const PROFILE_WARMUP_IMPORTS: TWarmupImport[] = [
  loadLayout,
  loadProfilePage,
];

// Lazy-loaded страницы и макеты
export const Auth = lazy(() =>
  import("@pages/Auth/Auth").then((m) => ({ default: m.Auth })),
);

export const AuthWelcomePage = lazy(() =>
  import("@pages/Auth/AuthWelcomePage").then((m) => ({
    default: m.AuthWelcomePage,
  })),
);

export const ProfileLayout = lazy(() =>
  loadLayout().then((m) => ({ default: m.ProfileLayout })),
);

export const MainLayout = lazy(() =>
  loadLayout().then((m) => ({ default: m.MainLayout })),
);

export const ProfilePage = lazy(() =>
  loadProfilePage().then((m) => ({
    default: m.ProfilePage,
  })),
);

export const CalendarPage = lazy(() =>
  import("@pages/modules/profile/CalendarPage").then((m) => ({
    default: m.CalendarPage,
  })),
);

export const AnalyticsPage = lazy(() =>
  import("@pages/modules/profile/AnalyticsPage").then((m) => ({
    default: m.AnalyticsPage,
  })),
);

export const RegistryTable = lazy(() =>
  import("@widgets/RegistryTable").then((m) => ({
    default: m.RegistryTable,
  })),
);

export const NewRegistry = lazy(() =>
  import("@widgets/NewRegistry").then((m) => ({
    default: m.NewRegistry,
  })),
);

export const CorrespondencePage = lazy(() =>
  import("@pages/modules/correspondence/CorrespondencePage").then((m) => ({
    default: m.CorrespondencePage,
  })),
);

export const CreateCorrespondencePage = lazy(() =>
  import("@pages/modules/correspondence/CreateCorrespondencePage").then(
    (m) => ({ default: m.CreateCorrespondencePage }),
  ),
);

export const ShowCorrespondencePage = lazy(() =>
  import("@pages/modules/correspondence/ShowCorrespondencePage").then((m) => ({
    default: m.ShowCorrespondencePage,
  })),
);

export const PlaceholderPage = lazy(() =>
  import("@pages/modules/placeholderpage/PlaceholderPage").then((m) => ({
    default: m.PlaceholderPage,
  })),
);

export const NotFoundPage = lazy(() =>
  import("@shared/ui/NotFoundPage/NotFoundPage").then((m) => ({
    default: m.NotFoundPage,
  })),
);

export const CorrespondenceTableWrapper = lazy(() =>
  import("@widgets/RegistryTable").then((m) => ({
    default: m.CorrespondenceTableWrapper,
  })),
);

export const NewCorrespondenceTableWrapper = lazy(() =>
  import("@widgets/NewRegistry").then((m) => ({
    default: m.NewCorrespondenceTableWrapper,
  })),
);

export const HrLayoutPage = lazy(() =>
  import("@pages/modules/hr/Hr").then((m) => ({ default: m.HrLayoutPage })),
);

export const TasksModulePage = lazy(() =>
  import("@pages/modules/tasks/TasksModulePage").then((m) => ({
    default: m.TasksModulePage,
  })),
);

export const HrEmployeesPage = lazy(() =>
  import("@pages/modules/hr/EmployeesPage").then((m) => ({
    default: m.HrEmployeesPage,
  })),
);

export const HrEmployeePage = lazy(() =>
  import("@pages/modules/hr/EmployeePage").then((m) => ({
    default: m.HrEmployeePage,
  })),
);

export const HrDocumentsPage = lazy(() =>
  import("@pages/modules/hr/DocumentsPage").then((m) => ({
    default: m.HrDocumentsPage,
  })),
);

export const HrEmployeeDocumentsPage = lazy(() =>
  import("@pages/modules/hr/EmployeeDocumentsPage").then((m) => ({
    default: m.HrEmployeeDocumentsPage,
  })),
);

export const HrEmployeeDocumentPage = lazy(() =>
  import("@pages/modules/hr/EmployeeDocumentPage").then((m) => ({
    default: m.HrEmployeeDocumentPage,
  })),
);

export const HrOrdersPage = lazy(() =>
  import("@pages/modules/hr/OrdersPage").then((m) => ({
    default: m.HrOrdersPage,
  })),
);

export const HrOrderPage = lazy(() =>
  import("@pages/modules/hr/OrderPage").then((m) => ({ default: m.HrOrderPage })),
);

export const HrTimesheetPage = lazy(() =>
  import("@pages/modules/hr/TimesheetPage").then((m) => ({
    default: m.HrTimesheetPage,
  })),
);

export const HrStaffingPage = lazy(() =>
  import("@pages/modules/hr/StaffingPage").then((m) => ({
    default: m.HrStaffingPage,
  })),
);

export const ChatModulePage = lazy(() =>
  import("@pages/modules/chat/ChatModulePage").then((m) => ({
    default: m.ChatModulePage,
  })),
);

export const AdministrationLayoutPage = lazy(() =>
  import("@pages/modules/administration/Administration").then((m) => ({
    default: m.AdministrationLayoutPage,
  })),
);

export const AdministrationHomePage = lazy(() =>
  import("@pages/modules/administration/AdministrationHomePage").then((m) => ({
    default: m.AdministrationHomePage,
  })),
);

export const AdminUsersPage = lazy(() =>
  import("@pages/modules/administration/AdminUsersPage").then((m) => ({
    default: m.AdminUsersPage,
  })),
);

export const AdminRolesPage = lazy(() =>
  import("@pages/modules/administration/AdminRolesPage").then((m) => ({
    default: m.AdminRolesPage,
  })),
);

export const AdminAccessPage = lazy(() =>
  import("@pages/modules/administration/AdminAccessPage").then((m) => ({
    default: m.AdminAccessPage,
  })),
);

export const AdminTabsLayout = lazy(() =>
  import("@widgets/Administration").then((m) => ({
    default: m.AdminTabsLayout,
  })),
);
