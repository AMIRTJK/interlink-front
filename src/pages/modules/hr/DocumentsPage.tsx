import { DocumentsRegistry, HrHeader } from "@widgets/Hr";

export const HrDocumentsPage: React.FC = () => {
  return (
    <div>
      <HrHeader title="Документы" />
      <DocumentsRegistry />
    </div>
  );
};
