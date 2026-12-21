import { TableColumnsType } from "antd";
import { Avatar } from "@shared/ui";
import { T, getRoleColor, EXT_STATUS_CFG } from "../theme/tokens";
import type { ExtUser } from "../model";
import { UserActionsCell } from "./UserActionsCell";


export const getUsersColumns = (
  setProfileUser: (u: ExtUser) => void,
  activeActionsUserId: string | null,
  setActiveActionsUserId: (id: string | null) => void,
  addToast: (msg: string) => void
): TableColumnsType<ExtUser> => [
  {
    title: "Сотрудник",
    key: "user",
    width: 240,
    render: (_, user) => (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar
          colleague={{
            id: user.id,
            name: user.fio,
            initials: user.avatarInitials,
            photo: user.photoUrl,
          }}
          className="w-8 h-8 rounded-full"
          allowPreview={true}
        />
        <div style={{ minWidth: 0 }}>
          <div className="truncate" style={{ fontSize: 14, fontWeight: 600, color: T.textPrimary }}>
            {user.fio}
          </div>
          {user.position && user.position !== "—" && (
            <div className="truncate" style={{ fontSize: 12, color: T.textSecondary, marginTop: 1 }}>
              {user.position}
            </div>
          )}
        </div>
      </div>
    ),
  },
  {
    title: "Email",
    key: "email",
    width: 210,
    render: (_, user) => {
      const primary = user.corporateEmail || user.email;
      const secondary =
        user.personalEmail && user.personalEmail !== primary ? user.personalEmail : "";
      if (!primary && !secondary) {
        return <span style={{ fontSize: 12, color: T.textFaint }}>—</span>;
      }
      return (
        <div style={{ minWidth: 0 }}>
          {primary && (
            <div className="truncate" style={{ fontSize: 12, color: T.textPrimary }}>
              {primary}
            </div>
          )}
          {secondary && (
            <div className="truncate" style={{ fontSize: 11, color: T.textSecondary, marginTop: 2 }}>
              {secondary}
            </div>
          )}
        </div>
      );
    },
  },
  {
    title: "Отдел",
    dataIndex: "department",
    key: "department",
    width: 170,
    render: (text) => <span style={{ fontSize: 13, color: T.textPrimary }}>{text}</span>,
  },
  {
    title: "Роли",
    key: "roles",
    width: 180,
    render: (_, user) => (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {user.roles.slice(0, 2).map((role) => {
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
        {user.roles.length > 2 && (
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
            +{user.roles.length - 2}
          </span>
        )}
      </div>
    ),
  },
  {
    title: "Статус",
    key: "status",
    width: 130,
    render: (_, user) => {
      const statusCfg = EXT_STATUS_CFG[user.status] ?? EXT_STATUS_CFG["Активен"];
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
            {statusCfg.label}
          </span>
        </div>
      );
    },
  },
  {
    title: "Активность",
    dataIndex: "lastActivity",
    key: "lastActivity",
    width: 130,
    render: (text) => <span style={{ fontSize: 12, color: T.textSecondary }}>{text}</span>,
  },
  {
    title: "В системе с",
    dataIndex: "joinedDate",
    key: "joinedDate",
    width: 130,
    render: (text) => <span style={{ fontSize: 12, color: T.textSecondary }}>{text}</span>,
  },
  {
    key: "actions",
    width: 60,
    fixed: "right",
    render: (_, user, idx) => (
      <UserActionsCell
        user={user}
        idx={idx}
        activeActionsUserId={activeActionsUserId}
        setActiveActionsUserId={setActiveActionsUserId}
        setProfileUser={setProfileUser}
        addToast={addToast}
      />
    ),
  },
];
