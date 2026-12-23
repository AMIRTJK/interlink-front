import { useNow } from "../common/useNow";
import { LogoText } from "./LogoText";

const WEEKDAY_FORMAT = new Intl.DateTimeFormat("ru-RU", { weekday: "long" });
const DAY_FORMAT = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

const pad = (value: number) => String(value).padStart(2, "0");

export const ProfileClockBorderless = () => {
  const now = useNow();
  const weekday = WEEKDAY_FORMAT.format(now);
  const date = `${DAY_FORMAT.format(now)} ${now.getFullYear()}`;
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(":");

  return (
    <div className="flex min-w-0 flex-col items-center gap-4 text-zinc-700 dark:text-zinc-300">
      {/* Секунд здесь нет намеренно: скринридер перечитывал бы их без конца. */}
      <p className="sr-only">{`${weekday}, ${date}`}</p>
      <LogoText text={weekday} className="h-4 text-zinc-900 dark:text-zinc-100" />
      <LogoText text={date} className="h-3" />
      <LogoText text={time} className="h-3.5" />
    </div>
  );
};
