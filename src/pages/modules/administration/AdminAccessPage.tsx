import { AccessView } from "@widgets/Administration";

// Подмодуль «Доступы». Отступы здесь: AdminTabsLayout растягивает содержимое край в край.
export const AdminAccessPage: React.FC = () => {
  return (
    <div className="p-6">
      <AccessView />
    </div>
  );
};
