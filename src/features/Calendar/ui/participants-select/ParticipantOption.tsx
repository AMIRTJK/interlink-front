import { Check } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip, Avatar } from "@shared/ui";
import type { IParticipantUser } from "./participantsModel";

interface IProps {
  user: IParticipantUser;
  isSelected: boolean;
  onToggle: (id: string | number) => void;
}

/** Строка выпадающего списка участников: аватар, имя с должностью и флажок. */
export const ParticipantOption = ({ user, isSelected, onToggle }: IProps) => (
  <div
    className={cn(
      "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors text-left cursor-pointer select-none",
      isSelected
        ? "bg-th-accent-50/80 dark:bg-th-accent-950/40 hover:bg-th-accent-100/70 dark:hover:bg-th-accent-900/50"
        : "hover:bg-slate-50 dark:hover:bg-th-high/60",
    )}
  >
    <div className="flex items-center gap-3 min-w-0 flex-1">
      <div
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
      >
        <Avatar colleague={user} className="w-7 h-7 text-[10px]" />
      </div>
      <Tooltip
        title={
          <div className="p-0.5 max-w-xs">
            <p className="font-bold text-xs text-white">{user.name}</p>
            {user.role && (
              <p className="text-[10px] text-slate-300 mt-0.5 font-normal">
                {user.role}
              </p>
            )}
          </div>
        }
        placement="right"
      >
        <div
          className="min-w-0 flex-1 cursor-pointer"
          onMouseDown={(e) => {
            e.preventDefault();
            onToggle(user.id);
          }}
        >
          <p
            className={cn(
              "text-xs font-bold truncate",
              isSelected
                ? "text-th-accent-700 dark:text-th-accent-300"
                : "text-slate-800 dark:text-slate-100",
            )}
          >
            {user.name}
          </p>
          <p className="text-[10px] text-slate-400 truncate">
            {user.role || "Сотрудник"}
          </p>
        </div>
      </Tooltip>
    </div>

    {/* Checkbox indicator */}
    <div
      onMouseDown={(e) => {
        e.preventDefault();
        onToggle(user.id);
      }}
      className={cn(
        "w-4.5 h-4.5 rounded-md flex items-center justify-center transition-all shrink-0 border cursor-pointer",
        isSelected
          ? "bg-th-accent-600 border-th-accent-600 text-white shadow-2xs"
          : "border-slate-300 dark:border-white/20 bg-white/80 dark:bg-th-raised hover:border-th-accent-600/50",
      )}
    >
      {isSelected && <Check size={11} strokeWidth={3} />}
    </div>
  </div>
);
