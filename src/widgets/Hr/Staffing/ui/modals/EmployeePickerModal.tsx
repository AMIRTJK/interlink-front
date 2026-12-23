import React, { useState, useMemo } from 'react';
import { X, Search, Users } from 'lucide-react';
import type { TListResponse } from '@entities/hr';
import { IEmployee, IStaffingUserApi, resolvePhotoUrl } from '../../model';
import { If } from '@shared/ui/If';
import { useBodyScrollLock } from './lib/useBodyScrollLock';
import { ApiRoutes } from '@shared/api';
import { useGetQuery } from '@shared/lib';
import { EmployeePickerRow } from './employeePickerModal/EmployeePickerRow';
import { EmployeePickerSkeleton } from './employeePickerModal/EmployeePickerSkeleton';
import { EmployeePickerPagination } from './employeePickerModal/EmployeePickerPagination';
import { Tooltip } from "@shared/ui";

export interface IEmployeePickerModalProps {
  employees: IEmployee[];
  selectedId: number | null;
  onSelect: (emp: IEmployee) => void;
  onClose: () => void;
  title?: string;
  dark?: boolean;
}

export const EmployeePickerModal = ({
  employees,
  selectedId,
  onSelect,
  onClose,
  title = 'Выбор сотрудника',
  dark = false,
}: IEmployeePickerModalProps) => {
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [page, setPage] = useState(1);

  useBodyScrollLock();

  const queryParams = useMemo(() => {
    const p: Record<string, unknown> = { page, per_page: 15 };
    if (activeSearch.trim()) p.search = activeSearch.trim();
    return p;
  }, [page, activeSearch]);

  const { data: searchRes, isLoading: isSearchLoading } = useGetQuery<
    Record<string, unknown>,
    TListResponse<IStaffingUserApi>
  >({
    url: ApiRoutes.GET_USERS,
    method: 'GET',
    params: queryParams,
    useToken: true,
  });

  const serverEmployees = useMemo<IEmployee[]>(() => {
    const raw = (searchRes?.data?.data || searchRes?.data || searchRes || []) as IStaffingUserApi[];
    if (!Array.isArray(raw)) return [];
    return raw.map((u) => ({
      id: u.id,
      firstName: u.first_name || '',
      lastName: u.last_name || '',
      patronymic: u.middle_name || '',
      position: u.position || '—',
      department: u.departments?.[0]?.name || '—',
      status: u.hr_status || 'active',
      email: u.corporate_email || u.email || '',
      phone: u.corporate_phone || u.phone || '',
      salary: u.salary ? Number(u.salary) : 0,
      avatarColor: '#6366f1',
      avatarInitials: `${u.last_name?.[0] || ''}${u.first_name?.[0] || ''}`.toUpperCase() || '??',
      avatarPhoto: u.photo_url || resolvePhotoUrl(u.photo_path),
      rating: u.rating || 0,
    }));
  }, [searchRes]);

  const paginationMeta = useMemo(() => {
    const pData = searchRes?.data;
    return {
      currentPage: pData?.current_page ?? page,
      lastPage: pData?.last_page ?? 1,
      total: pData?.total ?? 0,
    };
  }, [searchRes, page]);

  const isLoading = isSearchLoading;
  const displayEmployees = serverEmployees.length > 0 || activeSearch ? serverEmployees : employees;

  const handleSearchSubmit = () => {
    const term = search.trim();
    setPage(1);
    setActiveSearch(term);
  };

  const handleClear = () => {
    setSearch('');
    setPage(1);
    setActiveSearch('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  const cardBg = dark ? 'bg-th-base' : 'bg-white';
  const headerBorder = dark ? 'border-th-high/60' : 'border-gray-100';
  const inputBg = dark
    ? 'bg-th-raised border-th-high text-gray-100 placeholder:text-gray-600'
    : 'bg-gray-50 border-gray-200 text-gray-700 placeholder:text-gray-400';
  const rowHover = dark ? 'hover:bg-th-raised' : 'hover:bg-gray-50';
  const nameText = dark ? 'text-gray-100' : 'text-gray-800';
  const subText = dark ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        className={`relative ui-glass-overlay ${cardBg} rounded-3xl shadow-2xl w-full max-w-md z-[71] flex flex-col overflow-hidden h-[500px] max-h-[82vh]`}
      >
        <div className={`px-5 py-4 border-b ${headerBorder} shrink-0`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className={`p-1.5 rounded-xl transition-colors ${
                dark ? 'hover:bg-th-raised text-gray-400' : 'hover:bg-gray-100 text-gray-400'
              }`}
            >
              <X size={16} />
            </button>
          </div>
          <div className="relative">
            <Search
              size={14}
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                dark ? 'text-gray-500' : 'text-gray-400'
              }`}
            />
            <input
              autoFocus
              type="text"
              placeholder="Имя, должность..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`w-full pl-9 ${search ? 'pr-16' : 'pr-3'} py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 transition-all ${inputBg}`}
            />
            <If is={!!search}>
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <Tooltip title="Искать">
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="p-1 rounded-lg text-th-accent-500 hover:bg-th-accent-50 dark:hover:bg-th-accent-950/30 transition-colors cursor-pointer"
                    aria-label="Искать"
                  >
                    <Search size={14} />
                  </button>
                </Tooltip>
                <Tooltip title="Очистить">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    aria-label="Очистить"
                  >
                    <X size={14} />
                  </button>
                </Tooltip>
              </div>
            </If>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 [scrollbar-gutter:stable]">
          <If is={isLoading}>
            <EmployeePickerSkeleton dark={dark} />
          </If>
          <If is={!isLoading && displayEmployees.length === 0}>
            <div className={`flex flex-col items-center justify-center py-10 ${subText}`}>
              <Users size={28} className="mb-2 opacity-40" />
              <p className="text-sm">Не найдено</p>
            </div>
          </If>
          <If is={!isLoading}>
            {displayEmployees.map((emp) => (
              <EmployeePickerRow
                key={emp.id}
                emp={emp}
                isSelected={emp.id === selectedId}
                onSelect={() => {
                  onSelect(emp);
                  onClose();
                }}
                dark={dark}
                rowHover={rowHover}
                nameText={nameText}
                subText={subText}
              />
            ))}
          </If>
        </div>
        <div className={`px-4 py-3 border-t ${headerBorder} shrink-0 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <EmployeePickerPagination
              paginationMeta={paginationMeta}
              isSearchLoading={isSearchLoading}
              setPage={setPage}
            />
          </div>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
              dark
                ? 'border-th-high text-gray-300 hover:bg-th-raised'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};
