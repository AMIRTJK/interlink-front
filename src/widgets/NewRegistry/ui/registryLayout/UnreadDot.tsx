import { Tooltip } from "@shared/ui";
import { UNREAD_LABEL } from "./unreadLetter";

export const UnreadDot = () => (
  <Tooltip title={UNREAD_LABEL}>
    <span
      role="img"
      aria-label={UNREAD_LABEL}
      className="inline-block w-2 h-2 rounded-full flex-shrink-0 bg-th-accent-500 ring-2 ring-th-accent-500/25"
    />
  </Tooltip>
);
