import { motion, AnimatePresence } from "framer-motion";
import type { Contact } from "../../../model";
import { Translations } from "../../../lib/translations";

interface IProps {
  typingNames: string[];
  activeContact: Contact;
  t: Translations;
}

/** «Печатает…» под лентой: аватар собеседника и мигающие точки. */
export const TypingIndicator = ({ typingNames, activeContact, t }: IProps) => (
  <AnimatePresence>
    {typingNames.length > 0 && (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="flex items-center gap-2 text-xs"
      >
        <img
          src={activeContact.avatar}
          alt=""
          className="w-6 h-6 rounded-full object-cover overflow-hidden"
          style={{ boxShadow: "inset 0 0 0 1.5px var(--th-accent-border)" }}
        />
        <div
          className="flex items-center gap-1 px-4 py-2.5 rounded-2xl rounded-bl-md"
          style={{ background: "var(--th-bubble-in-bg)" }}
        >
          <span className="text-xs text-[var(--th-accent-text)] mr-1 font-medium">
            {typingNames.filter(Boolean).join(", ") || activeContact.name}{" "}
            {t.typing}
          </span>
          <span className="flex items-center gap-1">
            {[0, 0.2, 0.4].map((delay) => (
              <motion.span
                key={delay}
                className="w-1 h-1 rounded-full bg-[var(--th-accent-text)]"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1, repeat: Infinity, delay }}
              />
            ))}
          </span>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
