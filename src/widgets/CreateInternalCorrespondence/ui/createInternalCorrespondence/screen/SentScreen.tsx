import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface IProps {
  onBack: () => void;
}

/** Экран после успешной отправки письма. */
export const SentScreen = ({ onBack }: IProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-th-base p-10 h-screen w-full">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="ui-glass bg-white rounded-2xl shadow-lg border border-slate-100 p-12 flex flex-col items-center gap-4 max-w-sm w-full text-center dark:bg-th-raised dark:border-th-high"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center">
          <Check size={32} className="text-white" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Письмо отправлено
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Ваше письмо было успешно подписано и отправлено получателям.
        </p>
        <button
          onClick={onBack}
          className="mt-2 px-6 py-2.5 bg-th-accent-600 text-white rounded-xl text-sm font-semibold hover:bg-th-accent-700 transition-colors"
        >
          Вернуться назад
        </button>
      </motion.div>
    </div>
  );
};
