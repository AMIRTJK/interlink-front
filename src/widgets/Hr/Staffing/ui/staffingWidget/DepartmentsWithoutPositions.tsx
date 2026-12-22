import { Pencil, Trash2 } from 'lucide-react';
import { Tooltip } from '@shared/ui';
import type { IStaffingDepartment, ISubOrganization } from '../../model';

interface IProps {
  departments: IStaffingDepartment[];
  organizations: ISubOrganization[];
  onAddPosition: (orgId: number, deptId: number) => void;
  onEditDept: (dept: IStaffingDepartment) => void;
  onDeleteDept: (deptId: number) => void;
}

/**
 * Отдел связан с организацией только через свои должности, поэтому пустые
 * отделы показываем отдельно: приписать их к организации по данным нельзя.
 */
export const DepartmentsWithoutPositions = ({
  departments,
  organizations,
  onAddPosition,
  onEditDept,
  onDeleteDept,
}: IProps) => (
  <section className="ui-glass rounded-2xl border shadow-sm p-4 bg-white dark:bg-th-raised/80 border-gray-100 dark:border-th-high/60">
    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
      Отделы без должностей
    </h3>
    <p className="text-xs mt-0.5 mb-3 text-gray-500 dark:text-gray-400">
      Отдел появится в организации после добавления первой должности
    </p>
    <ul className="space-y-2">
      {departments.map((dept) => (
        <li
          key={dept.id}
          className="ui-glass-soft flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-th-high/50"
        >
          <span className="flex-1 min-w-[140px] text-sm font-medium text-gray-800 dark:text-gray-200">
            {dept.name}
          </span>
          <select
            value=""
            onChange={(e) => onAddPosition(Number(e.target.value), dept.id)}
            aria-label={`Добавить должность в отдел «${dept.name}»`}
            className="max-w-full px-3 py-1.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 bg-white dark:bg-th-raised border-gray-200 dark:border-th-high text-gray-700 dark:text-gray-200"
          >
            <option value="" disabled>
              Добавить должность в…
            </option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
          <Tooltip title="Редактировать отдел">
            <button
              type="button"
              onClick={() => onEditDept(dept)}
              aria-label="Редактировать отдел"
              className="p-1.5 rounded-xl transition-colors text-gray-400 hover:bg-gray-100 hover:text-th-accent-600 dark:hover:bg-th-high dark:hover:text-th-accent-400"
            >
              <Pencil size={12} />
            </button>
          </Tooltip>
          <Tooltip title="Удалить отдел">
            <button
              type="button"
              onClick={() => onDeleteDept(dept.id)}
              aria-label="Удалить отдел"
              className="p-1.5 rounded-xl transition-colors text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-th-high dark:hover:text-red-400"
            >
              <Trash2 size={12} />
            </button>
          </Tooltip>
        </li>
      ))}
    </ul>
  </section>
);
