import { Table } from "antd";
import type { TableRowSelection } from "antd/es/table/interface";
import { T } from "../../theme/tokens";
import type { TableUser } from "../../model";
import { PER_PAGE } from "./rolesViewModel";
import { ROLE_USERS_COLUMNS } from "./roleUsersColumns";
import { RoleUsersTableHeader } from "./RoleUsersTableHeader";

interface IProps {
  isRoleFiltered: boolean;
  selectedRoleName: string | null;
  totalUsers: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  displayedUsers: TableUser[];
  rowSelection: TableRowSelection<TableUser>;
  currentPage: number;
  onPageChange: (page: number) => void;
  onRowClick: (userId: string) => void;
}

export function RoleUsersTable({
  isRoleFiltered,
  selectedRoleName,
  totalUsers,
  searchQuery,
  onSearchChange,
  displayedUsers,
  rowSelection,
  currentPage,
  onPageChange,
  onRowClick,
}: IProps) {
  return (
    <div
      className="ui-glass ui-glass--forced"
      style={{
        background: T.surface,
        borderRadius: 10,
        border: `1px solid ${T.border}`,
        overflow: "hidden",
        boxShadow: T.shadow,
        minHeight: 700,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <RoleUsersTableHeader
        isRoleFiltered={isRoleFiltered}
        selectedRoleName={selectedRoleName}
        totalUsers={totalUsers}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      <Table<TableUser>
        className="admin__users-table"
        rowKey="id"
        columns={ROLE_USERS_COLUMNS}
        dataSource={displayedUsers}
        rowSelection={rowSelection}
        onRow={(user) => ({
          onClick: () => onRowClick(user.id),
          style: {
            cursor: "pointer",
            background:
              isRoleFiltered &&
              !!selectedRoleName &&
              user.roles.includes(selectedRoleName)
                ? T.accentSoft
                : undefined,
          },
        })}
        pagination={{
          current: currentPage,
          pageSize: PER_PAGE,
          total: totalUsers,
          onChange: (page) => onPageChange(page),
          showSizeChanger: false,
          style: {
            padding: "10px 20px",
            borderTop: `1px solid ${T.border}`,
            margin: 0,
            display: "flex",
            alignItems: "center",
            width: "100%",
          },
          showTotal: (total, range) => (
            <span style={{ fontSize: 13, color: T.textSecondary, marginRight: "auto" }}>
              Показано <strong style={{ color: T.textPrimary }}>{range[0]}-{range[1]}</strong> из{" "}
              <strong style={{ color: T.textPrimary }}>{total}</strong> пользователей
            </span>
          ),
        }}
        locale={{ emptyText: "Пользователи не найдены" }}
      />
    </div>
  );
}
