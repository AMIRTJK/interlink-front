import { T } from "../../theme/tokens";
import type { UserFormData } from "./addUserModalModel";
import { AddUserPersonalColumn } from "./AddUserPersonalColumn";
import { AddUserWorkColumn } from "./AddUserWorkColumn";

interface IProps {
  formData: UserFormData;
  setField: (key: keyof UserFormData, val: string) => void;
  isAutofilled: boolean;
  departments: { id: number; name: string }[];
  allRoleNames: string[];
  supervisorOptions: string[];
}

export function AddUserFormFields({
  formData,
  setField,
  isAutofilled,
  departments,
  allRoleNames,
  supervisorOptions,
}: IProps) {
  return (
    <div style={{ animation: "fieldsSlideDown 220ms ease-out forwards" }}>
      <div style={{ height: 1, background: T.border, margin: "0 0 20px" }} />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
      >
        <AddUserPersonalColumn
          formData={formData}
          setField={setField}
          isAutofilled={isAutofilled}
        />
        <AddUserWorkColumn
          formData={formData}
          setField={setField}
          isAutofilled={isAutofilled}
          departments={departments}
          allRoleNames={allRoleNames}
          supervisorOptions={supervisorOptions}
        />
      </div>
    </div>
  );
}
