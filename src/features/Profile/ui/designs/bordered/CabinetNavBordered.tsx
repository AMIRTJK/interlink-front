import { motion } from "framer-motion";
import { Tooltip } from "@shared/ui";
import { CABINET_TABS, type ICabinetNavProps } from "../common/model";

export const CabinetNavBordered = ({
  activeTab,
  gradient,
  unreadCounts,
  onSelect,
  onPreload,
}: ICabinetNavProps) => (
  <div className="bg-white/40 dark:bg-th-raised/90 backdrop-blur-3xl p-2 rounded-[2.5rem] ui-glass border border-zinc-200 dark:border-th-high/50 flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
      {CABINET_TABS.map(({ key, label, Icon, unreadHint }) => (
        <button
          key={key}
          onClick={() => onSelect(key)}
          onPointerEnter={() => onPreload(key)}
          onFocus={() => onPreload(key)}
          className={`relative flex items-center gap-2 px-5 py-2.5 rounded-[2.5rem] border-0 outline-none focus:outline-none focus-visible:outline-none text-sm font-semibold transition-all cursor-pointer ${
            activeTab === key
              ? "text-white"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          {activeTab === key && (
            <motion.div
              layoutId="profileActiveTabBg"
              className={`absolute inset-0 bg-gradient-to-r ${gradient} rounded-[2.5rem] shadow-lg`}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-2">
            <Icon size={16} />
            {label}
            {unreadHint && (unreadCounts[key] ?? 0) > 0 && (
              <Tooltip title={unreadHint}>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
              </Tooltip>
            )}
          </span>
        </button>
      ))}
    </div>
  </div>
);
