import { HrHeader, OrdersRegistry } from "@widgets/Hr";

export const HrOrdersPage: React.FC = () => {
  return (
    <div>
      <HrHeader title="Приказы" />
      <OrdersRegistry />
    </div>
  );
};
