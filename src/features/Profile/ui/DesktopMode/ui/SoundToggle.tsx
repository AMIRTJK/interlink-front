import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { LOCK_TEXTS } from "../lockModel";
import { CONTROLS_FADE_TRANSITION, LOCK_TOOLTIP_Z_INDEX } from "../model";

interface IProps {
  isOn: boolean;
  isDark: boolean;
  isVisible: boolean;
  onToggle: () => void;
}

export const SoundToggle = ({ isOn, isDark, isVisible, onToggle }: IProps) => {
  const Icon = isOn ? Volume2 : VolumeX;
  const label = isOn ? LOCK_TEXTS.soundOff : LOCK_TEXTS.soundOn;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onToggle();
    // После щелчка мышью отпускаем фокус: иначе пробел, которым открывают форму, снова нажал бы эту кнопку.
    if (event.detail > 0) event.currentTarget.blur();
  };

  return (
    <Tooltip title={label} placement="bottomRight" zIndex={LOCK_TOOLTIP_Z_INDEX} open={isVisible ? undefined : false}>
      <motion.button
        type="button"
        onClick={handleClick}
        aria-label={label}
        aria-pressed={isOn}
        initial={false}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={isVisible ? CONTROLS_FADE_TRANSITION.show : CONTROLS_FADE_TRANSITION.hide}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 backdrop-blur-xl border cursor-pointer focus-visible:outline-2 focus-visible:outline-th-accent-400 ${isVisible ? "" : "pointer-events-none"} ${isDark ? "bg-white/10 hover:bg-white/20 border-white/20 text-white" : "bg-black/5 hover:bg-black/10 border-black/10 text-slate-800"}`}
      >
        <Icon size={18} />
      </motion.button>
    </Tooltip>
  );
};
