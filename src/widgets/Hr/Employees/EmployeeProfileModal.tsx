import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Pencil,
  Copy,
} from "lucide-react";
import { IEmployee } from "./model";
import { getArchiveAction } from "./archive";
import { If, Tooltip } from "@shared/ui";
import {
  DEFAULT_EMPLOYEE_TAB,
  TAB_ID_PREFIX,
  TAB_PANEL_ID,
  type TEmployeeTab,
} from "../EmployeePage/model";
import { PageTabs } from "../EmployeePage/ui/PageTabs";
import { RecordTab } from "../EmployeePage/ui/RecordTab";
import { EmployeeProfileHeader } from "./employeeProfileModal/EmployeeProfileHeader";
import { EmployeeProfileInfoTab } from "./employeeProfileModal/EmployeeProfileInfoTab";

interface IProps {
  employee: IEmployee;
  onClose: () => void;
  onEdit: (e: IEmployee) => void;
  onArchive: (e: IEmployee) => void;
  onDuplicate: (e: IEmployee) => void;
}

const STATUS_STYLE: Record<string, { chip: string; dot: string }> = {
  active: { chip: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-400", dot: "bg-emerald-500" },
  vacation: { chip: "bg-red-100 text-red-700 dark:bg-red-900/35 dark:text-red-400", dot: "bg-red-500" },
  business_trip: { chip: "bg-amber-100 text-amber-700 dark:bg-amber-900/35 dark:text-amber-400", dot: "bg-amber-500" },
};

const formatDate = (s?: string) => {
  if (!s) return "—";
  const d = new Date(s);
  return isNaN(d.getTime()) ? s : d.toLocaleDateString("ru-RU");
};

const genderLabel = (g?: string) =>
  g === "male" ? "Мужской" : g === "female" ? "Женский" : g || "—";

export const EmployeeProfileModal = ({
  employee: e,
  onClose,
  onEdit,
  onArchive,
  onDuplicate,
}: IProps) => {
  const [tab, setTab] = useState<TEmployeeTab>(DEFAULT_EMPLOYEE_TAB);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const { hint: archiveHint, Icon: ArchiveIcon } = getArchiveAction(e);
  const r = e.raw;
  const st = STATUS_STYLE[e.status] || {
    chip: "bg-gray-100 text-gray-500 dark:bg-th-high dark:text-slate-400",
    dot: "bg-gray-400",
  };

  const passport = [r.passport_series, r.passport_number]
    .filter(Boolean)
    .join(" ");
  const roles = (r.roles || []).map((x) => x.name).join(", ");
  const supervisor = r.supervisor?.full_name || e.supervisorName;
  const organization = r.organization?.name || "—";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-[9998] bg-th-base/40 backdrop-blur-sm flex items-end justify-center ${
        showPhotoModal ? "pointer-events-none" : ""
      }`}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 360, damping: 36 }}
        onClick={(ev) => ev.stopPropagation()}
        className="ui-glass-overlay relative w-full max-w-6xl bg-white border-t border-gray-100 shadow-2xl flex flex-col z-50 rounded-t-3xl h-[90vh] dark:bg-th-raised dark:border-th-high"
      >
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>
        <div
          className="h-[3px] w-full mt-2 shrink-0"
          style={{
            background:
              "linear-gradient(90deg, rgb(var(--th-accent-rgb)), rgb(var(--th-accent-rgb)/0.533), transparent)",
          }}
        />

        <div className="flex-1 overflow-y-auto">
          <EmployeeProfileHeader
            e={e}
            st={st}
            onClose={onClose}
            onOpenPhotoModal={() => e.photo && setShowPhotoModal(true)}
          />

          <div className="px-6 pt-4 pb-2 border-b border-gray-100 dark:border-th-high">
            <PageTabs
              active={tab}
              onChange={setTab}
              surfaceClassName="bg-gray-100 dark:bg-th-high"
            />
          </div>

          <div
            key={tab}
            role="tabpanel"
            id={TAB_PANEL_ID}
            aria-labelledby={`${TAB_ID_PREFIX}${tab}`}
            className="px-6 py-5"
          >
            {tab === "info" ? (
              <EmployeeProfileInfoTab
                e={e}
                formatDate={formatDate}
                genderLabel={genderLabel}
                passport={passport}
                roles={roles}
                supervisor={supervisor}
                organization={organization}
              />
            ) : (
              <RecordTab tab={tab} employeeId={e.id} />
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 shrink-0 dark:border-th-high">
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(e)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-th-accent-600 text-white text-sm font-semibold shadow-lg shadow-th-accent-900/30 hover:bg-th-accent-700 transition-colors"
            >
              <Pencil size={15} />
              <span>Редактировать</span>
            </button>
            <Tooltip title={archiveHint}>
              <button
                type="button"
                onClick={() => onArchive(e)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-300 text-amber-600 hover:bg-amber-50 dark:border-amber-800/50 dark:text-amber-400 dark:hover:bg-amber-900/35 text-sm font-semibold transition-colors"
                aria-label={archiveHint}
              >
                <ArchiveIcon size={15} />
              </button>
            </Tooltip>
            <Tooltip title="Дублировать">
              <button
                onClick={() => onDuplicate(e)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 text-sm font-semibold transition-colors dark:border-th-high dark:text-slate-400 dark:hover:bg-th-high"
                aria-label="Дублировать"
              >
                <Copy size={15} />
              </button>
            </Tooltip>
          </div>
        </div>
      </motion.div>

      {/* Photo Modal */}
      <If is={showPhotoModal && !!e.photo}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] bg-th-base/60 backdrop-blur-sm flex items-center justify-center pointer-events-auto"
          onClick={() => setShowPhotoModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(ev) => ev.stopPropagation()}
            className="relative max-w-2xl max-h-[90vh]"
          >
            <button
              onClick={() => setShowPhotoModal(false)}
              className="absolute -top-12 right-0 p-2 rounded-full text-white hover:bg-white/20 transition-colors dark:hover:bg-th-high/20"
            >
              <X size={24} />
            </button>
            <img
              decoding="async"
              src={e.photo || undefined}
              alt={e.fullName}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl max-w-full max-h-[90vh] object-contain shadow-2xl"
            />
          </motion.div>
        </motion.div>
      </If>
    </motion.div>
  );
};
