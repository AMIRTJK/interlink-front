import type { ReactNode } from "react";
import { Button } from "antd";
import { Network } from "lucide-react";

interface IProps {
  title: string;
  description: string;
  action: string;
  actionIcon?: ReactNode;
  onAction: () => void;
}

export const StructurePlaceholder = ({
  title,
  description,
  action,
  actionIcon,
  onAction,
}: IProps) => (
  <div className="ui-glass mt-6 rounded-3xl border border-dashed border-zinc-300 bg-white/40 px-6 py-16 text-center dark:border-th-high dark:bg-th-raised/90">
    <Network className="mx-auto size-10 text-zinc-500 dark:text-slate-400" />
    <h2 className="mt-4 text-lg font-semibold text-zinc-800 dark:text-slate-100">{title}</h2>
    <p className="mt-2 text-sm text-zinc-500 dark:text-slate-400">{description}</p>
    <Button type="primary" className="mt-5" icon={actionIcon} onClick={onAction}>
      {action}
    </Button>
  </div>
);
