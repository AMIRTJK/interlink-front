import { MoreHorizontal } from "lucide-react";
import type { ColumnsType } from "antd/es/table/interface";
import { Avatar } from "@shared/ui";
import { T, getRoleColor, STATUS_CFG } from "../../theme/tokens";
import type { TableUser } from "../../model";

export const ROLE_USERS_COLUMNS: ColumnsType<TableUser> = [
  {
    title: "ФИО / Должность",
    key: "employee",
    onHeaderCell: () => ({ style: { paddingLeft: 20 } }),
    onCell: () => ({ style: { paddingLeft: 20 } }),
    render: (_, user) => {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar
            colleague={{
              id: user.id,
              name: user.fio,
              initials: user.avatarInitials,
              photo: user.photoUrl,
            }}
            className="w-8 h-8 rounded-lg"
            allowPreview={true}
          />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary }}>
              {user.fio}
            </div>
            <div style={{ fontSize: 11, color: T.textSecondary, marginTop: 1 }}>
              {user.position}
            </div>
          </div>
        </div>
      );
    },
  },
  {
    title: "Отдел",
    dataIndex: "department",
    key: "department",
    render: (val: string) => (
      <span style={{ fontSize: 13, color: T.textPrimary }}>{val}</span>
    ),
  },
  {
    title: "Роли",
    dataIndex: "roles",
    key: "roles",
    render: (roles: string[]) => (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {roles.slice(0, 2).map((role) => {
          const cfg = getRoleColor(role);
          return (
            <span
              key={role}
              style={{
                background: cfg.bg,
                color: cfg.text,
                borderRadius: 6,
                padding: "2px 8px",
                fontSize: 11,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {role}
            </span>
          );
        })}
        {roles.length > 2 && (
          <span
            style={{
              background: T.hoverBg,
              color: T.textSecondary,
              borderRadius: 6,
              padding: "2px 8px",
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            +{roles.length - 2}
          </span>
        )}
      </div>
    ),
  },
  {
    title: "Статус",
    dataIndex: "status",
    key: "status",
    render: (status: string) => {
      const statusCfg = STATUS_CFG[status] ?? STATUS_CFG["Активен"];
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: statusCfg.dot,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: 13, color: T.textPrimary, fontWeight: 500 }}>
            {status}
          </span>
        </div>
      );
    },
  },
  {
    title: "Дата назначения",
    dataIndex: "assignedDate",
    key: "assignedDate",
    render: (val: string) => (
      <span style={{ fontSize: 12, color: T.textSecondary }}>{val}</span>
    ),
  },
  {
    title: "Действия",
    key: "actions",
    width: 120,
    align: "right",
    render: () => (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: T.textSecondary,
            padding: 4,
            borderRadius: 6,
            display: "flex",
          }}
        >
          <MoreHorizontal size={15} />
        </button>
      </div>
    ),
  },
];
