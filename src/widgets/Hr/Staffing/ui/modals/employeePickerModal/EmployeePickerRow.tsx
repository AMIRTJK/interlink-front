import { useState } from 'react';
import { Check } from 'lucide-react';
import { IEmployee, resolvePhotoUrl } from '../../../model';
import { MiniAvatar } from '../../components/MiniAvatar';
import { If } from '@shared/ui/If';

interface IEmployeeRowProps {
  emp: IEmployee;
  isSelected: boolean;
  onSelect: () => void;
  dark?: boolean;
  rowHover: string;
  nameText: string;
  subText: string;
}

export const EmployeePickerRow = ({
  emp,
  isSelected,
  onSelect,
  dark,
  rowHover,
  nameText,
  subText,
}: IEmployeeRowProps) => {
  const photo = resolvePhotoUrl(emp.avatarPhoto);
  const [isLoaded, setIsLoaded] = useState(!photo);

  if (!isLoaded) {
    return (
      <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl mb-1 animate-pulse">
        <div
          className={`w-9 h-9 aspect-square rounded-full shrink-0 ${
            dark ? 'bg-th-raised' : 'bg-gray-200'
          }`}
        />
        <div className="flex-1 min-w-0 space-y-2">
          <div
            className={`h-3.5 rounded-md w-3/5 ${
              dark ? 'bg-th-raised' : 'bg-gray-200'
            }`}
          />
          <div
            className={`h-2.5 rounded-md w-2/5 ${
              dark ? 'bg-th-raised/60' : 'bg-gray-200/70'
            }`}
          />
        </div>
        <img
          src={photo}
          alt=""
          className="hidden"
          onLoad={() => setIsLoaded(true)}
          onError={() => setIsLoaded(true)}
        />
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl mb-1 cursor-pointer transition-colors animate-in fade-in duration-150 ${
        isSelected
          ? dark
            ? 'bg-th-accent-900/20 ring-1 ring-th-accent-600/50'
            : 'bg-th-accent-50 ring-1 ring-th-accent-200'
          : rowHover
      }`}
    >
      <MiniAvatar
        photo={emp.avatarPhoto}
        initials={emp.avatarInitials}
        color={emp.avatarColor}
        size="md"
      />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${nameText}`}>
          {emp.lastName} {emp.firstName}
        </p>
        <p className={`text-xs truncate mt-0.5 ${subText}`}>
          {emp.position} · {emp.department}
        </p>
      </div>
      <If is={isSelected}>
        <div className="w-5 h-5 rounded-full bg-th-accent-600 flex items-center justify-center shrink-0">
          <Check size={11} className="text-white" />
        </div>
      </If>
    </div>
  );
};
