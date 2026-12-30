import { useState } from 'react';
import { Select, DatePicker } from 'antd';
import dayjs from 'dayjs';
import { ORDER_TYPES } from '../../model';
import { OrderUserOptionLabel, SectionTitle } from './OrderFieldParts';
import {
  inputCls,
  labelCls,
  selectStyle,
  type IOrderOrgOption,
  type IOrderUserOption,
} from './orderFieldsModel';
import { ORDER_DATE_FORMAT } from '../../../orderPayload';
import type { TOrderFormState } from '../useOrderForm';

interface IProps {
  state: TOrderFormState;
  orgs: IOrderOrgOption[];
  employees: IOrderUserOption[];
  employeesLoading: boolean;
  onEmployeeSearch: (q: string) => void;
}

export const OrderRequisitesCard = ({
  state,
  orgs,
  employees,
  employeesLoading,
  onEmployeeSearch,
}: IProps) => {
  const [cachedEmployee, setCachedEmployee] = useState<IOrderUserOption | null>(null);
  const matchedEmployee = employees.find((u) => u.id === state.employeeId) ?? null;

  if (
    matchedEmployee &&
    (cachedEmployee?.id !== matchedEmployee.id ||
      cachedEmployee.name !== matchedEmployee.name ||
      cachedEmployee.photo !== matchedEmployee.photo)
  ) {
    setCachedEmployee(matchedEmployee);
  }

  return (
    <div className="ui-glass bg-white rounded-2xl p-6 shadow-sm border border-slate-100 dark:bg-th-raised dark:border-th-high">
      <SectionTitle num={1} title="РЕКВИЗИТЫ ПРИКАЗА" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <label className={labelCls}>ОРГАНИЗАЦИЯ *</label>
          <Select
            value={state.organizationId || undefined}
            onChange={(val) => {
              state.setOrganizationId(val);
              state.setEmployeeId(null);
              setCachedEmployee(null);
              onEmployeeSearch('');
            }}
            placeholder="Выберите организацию"
            style={selectStyle}
            options={orgs.map((o) => ({ value: o.id, label: o.name }))}
            showSearch
            filterOption={(input, option) =>
              (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
            }
          />
        </div>
        <div>
          <label className={labelCls}>ТИП ПРИКАЗА *</label>
          <Select
            value={state.orderType || undefined}
            onChange={(val) => state.setOrderType(val)}
            placeholder="Выберите тип приказа"
            style={selectStyle}
            options={ORDER_TYPES.map((t) => ({ value: t, label: t }))}
          />
        </div>
        <div>
          <label className={labelCls}>НОМЕР ПРИКАЗА *</label>
          <input
            type="text"
            value={state.orderNum}
            onChange={(e) => state.setOrderNum(e.target.value)}
            placeholder="ПР-2026-001"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>ДАТА ПРИКАЗА *</label>
          <DatePicker
            value={state.orderDate ? dayjs(state.orderDate) : null}
            onChange={(date) => state.setOrderDate(date ? date.format(ORDER_DATE_FORMAT) : '')}
            format="DD.MM.YYYY"
            placeholder="Выберите дату"
            style={selectStyle}
            className="w-full!"
          />
        </div>
      </div>
      <div className="mt-4">
        <label className={labelCls}>СОТРУДНИК (КОГО КАСАЕТСЯ) *</label>
        <Select
          value={state.employeeId || undefined}
          onChange={(val) => {
            state.setEmployeeId(val);
            const picked = employees.find((u) => u.id === val) ?? null;
            if (picked) setCachedEmployee(picked);
          }}
          placeholder={state.organizationId ? 'Выберите сотрудника' : 'Сначала выберите организацию'}
          disabled={!state.organizationId}
          style={selectStyle}
          options={employees.map((u) => ({ value: u.id, label: u.name, user: u }))}
          optionRender={(option) => <OrderUserOptionLabel user={option.data.user} />}
          labelRender={(props) => {
            const user =
              employees.find((u) => u.id === props.value) ??
              (cachedEmployee?.id === Number(props.value) ? cachedEmployee : undefined);
            return user ? <OrderUserOptionLabel user={user} size="sm" /> : props.label;
          }}
          showSearch
          filterOption={false}
          onSearch={onEmployeeSearch}
          loading={employeesLoading}
          notFoundContent={employeesLoading ? 'Поиск...' : 'Не найдено'}
        />
      </div>
    </div>
  );
};
