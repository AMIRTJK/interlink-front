import { Bookmark, Inbox } from "lucide-react";
import { SECTION_COLORS, type TSectionColor } from "../../model";

interface IProps {
  color: TSectionColor | null;
}

export const SectionIcon = ({ color }: IProps) =>
  color ? (
    <Bookmark
      size={17}
      aria-hidden
      fill="currentColor"
      className="shrink-0"
      style={{ color: SECTION_COLORS[color].value }}
    />
  ) : (
    <Inbox size={17} aria-hidden className="shrink-0 text-slate-500 dark:text-slate-400" />
  );
