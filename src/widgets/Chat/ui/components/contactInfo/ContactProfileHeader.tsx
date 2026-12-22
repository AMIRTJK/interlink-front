import { Bell, Phone, Star, Video } from "lucide-react";
import { Contact } from "../../../model";
import { Translations } from "../../../lib/translations";
import { buildInitialsAvatar } from "../../../lib/chatFormat";
import { OnlineIndicator } from "../OnlineIndicator";
import { Tooltip } from "@shared/ui";

interface IProps {
  contact: Contact;
  onToggleStar: () => void;
  onToggleMute: () => void;
  t: Translations;
}

/** Шапка карточки: аватар, имя, статус и быстрые действия. */
export const ContactProfileHeader = ({
  contact,
  onToggleStar,
  onToggleMute,
  t,
}: IProps) => {
  const quickActions = [
    { icon: <Phone className="w-4 h-4" />, label: t.call, onClick: undefined },
    { icon: <Video className="w-4 h-4" />, label: t.video, onClick: undefined },
    {
      icon: <Bell className="w-4 h-4" />,
      label: t.mute,
      onClick: onToggleMute,
      isActive: contact.isMuted,
    },
    {
      icon: <Star className="w-4 h-4" />,
      label: contact.isStarred ? t.removeFromFavorites : t.addToFavorites,
      onClick: onToggleStar,
      isActive: contact.isStarred,
    },
  ];

  return (
    <div
      className="flex flex-col items-center px-5 pt-6 pb-4"
      style={{
        background:
          "linear-gradient(180deg, var(--th-accent-soft), transparent)",
      }}
    >
      <div className="relative mb-3">
        <img
          src={contact.avatar}
          alt=""
          decoding="async"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              buildInitialsAvatar(contact.name);
          }}
          className="w-20 h-20 object-cover shadow-md overflow-hidden rounded-full"
          style={{
            boxShadow: "inset 0 0 0 3px rgb(var(--th-accent-rgb) / 0.6)",
          }}
        />
        {contact.online && <OnlineIndicator sizeClass="h-4 w-4" />}
      </div>
      <h2 className="font-bold text-lg leading-tight text-center text-[var(--th-text)]">
        {contact.name}
      </h2>
      <p className="text-xs mt-0.5 text-[var(--th-text-muted)]">
        {contact.isGroup
          ? `${contact.membersCount ?? 0} ${t.contacts}`
          : contact.online
            ? t.online
            : t.lastSeen}
      </p>
      {contact.position && (
        <p className="text-xs text-center mt-1 text-[var(--th-text-muted)]">
          {contact.position}
        </p>
      )}
      {contact.bio && (
        <p className="text-xs text-center mt-2 leading-relaxed px-2 text-[var(--th-text-muted)]">
          {contact.bio}
        </p>
      )}

      <div className="flex gap-3 mt-4">
        {quickActions.map((action) => {
          const isDisabled = !action.onClick;
          return (
            <Tooltip key={action.label} title={isDisabled ? "Звонки временно недоступны" : undefined}>
              {/* Подсказку держит обёртка: у отключённой кнопки нет событий наведения. */}
              <span className="inline-flex">
                <button
                  disabled={isDisabled}
                  onClick={action.onClick}
                  aria-label={action.label}
                  aria-pressed={action.isActive}
                  className={`flex flex-col items-center gap-1 group ${isDisabled ? "opacity-40 cursor-not-allowed" : ""}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ease-in-out ${isDisabled ? "" : "group-hover:scale-110"} ${action.isActive ? "text-[var(--th-on-accent)]" : "text-[var(--th-accent-text)]"}`}
                    style={{
                      background: action.isActive
                        ? "linear-gradient(135deg, rgb(var(--th-accent-rgb)), rgb(var(--th-accent-3-rgb)))"
                        : "var(--th-accent-soft)",
                      border: "1px solid var(--th-accent-border)",
                    }}
                  >
                    {action.icon}
                  </div>
                  <span className="max-w-16 text-center leading-tight text-[10px] text-[var(--th-text-faint)]">
                    {action.label}
                  </span>
                </button>
              </span>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};
