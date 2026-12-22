import { Contact } from "../../../model";
import { buildInitialsAvatar } from "../../../lib/chatFormat";
import { OnlineIndicator } from "../OnlineIndicator";
import { FavoriteToggleButton } from "../FavoriteToggleButton";

interface IProps {
  contact: Contact;
  activeContactId: string;
  onContactSwitch: (id: string) => void;
  addFavoriteLabel: string;
  removeFavoriteLabel: string;
  onToggleFavorite: (contact: Contact) => void;
}

/** Строка беседы в вертикальном списке: аватар, имя, превью, счётчик, избранное. */
export const ChatListRow = ({
  contact,
  activeContactId,
  onContactSwitch,
  addFavoriteLabel,
  removeFavoriteLabel,
  onToggleFavorite,
}: IProps) => {
  const isActive = contact.id === activeContactId;
  const unread = contact.unreadCount || 0;
  return (
    <div key={contact.id} className="relative group/row">
    <button
      onClick={() => onContactSwitch(contact.id)}
      className="w-full flex items-center gap-3 pl-3 pr-10 py-2.5 transition-all duration-200 ease-in-out group"
      style={
        isActive
          ? {
              background: "var(--th-list-active-bg)",
              borderLeft: "2px solid var(--th-list-active-border)",
              paddingLeft: "10px",
            }
          : {
              borderLeft: "2px solid transparent",
            }
      }
      onMouseEnter={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLButtonElement).style.background =
            "var(--th-hover-bg)";
          (e.currentTarget as HTMLButtonElement).style.borderLeft =
            "2px solid var(--th-list-hover-border)";
          (e.currentTarget as HTMLButtonElement).style.transform =
            "translateX(2px)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLButtonElement).style.background =
            "transparent";
          (e.currentTarget as HTMLButtonElement).style.borderLeft =
            "2px solid transparent";
          (e.currentTarget as HTMLButtonElement).style.transform =
            "translateX(0)";
        }
      }}
    >
      <div className="relative flex-shrink-0">
        <img
          src={contact.avatar}
          alt=""
          loading="lazy"
          decoding="async"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              buildInitialsAvatar(contact.name);
          }}
          className="w-9 h-9 object-cover transition-transform duration-200 group-hover:scale-105 overflow-hidden rounded-full"
          style={{
            boxShadow: isActive
              ? "inset 0 0 0 2px rgb(var(--th-accent-rgb) / 0.6)"
              : "inset 0 0 0 2px var(--th-chip-border)",
          }}
        />
        {contact.online && <OnlineIndicator />}
      </div>
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-1">
          <p
            className={`text-sm font-semibold truncate transition-colors duration-200 ${isActive ? "text-[var(--th-text)]" : "text-[var(--th-text-muted)] group-hover:text-[var(--th-text)]"}`}
          >
            {contact.name}
          </p>
          {unread > 0 && (
            <span
              className="min-w-[18px] h-[18px] rounded-full text-[var(--th-on-accent)] text-[9px] font-bold flex items-center justify-center px-0.5 flex-shrink-0"
              style={{ background: "var(--th-badge-unread)" }}
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </div>
        <p className="text-xs truncate transition-colors duration-200 text-[var(--th-text-faint)] group-hover:text-[var(--th-text-muted)]">
          {contact.lastMessage}
        </p>
      </div>
    </button>
    <FavoriteToggleButton
      isStarred={Boolean(contact.isStarred)}
      addLabel={addFavoriteLabel}
      removeLabel={removeFavoriteLabel}
      onToggle={() => onToggleFavorite(contact)}
      className="absolute right-2 top-1/2 -translate-y-1/2"
    />
    </div>
  );
};
