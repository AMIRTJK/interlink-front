import { HrHeader, OrdersWidget } from "@widgets/Hr";

export const HrOrdersPage: React.FC = () => {
  return (
    <div>
      <HrHeader title="Приказы" />
      <OrdersWidget />
    </div>
  );
};
