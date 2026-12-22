import { Contact, Message, ReplyPreview } from "../../../model";
import { Lang, Translations } from "../../../lib/translations";
import type { IValueStore } from "../../../lib/valueStore";

/**
 * То, что пузырю нужно знать о беседе. Карточка беседы целиком меняется с каждым
 * новым сообщением и счётчиком и перерисовывала бы всю ленту.
 */
export type TFeedContact = Pick<Contact, "name" | "avatar" | "isGroup">;

export interface IChatMessageItemProps {
  msg: Message;
  isMe: boolean;
  activeContact: TFeedContact;
  /** Сообщение под курсором и сообщение с открытым меню: подписка, а не проп. */
  hoveredMessageStore: IValueStore<string | null>;
  activeActionStore: IValueStore<string | null>;
  isDark: boolean;
  lang: Lang;
  t: Translations;
  highlighted: boolean;
  currentMatchMsg: boolean;
  handleReaction: (msgId: string, emoji: string) => void;
  handlePinMessage: (msgId: string) => void;
  setReplyingTo: (reply: ReplyPreview | null) => void;
  setForwardingMsg: (msg: Message | null) => void;
  onMoveMessage?: (msgId: string) => void;
  setDeletingMsgId: (id: string | null) => void;
  setOpenThreadMsgId: (id: string | null) => void;
  setShowContactDrawer: (show: boolean) => void;
  formatRepliesCount: (count: number, lang: Lang) => string;
  /** Сколько ответов треда человек ещё не видел. */
  unreadReplies: number;
  setMessageRef: (id: string, el: HTMLDivElement | null) => void;
  isTargetHighlighted: boolean;
  onJumpToMessage?: (targetId: string, returnFromId?: string) => void;
}
