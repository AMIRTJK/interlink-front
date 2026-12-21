import { Search } from "lucide-react";
import { T } from "../../theme/tokens";

interface IProps {
  isRoleFiltered: boolean;
  selectedRoleName: string | null;
  totalUsers: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function RoleUsersTableHeader({
  isRoleFiltered,
  selectedRoleName,
  totalUsers,
  searchQuery,
  onSearchChange,
}: IProps) {
  return (
    <div
      style={{
        padding: "14px 20px 12px",
        borderBottom: `1px solid ${T.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <div>
        <div
          style={{ fontSize: 14, fontWeight: 700, color: T.textPrimary }}
        >
          {isRoleFiltered ? (
            <span>
              <span>Пользователи с ролью: </span>
              <span style={{ color: T.accent }}>{selectedRoleName}</span>
            </span>
          ) : (
            <span>Все пользователи и их роли</span>
          )}
        </div>
        <div
          style={{ fontSize: 12, color: T.textSecondary, marginTop: 2 }}
        >
          {isRoleFiltered
            ? `Найдено: ${totalUsers}`
            : "Назначение ролей сотрудникам системы"}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: T.bg,
          border: `1px solid ${T.border}`,
          borderRadius: 8,
          padding: "0 12px",
          height: 36,
          minWidth: 200,
        }}
      >
        <Search size={13} color={T.textSecondary} />
        <input
          type="text"
          className="admin__search-input"
          placeholder="Поиск пользователя..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 13,
            color: T.textPrimary,
            fontFamily: T.font,
            width: "100%",
          }}
        />
      </div>
    </div>
  );
}
