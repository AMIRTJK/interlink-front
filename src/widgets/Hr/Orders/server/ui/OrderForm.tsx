import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { ApiRoutes } from '@shared/api';
import { toast, useDebouncedCallback, useGetQuery } from '@shared/lib';
import type { IAdminUser, ICreateOrderDTO, IOrganizationShort, TListResponse } from '@entities/hr';
import { IOrderRecord } from '../model';
import { buildOrderPayload } from '../../orderPayload';
import { useOrderForm } from './useOrderForm';
import { renderOrderFields } from './renderOrderFields';
import { mapOrderUsers } from './renderOrderFields/orderFieldsModel';

export interface IOrderFormProps {
  initialRecord: IOrderRecord | null;
  orderCounter: number;
  title?: string;
  onClose: () => void;
  onSave: (payload: ICreateOrderDTO, files: File[]) => void;
}

export const OrderForm = ({
  initialRecord,
  orderCounter,
  title,
  onClose,
  onSave,
}: IOrderFormProps) => {
  const { state, methods } = useOrderForm(initialRecord, orderCounter);

  useEffect(() => {
    const currentCount = Number(document.body.getAttribute('data-modal-count') || 0);
    if (currentCount === 0) {
      document.body.style.overflow = 'hidden';
    }
    document.body.setAttribute('data-modal-count', String(currentCount + 1));
    return () => {
      const nextCount = Number(document.body.getAttribute('data-modal-count') || 1) - 1;
      document.body.setAttribute('data-modal-count', String(nextCount));
      if (nextCount <= 0) {
        document.body.style.overflow = '';
        document.body.removeAttribute('data-modal-count');
      }
    };
  }, []);

  const [employeeSearch, setEmployeeSearch] = useState('');
  const [executorSearch, setExecutorSearch] = useState('');

  const handleEmployeeSearch = useDebouncedCallback((q: unknown) => {
    setEmployeeSearch(String(q ?? '').trim());
  }, 300);

  const handleExecutorSearch = useDebouncedCallback((q: unknown) => {
    setExecutorSearch(String(q ?? '').trim());
  }, 300);

  const employeeParams = useMemo(
    () => ({
      ...(employeeSearch ? { search: employeeSearch } : {}),
      ...(state.organizationId ? { organization_id: state.organizationId } : {}),
      per_page: 50,
    }),
    [employeeSearch, state.organizationId],
  );

  const executorParams = useMemo(
    () => ({
      ...(executorSearch ? { search: executorSearch } : {}),
      per_page: 50,
    }),
    [executorSearch],
  );

  const { data: employeesData, isFetching: employeesLoading } = useGetQuery<
    Record<string, unknown>,
    TListResponse<IAdminUser>
  >({
    url: ApiRoutes.GET_USERS,
    params: employeeParams,
    useToken: true,
    options: {
      keepPreviousData: true,
      enabled: Boolean(state.organizationId),
    },
  });

  const { data: executorsData, isFetching: executorsLoading } = useGetQuery<
    Record<string, unknown>,
    TListResponse<IAdminUser>
  >({
    url: ApiRoutes.GET_USERS,
    params: executorParams,
    useToken: true,
    options: {
      keepPreviousData: true,
    },
  });

  const { data: orgsData } = useGetQuery<undefined, TListResponse<IOrganizationShort>>({
    url: ApiRoutes.GET_ORGANIZATIONS,
    useToken: true,
  });

  const employees = useMemo(() => mapOrderUsers(employeesData), [employeesData]);
  const executors = useMemo(() => mapOrderUsers(executorsData), [executorsData]);

  const orgs = useMemo(() => {
    const raw = (orgsData?.data?.data || orgsData?.data || orgsData || []) as IOrganizationShort[];
    return raw.map((o) => ({
      id: o.id,
      name: o.name,
    }));
  }, [orgsData]);

  const handleSave = () => {
    const { payload, error } = buildOrderPayload({
      organizationId: state.organizationId,
      employeeId: state.employeeId,
      executorId: state.executorId,
      type: state.orderType,
      number: state.orderNum.trim() || state.orderNumber,
      date: state.orderDate,
      basis: state.additionalBasis,
      points: state.orderPoints.map((p) => p.value),
      ministerName: state.ministerName,
      ministerSigned: state.ministerSigned,
      executorSigned: initialRecord?.executorSigned ?? false,
      status: state.orderStatus,
    });

    if (error !== null) {
      toast.error(`Проверьте форму: ${error}`);
      return;
    }

    onSave(payload, state.attachments.map((a) => a.file));
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col overflow-hidden bg-gradient-to-br from-slate-100 to-th-accent-50 dark:from-th-deep dark:to-th-base">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 ui-glass bg-white border-b border-slate-200/70 shadow-sm z-10 shrink-0 animate-in slide-in-from-top-4 duration-300 dark:bg-th-raised dark:border-th-high">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer dark:text-slate-300 dark:hover:bg-th-high dark:hover:text-white"
        >
          <ArrowLeft size={16} />
          <span>Назад</span>
        </button>
        <h1 className="text-base font-semibold text-gray-900 dark:text-slate-100">
          {title ?? 'Новый приказ'}
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152a45] dark:bg-th-accent-600 dark:hover:bg-th-accent-700 text-white text-sm font-medium hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
          >
            <Check size={16} />
            <span>Сохранить</span>
          </button>
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="max-w-5xl w-full mx-auto p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {renderOrderFields({
              state,
              methods,
              orgs,
              employees,
              employeesLoading,
              onEmployeeSearch: handleEmployeeSearch,
              executors,
              executorsLoading,
              onExecutorSearch: handleExecutorSearch,
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
