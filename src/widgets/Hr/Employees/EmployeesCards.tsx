import { EmployeeFolderCard } from "./EmployeeFolderCard";
import type { IEmployee } from "./model";

interface IProps {
  items: IEmployee[];
  onEdit: (e: IEmployee) => void;
  onArchive: (e: IEmployee) => void;
  onDuplicate: (e: IEmployee) => void;
  onOpenPage: (e: IEmployee) => void;
  onQuickView: (e: IEmployee) => void;
}

export const EmployeesCards = ({ items, ...actions }: IProps) => (
  <div className="hr-folder-grid">
    {items.map((e) => (
      <EmployeeFolderCard key={e.id} employee={e} {...actions} />
    ))}
  </div>
);
