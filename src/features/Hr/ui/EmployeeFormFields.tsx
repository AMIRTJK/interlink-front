import type { IAdminUser } from "@entities/hr";
import { resolveEmployeePhotoUrl } from "../lib";
import { PhotoUploadField } from "./PhotoUploadField";
import { AuthSection } from "./employeeFormFields/AuthSection";
import { ContactsSection } from "./employeeFormFields/ContactsSection";
import { DocumentsSection } from "./employeeFormFields/DocumentsSection";
import { FinanceSection } from "./employeeFormFields/FinanceSection";
import { PersonalSection } from "./employeeFormFields/PersonalSection";
import { WorkSection } from "./employeeFormFields/WorkSection";
import type { ISectionProps } from "./employeeFormFields/model";

interface IProps extends ISectionProps {
  isEdit: boolean;
  employee?: IAdminUser | null;
}

export const EmployeeFormFields = ({ values, errors, onChange, isEdit, employee }: IProps) => {
  const section = { values, errors, onChange };

  return (
    <div className="space-y-4">
      <PhotoUploadField
        initialUrl={resolveEmployeePhotoUrl(employee) || undefined}
        onChange={(file) => onChange("photo", file)}
      />
      <PersonalSection {...section} />
      <DocumentsSection {...section} />
      <WorkSection {...section} employee={employee} />
      <ContactsSection {...section} />
      <FinanceSection {...section} employee={employee} />
      <AuthSection {...section} isEdit={isEdit} />
    </div>
  );
};
