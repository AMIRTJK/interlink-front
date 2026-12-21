import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Clock, Shield, Check, FileType } from "lucide-react";
import { cn } from "../../lib/utils";

const ECP_APPLY_DELAY_MS = 1500;

interface IProps {
  ecpApplied: boolean;
  ecpLoading: boolean;
  onEcpLoading: (value: boolean) => void;
  onEcpApplied: (value: boolean) => void;
  onShowAppendix: () => void;
}

export const DrawerEcpSection = ({
  ecpApplied,
  ecpLoading,
  onEcpLoading,
  onEcpApplied,
  onShowAppendix,
}: IProps) => {
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleApply = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    onEcpLoading(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onEcpLoading(false);
      onEcpApplied(true);
    }, ECP_APPLY_DELAY_MS);
  };

  return (
    <div className="pt-2">
      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
        Электронная подпись
      </p>
      {!ecpApplied ? (
        <button
          onClick={handleApply}
          disabled={ecpLoading}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all border",
            ecpLoading
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-wait dark:bg-th-high dark:border-th-high"
              : "bg-th-accent-50 border-th-accent-200 text-th-accent-700 hover:bg-th-accent-100 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50",
          )}
        >
          {ecpLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <Clock size={12} />
            </motion.div>
          ) : (
            <Shield size={12} />
          )}
          <span>
            {ecpLoading ? "Применяю подпись..." : "Применить ЭЦП"}
          </span>
        </button>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg dark:bg-emerald-900/35 dark:border-emerald-800/50">
            <Check
              size={12}
              className="text-emerald-600 flex-shrink-0"
            />
            <span className="text-[11px] font-semibold text-emerald-700">
              ЭЦП применена
            </span>
          </div>
          <button
            onClick={() => onShowAppendix()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 rounded-lg text-[11px] font-semibold transition-colors dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50"
          >
            <FileType size={12} />
            <span>Показать Приложение №1</span>
          </button>
        </div>
      )}
    </div>
  );
};
