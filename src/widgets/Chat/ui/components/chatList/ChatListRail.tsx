import { Plus } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { Contact, LayoutPosition } from "../../../model";
import { buildInitialsAvatar } from "../../../lib/chatFormat";
import { OnlineIndicator } from "../OnlineIndicator";

interface IProps {
  layout: LayoutPosition;
  contacts: Contact[];
  activeContactId: string;
  onContactSwitch: (id: string) => void;
  onComposeOpen: () => void;
  isDark: boolean;
}

/** Горизонтальная полоса аватарок для макетов «сверху» и «снизу». */
export const ChatListRail = ({
  layout,
  contacts: filteredContacts,
  activeContactId,
  onContactSwitch,
  onComposeOpen,
  isDark,
}: IProps) => (
  <div
    className="flex-shrink-0 flex flex-col overflow-hidden"
    style={{
      // Полоса аватарок тонируется акцентом активной темы: на светлой
      // подложке акцент насыщеннее, на тёмной — глубже, за это отвечает
      // токен --th-rail-bg.
      background: "var(--th-rail-bg)",
      borderTop:
        layout === "bottom" ? "1px solid var(--th-rail-border)" : undefined,
      borderBottom:
        layout === "top" ? "1px solid var(--th-rail-border)" : undefined,
      backdropFilter: "blur(20px)",
      height: "80px",
    }}
  >
    <div
      className="flex items-center gap-2 px-4 py-2 h-full overflow-x-auto"
      style={{ scrollbarWidth: "none" }}
    >
      <Tooltip title="Новое сообщение">
        <button
          type="button"
          onClick={onComposeOpen}
          aria-label="Новое сообщение"
          className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ease-in-out hover:scale-110 hover:bg-[var(--th-hover-bg-strong)]"
          style={{
            // Кнопка и разделитель держатся на акценте темы, а не на
            // нейтральном чёрном: на тонированной полосе он выглядит грязным.
            background: "rgb(var(--th-accent-rgb) / 0.08)",
            border: "2px dashed var(--th-accent-border)",
          }}
        >
          <Plus className="w-4 h-4 text-[var(--th-accent-text)]" />
        </button>
      </Tooltip>
      <div
        className="w-px h-8 mx-1 flex-shrink-0"
        style={{ background: "rgb(var(--th-accent-rgb) / 0.22)" }}
      />
      {filteredContacts.map((contact) => {
        const isActive = contact.id === activeContactId;
        const unread = contact.unreadCount || 0;
        return (
          <button
            key={contact.id}
            onClick={() => onContactSwitch(contact.id)}
            aria-label={contact.name}
            className="chat-avatar-button relative flex-shrink-0 flex flex-col items-center gap-1 px-1 py-1"
          >
            <span
              className={`chat-avatar${isDark ? " chat-avatar--dark" : ""}${
                isActive ? " chat-avatar--active" : ""
              }`}
            >
              {/* Контур и ореол — оформление: скрыты от скринридера. */}
              <span aria-hidden="true" className="chat-avatar__halo" />
              <span aria-hidden="true" className="chat-avatar__ring" />
              <img
                src={contact.avatar}
                alt={contact.name}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    buildInitialsAvatar(contact.name);
                }}
                className="chat-avatar__img"
              />
              {contact.online && <OnlineIndicator />}
              {unread > 0 && (
                <span
                  className="absolute -top-1 -right-1 z-20 min-w-[18px] h-[18px] rounded-full text-[var(--th-on-accent)] text-[9px] font-bold flex items-center justify-center px-0.5 shadow-md"
                  style={{ background: "var(--th-badge-unread)" }}
                >
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
