import { OrderRequisitesCard } from './renderOrderFields/OrderRequisitesCard';
import { OrderDocumentCard } from './renderOrderFields/OrderDocumentCard';
import { OrderExecutorCard } from './renderOrderFields/OrderExecutorCard';
import type { IOrderFieldsProps } from './renderOrderFields/orderFieldsModel';

export const renderOrderFields = ({
  state,
  methods,
  orgs = [],
  employees = [],
  employeesLoading = false,
  onEmployeeSearch,
  executors = [],
  executorsLoading = false,
  onExecutorSearch,
}: IOrderFieldsProps) => (
  <div className="flex flex-col gap-6 w-full">
    <OrderRequisitesCard
      state={state}
      orgs={orgs}
      employees={employees}
      employeesLoading={employeesLoading}
      onEmployeeSearch={onEmployeeSearch}
    />

    <div className="flex flex-col lg:flex-row gap-6">
      <OrderDocumentCard state={state} methods={methods} />
      <OrderExecutorCard
        state={state}
        methods={methods}
        executors={executors}
        executorsLoading={executorsLoading}
        onExecutorSearch={onExecutorSearch}
      />
    </div>
  </div>
);
