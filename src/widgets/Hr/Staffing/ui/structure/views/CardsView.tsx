import type { IStaffToggleProps, IUnitViewProps } from "../model";
import { EmptyRows } from "./EmptyRows";
import { UnitCard } from "./UnitCard";

export const CardsView = ({ rows, ...props }: IUnitViewProps & IStaffToggleProps) => (
  <div
    role="region"
    aria-label="Структура организации карточками"
    className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3"
  >
    {rows.map((unit) => (
      <UnitCard key={unit.id} unit={unit} {...props} />
    ))}
    {rows.length === 0 && <EmptyRows />}
  </div>
);
