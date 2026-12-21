import { Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Edit2, Trash } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { formatJoinedDate, getRoleColorMeta } from "./accessFormatters";

export interface IRoleItem {
  id: number;
  name: string;
  description?: string;
  permissions?: string[] | { name: string }[];
  created_at?: string;
}

interface IRoleColumnActions {
  onEdit: (role: IRoleItem) => void;
  onDelete: (role: IRoleItem) => void;
  userCounts: Record<string, number>;
}

export const getRolesTableColumns = ({
  onEdit,
  onDelete,
  userCounts,
}: IRoleColumnActions): ColumnsType<IRoleItem> => [
  {
    title: "НАЗВАНИЕ РОЛИ",
    key: "name",
    render: (_, record) => {
      const meta = getRoleColorMeta(record.name);
      return {
        children: (
          <div className="flex items-center gap-2 pl-2">
            <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
            <span
              className={`font-bold text-[14px] leading-snug truncate ${meta.text}`}
            >
              {record.name}
            </span>
          </div>
        ),
        props: {
          className: `border-l-[4px]! ${meta.borderCell}`,
        },
      };
    },
  },
  {
    title: "ОПИСАНИЕ",
    dataIndex: "description",
    key: "description",
    render: (val) => (
      <span className="text-slate-400 font-medium text-xs line-clamp-1">
        {val || "Без описания"}
      </span>
    ),
  },
  {
    title: "ПОЛЬЗОВАТЕЛЕЙ",
    key: "users",
    render: (_, record) => {
      const count = userCounts[record.name] ?? 0;
      const meta = getRoleColorMeta(record.name);
      return (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-bold ${meta.badge}`}
        >
          {count} чел.
        </span>
      );
    },
  },
  {
    title: "РАЗРЕШЕНИЙ",
    key: "permissions",
    render: (_, record) => {
      const perms = Array.isArray(record.permissions)
        ? record.permissions.length
        : 0;
      return (
        <span className="text-slate-500 font-semibold text-xs dark:text-slate-400">
          {perms} разрешений
        </span>
      );
    },
  },
  {
    title: "ДАТА СОЗДАНИЯ",
    dataIndex: "created_at",
    key: "created_at",
    render: (val) => (
      <span className="text-slate-400 font-medium text-xs">
        {formatJoinedDate(val)}
      </span>
    ),
  },
  {
    title: "ДЕЙСТВИЯ",
    key: "actions",
    render: (_, record) => (
      <div
        className="flex items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <Tooltip title="Редактировать">
          <Button
            type="text"
            icon={
              <Edit2
                size={14}
                className="text-slate-400 hover:text-th-accent-600 transition-colors"
              />
            }
            onClick={() => onEdit(record)}
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-50! p-0! dark:hover:bg-th-high!"
          />
        </Tooltip>
        <Tooltip title="Удалить">
          <Button
            type="text"
            icon={
              <Trash
                size={14}
                className="text-slate-400 hover:text-rose-600 transition-colors"
              />
            }
            onClick={() => onDelete(record)}
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-rose-50/50! p-0!"
          />
        </Tooltip>
      </div>
    ),
  },
];
