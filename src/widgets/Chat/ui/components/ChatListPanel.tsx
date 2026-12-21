import React from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { If } from "@shared/ui";
import { Contact, LayoutPosition, CHAT_LIST_PANEL_WIDTH } from "../../model";
import { ChatListRail } from "./chatList/ChatListRail";
import { ChatListRow } from "./chatList/ChatListRow";
import "../../style.css";

interface ChatListPanelProps {
  layout: LayoutPosition;
  contacts: Contact[];
  activeContactId: string;
  searchQuery: string;
  isLoading: boolean;
  emptyLabel: string;
  loadingLabel: string;
  searchPlaceholder: string;
  onContactSwitch: (id: string) => void;
  onComposeOpen: () => void;
  onSearchChange: (v: string) => void;
  isDark: boolean;
  /** Ширина в вертикальных макетах, px. По умолчанию — CHAT_LIST_PANEL_WIDTH. */
  width?: number;
  addFavoriteLabel: string;
  removeFavoriteLabel: string;
  onToggleFavorite: (contact: Contact) => void;
}

export const ChatListPanel: React.FC<ChatListPanelProps> = ({
  layout,
  contacts: filteredContacts,
  activeContactId,
  searchQuery,
  isLoading,
  emptyLabel,
  loadingLabel,
  searchPlaceholder,
  onContactSwitch,
  onComposeOpen,
  onSearchChange,
  isDark,
  width = CHAT_LIST_PANEL_WIDTH,
  addFavoriteLabel,
  removeFavoriteLabel,
  onToggleFavorite,
}) => {
  const isHorizontal = layout === "top" || layout === "bottom";

  if (isHorizontal) {
    return (
      <ChatListRail
        layout={layout}
        contacts={filteredContacts}
        activeContactId={activeContactId}
        onContactSwitch={onContactSwitch}
        onComposeOpen={onComposeOpen}
        isDark={isDark}
      />
    );
  }

  // Vertical layout (left / right)
  return (
    <motion.div
      key={`chat-list-${layout}`}
      initial={{
        opacity: 0,
        x: layout === "left" ? -20 : 20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
      }}
      className="flex-shrink-0 flex flex-col overflow-hidden"
      style={{
        width,
        background: "var(--th-sidebar-bg)",
        borderRight:
          layout === "left" ? "1px solid var(--th-sidebar-border)" : undefined,
        borderLeft:
          layout === "right" ? "1px solid var(--th-sidebar-border)" : undefined,
        backdropFilter: "blur(24px)",
      }}
    >
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0 border-b border-[var(--th-divider)]">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--th-text-muted)]">
          Chats
        </span>
      </div>
      {/* Search */}
      <div className="px-3 py-2 flex-shrink-0">
        <div
          className="flex items-center gap-2 rounded-xl px-3 py-2 transition-all duration-200"
          style={{
            background: "var(--th-input-bg)",
            border: "1px solid var(--th-chip-border)",
          }}
        >
          <Search className="w-3.5 h-3.5 flex-shrink-0 text-[var(--th-text-faint)]" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm text-[var(--th-text)] placeholder:text-[var(--th-text-faint)]"
          />
        </div>
      </div>
      {/* Contact list */}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden py-1"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgb(var(--th-accent-rgb) / 0.2) transparent",
        }}
      >
        <If is={isLoading && filteredContacts.length === 0}>
          <p className="text-center text-xs py-6 text-[var(--th-text-faint)]">
            {loadingLabel}
          </p>
        </If>
        <If is={!isLoading && filteredContacts.length === 0}>
          <p className="text-center text-xs py-6 text-[var(--th-text-faint)]">
            {emptyLabel}
          </p>
        </If>
        {filteredContacts.map((contact) => (
          <ChatListRow
            key={contact.id}
            contact={contact}
            activeContactId={activeContactId}
            onContactSwitch={onContactSwitch}
            addFavoriteLabel={addFavoriteLabel}
            removeFavoriteLabel={removeFavoriteLabel}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </motion.div>
  );
};
