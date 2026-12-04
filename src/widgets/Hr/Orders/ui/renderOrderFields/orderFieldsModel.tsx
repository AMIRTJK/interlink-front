import { Avatar } from '@shared/ui';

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

export const mapOrderUsers = (data: unknown): IOrderUserOption[] => {
  const d = data as any;
  const raw = (d?.data?.data || d?.data || d || []) as any[];
  if (!Array.isArray(raw)) return [];
  return raw.map((u: any) => {
    const name =
      `${u.last_name || ''} ${u.first_name || ''} ${u.middle_name || ''}`.trim() ||
      u.full_name ||
      'Без имени';
    const parts = name.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : (parts[0]?.slice(0, 2) || '').toUpperCase();
    return {
      id: u.id,
      name,
      orgId: u.organization_id || u.organization?.id,
      photo: u.photo_url || u.photo_path || u.avatar || u.photo || null,
      initials,
    };
  });
};

export interface IOrderFieldsProps {
  state: any;
  methods: any;
  orgs: any[];
  employees: IOrderUserOption[];
  employeesLoading: boolean;
  onEmployeeSearch: (q: string) => void;
  executors: IOrderUserOption[];
  executorsLoading: boolean;
  onExecutorSearch: (q: string) => void;
}

export const OrderUserOptionLabel = ({
  user,
  size = 'md',
}: {
  user?: IOrderUserOption;
  size?: 'sm' | 'md';
}) => {
  if (!user) return null;
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Avatar
        colleague={{
          id: user.id,
          name: user.name,
          photo: user.photo,
          initials: user.initials,
        }}
        className={size === 'sm' ? 'w-5 h-5 text-[9px]' : 'w-6 h-6 text-[10px]'}
        allowPreview={true}
      />
      <span className="truncate">{user.name}</span>
    </div>
  );
};

export const SectionTitle = ({ num, title }: { num: number; title: string }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-6 h-6 rounded-full bg-[#1E3A5F] dark:bg-th-accent-600 text-white flex items-center justify-center text-xs font-bold shrink-0">{num}</div>
    <div className="w-0.5 h-4 bg-slate-200 dark:bg-th-high" />
    <span className="font-bold text-[#1E3A5F] dark:text-slate-100 text-[13px] tracking-wide uppercase">{title}</span>
  </div>
);
