import React from "react";
import { Tag, Dropdown } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import { Edit2, MoreHorizontal, Shield, Trash } from "lucide-react";
import { IAccessUser, ACCESS_STATUS_META, ROLE_COLOR_MAP } from "../model";

interface IColumnActions {
  onViewAccess: (user: IAccessUser) => void;
  onEdit: (user: IAccessUser) => void;
  onDelete: (id: number) => void;
}

export const getAccessTableColumns = ({
  onViewAccess,
  onEdit,
  onDelete,
}: IColumnActions): ColumnsType<IAccessUser> => [
  {
    title: "СОТРУДНИК",
    key: "employee",
    render: (_, record) => {
      const initials = record.fullName
        .split(" ")
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();
      return (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-400">
            {initials || "—"}
          </div>
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-100">
              {record.fullName}
            </div>
            <div className="text-xs text-slate-400 font-normal">
              {record.email}
            </div>
          </div>
        </div>
      );
    },
  },
  {
    title: "EMAIL",
    dataIndex: "email",
    key: "email",
    render: (email) => (
      <span className="text-slate-400 font-normal">{email}</span>
    ),
  },
  {
    title: "ОТДЕЛ",
    dataIndex: "department",
    key: "department",
    render: (dept) => (
      <span className="text-slate-700 font-medium dark:text-slate-300">{dept}</span>
    ),
  },
  {
    title: "РОЛИ",
    dataIndex: "roles",
    key: "roles",
    render: (roles: string[]) => (
      <div className="flex flex-wrap gap-1">
        {roles.map((role) => (
          <Tag key={role} color={ROLE_COLOR_MAP[role] || "default"}>
            {role}
          </Tag>
        ))}
      </div>
    ),
  },
  {
    title: "СТАТУС",
    dataIndex: "status",
    key: "status",
    render: (status) => {
      const meta = ACCESS_STATUS_META[status] || ACCESS_STATUS_META.active;
      return (
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
          <span className={`text-sm font-medium ${meta.textClass}`}>
            {meta.label}
          </span>
        </div>
      );
    },
  },
  {
    title: "АКТИВНОСТЬ",
    dataIndex: "lastActive",
    key: "lastActive",
    render: (val) => <span className="text-slate-500 font-normal dark:text-slate-400">{val}</span>,
  },
  {
    title: "В СИСТЕМЕ С",
    dataIndex: "joinedAt",
    key: "joinedAt",
    render: (val) => <span className="text-slate-500 font-normal dark:text-slate-400">{val}</span>,
  },
  {
    title: "",
    key: "actions",
    render: (_, record) => {
      const items: MenuProps["items"] = [
        {
          key: "view",
          label: "Роли и права",
          icon: <Shield size={14} />,
          onClick: () => onViewAccess(record),
        },
        {
          key: "edit",
          label: "Редактировать",
          icon: <Edit2 size={14} />,
          onClick: () => onEdit(record),
        },
        {
          key: "delete",
          label: "Удалить",
          icon: <Trash size={14} />,
          danger: true,
          onClick: () => onDelete(record.id),
        },
      ];

      return (
        <div onClick={(e) => e.stopPropagation()}>
          <Dropdown
            menu={{ items }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <button
              type="button"
              aria-label="Действия"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-th-high"
            >
              <MoreHorizontal size={18} />
            </button>
          </Dropdown>
        </div>
      );
    },
  },
];
