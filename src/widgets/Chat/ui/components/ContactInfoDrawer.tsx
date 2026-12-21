import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Grid3X3, Shield, Trash } from "lucide-react";
import {
  Contact,
  DrawerTab,
  IChatMember,
  TChatMemberRole,
} from "../../model";
import { Translations } from "../../lib/translations";
import type { IChatLabels } from "../../lib/chatMappers";
import { ConversationMediaTab } from "./ConversationMediaTab";
import { GroupMembersPanel } from "./GroupMembersPanel";
import { ContactProfileHeader } from "./contactInfo/ContactProfileHeader";
import { ContactDetails } from "./contactInfo/ContactDetails";
import { ContactMutualGroups } from "./contactInfo/ContactMutualGroups";

interface ContactInfoDrawerProps {
  contact: Contact;
  conversationId: number | null;
  members: IChatMember[];
  currentUserId: number | null;
  onClose: () => void;
  onDeleteConversation: () => void;
  /** Избранное и «не беспокоить» — PATCH /conversations/{id}/settings. */
  onToggleStar: () => void;
  onToggleMute: () => void;
  onAddMembers: (userIds: number[]) => void;
  onRemoveMember: (userId: number) => void;
  onChangeMemberRole: (userId: number, role: TChatMemberRole) => void;
  isDark: boolean;
  labels: IChatLabels;
  t: Translations;
}

export const ContactInfoDrawer: React.FC<ContactInfoDrawerProps> = ({
  contact,
  conversationId,
  members,
  currentUserId,
  onClose,
  onDeleteConversation,
  onToggleStar,
  onToggleMute,
  onAddMembers,
  onRemoveMember,
  onChangeMemberRole,
  isDark,
  labels,
  t,
}) => {
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("info");

  // Форма аватарки группы = число участников; внутренняя обводка на фигуре
  // распадается на куски, поэтому в этом случае остаётся только форма.

  return (
    <motion.div
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="chat-side-panel w-72 flex-shrink-0 border-l flex flex-col overflow-hidden border-[var(--th-divider)]"
      style={{
        background: "var(--th-sidebar-bg)",
        backdropFilter: "blur(24px)",
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0 border-[var(--th-divider)]">
        <h3 className="font-semibold text-sm text-[var(--th-text)]">
          {t.contactInfo}
        </h3>
        <button
          onClick={onClose}
          aria-label="Закрыть карточку контакта"
          className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ease-in-out hover:scale-110 hover:bg-[var(--th-hover-bg-strong)] text-[var(--th-text-muted)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        className="flex border-b flex-shrink-0 border-[var(--th-divider)]"
      >
        <button
          onClick={() => setDrawerTab("info")}
          className={`flex-1 py-2.5 text-xs font-semibold transition-all duration-200 ease-in-out border-b-2 ${drawerTab === "info" ? "border-[rgb(var(--th-accent-rgb))] text-[var(--th-accent-text)]" : "border-transparent text-[var(--th-text-faint)] hover:text-[var(--th-text-muted)]"}`}
        >
          {t.info}
        </button>
        <button
          onClick={() => setDrawerTab("media")}
          className={`flex-1 py-2.5 text-xs font-semibold transition-all duration-200 ease-in-out border-b-2 flex items-center justify-center gap-1.5 ${drawerTab === "media" ? "border-[rgb(var(--th-accent-rgb))] text-[var(--th-accent-text)]" : "border-transparent text-[var(--th-text-faint)] hover:text-[var(--th-text-muted)]"}`}
        >
          <Grid3X3 className="w-3 h-3" />
          <span>{t.media}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {drawerTab === "info" && (
          <div>
            <ContactProfileHeader
              contact={contact}
              onToggleStar={onToggleStar}
              onToggleMute={onToggleMute}
              t={t}
            />

            <ContactDetails contact={contact} t={t} />

            <div
              className="mx-5 border-t my-1 border-[var(--th-divider)]"
            />

            {contact.isGroup && (
              <GroupMembersPanel
                members={members}
                myRole={contact.myRole}
                currentUserId={currentUserId}
                isDark={isDark}
                t={t}
                onAddMembers={onAddMembers}
                onRemoveMember={onRemoveMember}
                onChangeRole={onChangeMemberRole}
              />
            )}

            {contact.mutualGroups && contact.mutualGroups.length > 0 && (
              <ContactMutualGroups groups={contact.mutualGroups} t={t} />
            )}

            <div
              className="mx-5 border-t my-1 border-[var(--th-divider)]"
            />

            <div className="px-5 py-3 space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ease-in-out hover:bg-[var(--th-hover-bg)] text-[var(--th-text-muted)]">
                <Shield className="w-4 h-4 text-[var(--th-text-faint)]" />
                <span className="text-xs">{t.blockContact}</span>
              </button>
              <button
                onClick={onDeleteConversation}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[rgb(var(--th-danger-rgb)/0.15)] text-[rgb(var(--th-danger-rgb))] transition-all duration-200 ease-in-out"
              >
                <Trash className="w-4 h-4" />
                <span className="text-xs font-medium">
                  {t.deleteConversation}
                </span>
              </button>
            </div>
          </div>
        )}

        {drawerTab === "media" && (
          <ConversationMediaTab
            conversationId={conversationId}
            isDark={isDark}
            labels={labels}
            t={t}
          />
        )}
      </div>
    </motion.div>
  );
};
