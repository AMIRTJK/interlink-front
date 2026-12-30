import type { IAdminUser, TListResponse } from '@entities/hr';
import { getInitials } from '@shared/lib';
import type { TOrderFormMethods, TOrderFormState } from '../useOrderForm';

export const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/10 focus:border-[#1E3A5F] focus:bg-white text-gray-800 placeholder:text-slate-400 transition-all dark:border-th-high dark:bg-th-base dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-th-deep dark:focus:border-th-accent-500 dark:focus:ring-th-accent-500/20";

export const labelCls =
  "block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 dark:text-slate-400";

export const selectStyle = { width: '100%', height: 42 };

export interface IOrderUserOption {
  id: number;
  name: string;
  orgId?: number;
  photo?: string | null;
  initials?: string;
}

export interface IOrderOrgOption {
  id: number;
  name: string;
}

export const mapOrderUsers = (
  data: TListResponse<IAdminUser> | undefined,
): IOrderUserOption[] => {
  const raw = (data?.data?.data || data?.data || data || []) as IAdminUser[];
  if (!Array.isArray(raw)) return [];
  return raw.map((u) => {
    const name =
      `${u.last_name || ''} ${u.first_name || ''} ${u.middle_name || ''}`.trim() ||
      u.full_name ||
      'Без имени';
    return {
      id: u.id,
      name,
      orgId: u.organization_id || u.organization?.id,
      photo: u.photo_url || u.photo_path || u.avatar || u.photo || null,
      initials: getInitials(name, { singleWordLetters: 2 }),
    };
  });
};

export interface IOrderFieldsProps {
  state: TOrderFormState;
  methods: TOrderFormMethods;
  orgs: IOrderOrgOption[];
  employees: IOrderUserOption[];
  employeesLoading: boolean;
  onEmployeeSearch: (q: string) => void;
  executors: IOrderUserOption[];
  executorsLoading: boolean;
  onExecutorSearch: (q: string) => void;
}
