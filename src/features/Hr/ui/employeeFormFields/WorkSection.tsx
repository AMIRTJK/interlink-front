import { useMemo } from "react";
import { Briefcase } from "lucide-react";
import type { IAdminUser } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { If, NoBackendNote } from "@shared/ui";
import { isHiredBeforeBirth, transformDeps, transformOrgs, transformRoles } from "../../lib";
import { collectPositions } from "../../positions";
import { useFormUsers } from "../../useFormUsers";
import { FormItem, SectionTitle, SegmentControl } from "../inputs";
import { CustomDatePicker } from "../CustomDatePicker";
import { CustomSelect } from "../CustomSelect";
import { MultiSelect } from "../MultiSelect";
import { PositionInput } from "../PositionInput";
import { getStatusOptions, type ISectionProps } from "./model";
import { PendingFieldNote } from "./PendingFieldNote";

interface IProps extends ISectionProps {
  /** Сотрудник, с которым открыли форму: при редактировании и дублировании. */
  employee?: IAdminUser | null;
}

export const WorkSection = ({ values, errors, onChange, employee }: IProps) => {
  const organizationId = values.organization_id;
  const { data: orgRes } = useGetQuery({ url: ApiRoutes.GET_ORGANIZATIONS, method: "GET", options: { staleTime: 300000 } });
  const { data: roleRes } = useGetQuery({ url: ApiRoutes.GET_ROLES, method: "GET", options: { staleTime: 300000 } });
  const { data: deptRes } = useGetQuery({
    url: ApiRoutes.GET_DEPARTMENTS,
    method: "GET",
    params: { organization_id: organizationId },
    options: { enabled: !!organizationId, staleTime: 300000 },
  });
  const users = useFormUsers();

  const organizations = useMemo(() => transformOrgs(orgRes), [orgRes]);
  const roles = useMemo(() => transformRoles(roleRes), [roleRes]);
  const departments = useMemo(() => transformDeps(deptRes), [deptRes]);
  const supervisors = useMemo(
    () =>
      users.map((u) => ({
        value: String(u.id),
        label: [u.last_name, u.first_name].filter(Boolean).join(" "),
      })),
    [users],
  );
  const positions = useMemo(() => collectPositions(users), [users]);

  const statusOptions = getStatusOptions(employee?.hr_status || employee?.status);

  return (
    <section>
      <SectionTitle icon={<Briefcase size={13} />}>Рабочие данные</SectionTitle>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-3">
        <FormItem label="Организация" error={errors.organization_id} required>
          <CustomSelect options={organizations} placeholder="Выберите организацию" value={values.organization_id} onChange={(v) => onChange("organization_id", v)} hasError={!!errors.organization_id} />
        </FormItem>
        <FormItem label="Отдел" error={errors.department_ids} required>
          <MultiSelect options={departments} disabled={!organizationId} placeholder={organizationId ? "Выберите отделы" : "Сначала организацию"} value={values.department_ids} onChange={(v) => onChange("department_ids", v)} hasError={!!errors.department_ids} />
        </FormItem>
        <FormItem label="Должность" error={errors.position} required>
          <PositionInput positions={positions} value={values.position} onChange={(v) => onChange("position", v)} hasError={!!errors.position} />
        </FormItem>
        <FormItem label="Руководитель" error={errors.supervisor_id}>
          <CustomSelect options={supervisors} placeholder="Выберите руководитель" allowClear value={values.supervisor_id} onChange={(v) => onChange("supervisor_id", v)} hasError={!!errors.supervisor_id} />
        </FormItem>
        <FormItem
          label="Дата приёма"
          error={errors.hire_date}
          note={employee?.hire_date ? undefined : <PendingFieldNote />}
        >
          <CustomDatePicker allowClear emptyView="calendar" value={values.hire_date} onChange={(v) => onChange("hire_date", v || undefined)} hasError={!!errors.hire_date} />
          <If is={isHiredBeforeBirth(values)}>
            <span role="status" className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              Дата приёма раньше даты рождения — проверьте
            </span>
          </If>
        </FormItem>
        <FormItem label="Роли" error={errors.roles} required>
          <MultiSelect options={roles} placeholder="Выберите роли" value={values.roles} onChange={(v) => onChange("roles", v)} hasError={!!errors.roles} />
        </FormItem>
        <div className="sm:col-span-2 lg:col-span-3">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-xs font-medium text-gray-600 dark:text-slate-400">Статус</p>
            <If is={statusOptions.some((option) => option.disabledHint)}>
              <NoBackendNote isCompact className="shrink whitespace-normal">
                Пунктирные статусы ждут бэкенд
              </NoBackendNote>
            </If>
          </div>
          <SegmentControl options={statusOptions} value={values.hr_status || "active"} onChange={(v) => onChange("hr_status", v)} />
        </div>
      </div>
    </section>
  );
};
