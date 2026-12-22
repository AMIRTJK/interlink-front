import React from "react";
import { AlertTriangle } from "lucide-react";
import { If } from "@shared/ui";
import { EmployeeFormFields } from "../EmployeeFormFields";
import type { IPassportSides } from "../PassportUploadStep";
import { resolveEmployeePhotoUrl } from "../../lib";
import type { IEmployeeFormValues, TEmployeeFormChange } from "../../formValues";
import type { IAdminUser } from "@entities/hr";

interface IProps {
  isEdit: boolean;
  canProceed: boolean;
  passport: IPassportSides;
  onShowPassportStep: () => void;
  values: IEmployeeFormValues;
  errors: Record<string, string>;
  onChange: TEmployeeFormChange;
  employee?: IAdminUser | null;
}

export function EmployeeFormStepContainer({
  isEdit,
  canProceed,
  passport,
  onShowPassportStep,
  values,
  errors,
  onChange,
  employee,
}: IProps) {
  return (
    <>
      <If is={!isEdit}>
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
          <AlertTriangle
            size={16}
            className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5"
          />
          <div>
            <span className="font-semibold block mb-0.5">Внимание!</span>
            OCR-сканирование паспорта не гарантирует 100% точность
            автозаполнения. Перед созданием сотрудника обязательно проверьте и
            скорректируйте распознанные данные.
          </div>
        </div>
      </If>

      <If is={!isEdit && canProceed}>
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-th-raised/50 border border-gray-100 dark:border-th-raised">
          <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 mr-1">
            Паспорт:
          </span>
          <If is={!!passport.front}>
            <img
              decoding="async"
              src={passport.front?.previewUrl}
              alt="Лицевая"
              className="h-12 w-16 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-th-high"
            />
          </If>
          <If is={!!passport.back}>
            <img
              decoding="async"
              src={passport.back?.previewUrl}
              alt="Обратная"
              className="h-12 w-16 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-th-high"
            />
          </If>
          <button
            type="button"
            onClick={onShowPassportStep}
            className="ml-auto text-xs font-medium text-th-accent-600 dark:text-th-accent-400 hover:underline cursor-pointer"
          >
            Изменить
          </button>
        </div>
      </If>

      <EmployeeFormFields
        values={values}
        errors={errors}
        handleChange={onChange}
        organizationId={values.organization_id}
        isEdit={isEdit}
        initialPhoto={resolveEmployeePhotoUrl(employee) || undefined}
      />
    </>
  );
}
