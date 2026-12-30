import { AppRoutes } from "@shared/config";

export const getFolderPath = (employeeId: number) =>
  AppRoutes.HR_EMPLOYEE_DOCUMENTS.replace(":employeeId", String(employeeId));

export const getDocumentPath = (employeeId: number, documentKey: string) =>
  AppRoutes.HR_EMPLOYEE_DOCUMENT.replace(":employeeId", String(employeeId)).replace(
    ":documentKey",
    documentKey,
  );
