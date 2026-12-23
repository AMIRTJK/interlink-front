import { EmployeeFolderCard } from "./EmployeeFolderCard";
import { IEmployee } from "./model";

interface IProps {
  items: IEmployee[];
  onEdit: (e: IEmployee) => void;
  onDelete: (id: number) => void;
  onDuplicate: (e: IEmployee) => void;
  onCardClick: (e: IEmployee) => void;
}

export const EmployeesCards = ({ items, onEdit, onDelete, onDuplicate, onCardClick }: IProps) => (
  <div className="hr-folder-grid">
    {items.map((e) => (
      <EmployeeFolderCard
        key={e.id}
        employee={e}
        onOpen={onCardClick}
        onEdit={onEdit}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
      />
    ))}
  </div>
);
