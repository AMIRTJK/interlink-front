/** Значения формы сотрудника: id справочников хранятся строками, как в полях выбора. */
export interface IEmployeeFormValues {
  last_name?: string;
  first_name?: string;
  middle_name?: string;
  birth_date?: string;
  gender?: string;
  bio?: string;
  passport_series?: string;
  passport_number?: string;
  inn?: string;
  address?: string;
  organization_id?: string;
  department_ids?: string[];
  position?: string;
  supervisor_id?: string;
  roles?: string[];
  hr_status?: string;
  corporate_email?: string;
  corporate_phone?: string;
  personal_email?: string;
  personal_phone?: string;
  /** Число — из карточки сотрудника, строка — после ввода в поле. */
  salary?: number | string;
  bank_account?: string;
  phone?: string;
  password?: string;
  photo?: File | null;
}

export type TEmployeeFormChange = <K extends keyof IEmployeeFormValues>(
  name: K,
  value: IEmployeeFormValues[K],
) => void;
