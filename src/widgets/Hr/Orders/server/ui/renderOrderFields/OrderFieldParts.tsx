import { Avatar } from '@shared/ui';
import type { IOrderUserOption } from './orderFieldsModel';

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
