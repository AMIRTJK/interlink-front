import React from 'react';
import { IStaffingDepartment } from '../../../model';
import { getOccupancyColor } from '../../../lib';
import { If } from '@shared/ui/If';

interface IProps {
  dept: IStaffingDepartment;
  cardW: number;
  dark: boolean;
}

export function OrgTreeDeptPositions({ dept, cardW, dark }: IProps): React.ReactElement {
  return (
    <div
      className="rounded-xl border shadow-sm p-2 space-y-1"
      style={{
        width: cardW,
        borderColor: dark ? 'var(--th-dark-high)' : '#e2e8f0',
        backgroundColor: dark ? 'var(--th-dark-raised)' : '#f8fafc',
      }}
    >
      {dept.positions.slice(0, 5).map((pos) => {
        const pp = pos.slots > 0 ? Math.round((pos.occupied / pos.slots) * 100) : 0;
        const pc = getOccupancyColor(pp);
        return (
          <div
            key={pos.id}
            className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg ${
              dark ? 'bg-th-raised' : 'bg-white'
            }`}
          >
            <div
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                pp >= 100
                  ? 'bg-emerald-400'
                  : pp >= 60
                  ? 'bg-th-accent-400'
                  : pp >= 30
                  ? 'bg-amber-400'
                  : 'bg-rose-400'
              }`}
            />
            <p
              className={`text-[9px] font-medium flex-1 truncate ${
                dark ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              {pos.name}
            </p>
            <span className={`text-[8px] font-bold ${dark ? pc.darkText : pc.text}`}>
              {pp}%
            </span>
          </div>
        );
      })}
      <If is={dept.positions.length > 5}>
        <p
          className={`text-[9px] text-center ${dark ? 'text-gray-600' : 'text-gray-400'}`}
        >
          +{dept.positions.length - 5} ещё
        </p>
      </If>
    </div>
  );
}
