import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIsDarkMode } from "@shared/lib";
import type {
  EmojiCategory,
  Contact,
  Message,
  MessageAttachment,
  PendingFile,
  ReplyPreview,
  LayoutPosition,
} from "../model";
import { EMOJI_CATEGORIES_KEYS, EMOJI_CATEGORY_EMOJIS } from "../model";
import { Lang, TRANSLATIONS } from "./translations";
import { formatFileSize } from "./chatFormat";
import { createValueStore } from "./valueStore";

// Состояние интерфейса чата: язык, раскладка, открытые панели, выбор файлов.
// Ничего не знает о бэкенде — данные живут в api/ и приходят в компонент рядом.

const LANG_LABELS: Record<Lang, string> = { en: "EN", ru: "RU", tg: "TG" };

/** Отложенная отправка: смещения в минутах от текущего момента. */
const SCHEDULE_OFFSETS = [60, 180, 840, 1080, 2880] as const;

export const useChatUiState = (
  onComposeStateChange?: (isOpen: boolean) => void,
) => {
  const isDark = useIsDarkMode();
  const [lang, setLang] = useState<Lang>("ru");
  const [layout, setLayout] = useState<LayoutPosition>("left");
  const t = TRANSLATIONS[lang];

  const cycleLang = () =>
    setLang((prev) => (prev === "en" ? "ru" : prev === "ru" ? "tg" : "en"));

  const EMOJI_CATEGORIES_LOCALIZED: EmojiCategory[] = useMemo(
    () =>
      EMOJI_CATEGORIES_KEYS.map((key, i) => ({
        label: t[key],
        emojis: EMOJI_CATEGORY_EMOJIS[i] ?? [],
      })),
    [t],
  );

  const SCHEDULE_OPTIONS_LOCALIZED = useMemo(
    () =>
      [t.in1Hour, t.in3Hours, t.tomorrow9am, t.tomorrow6pm, t.monday9am].map(
        (label, i) => ({ label, offset: SCHEDULE_OFFSETS[i] }),
      ),
    [t],
  );

  const [draftStore] = useState(() => createValueStore<string>(""));
  const [hoveredMessageStore] = useState(() => createValueStore<string | null>(null));
  const [activeActionStore] = useState(() => createValueStore<string | null>(null));
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showContactDrawer, setShowContactDrawer] = useState(false);
  const [showMsgSearch, setShowMsgSearch] = useState(false);
  const [msgSearchQuery, setMsgSearchQuery] = useState("");
  const [searchMatchIndex, setSearchMatchIndex] = useState(0);
  const [showPinnedBanner, setShowPinnedBanner] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ReplyPreview | null>(null);
  const [forwardingMsg, setForwardingMsg] = useState<Message | null>(null);
  const [openThreadMsgId, setOpenThreadMsgId] = useState<string | null>(null);
  const [viewingStory, setViewingStory] = useState<Contact | null>(null);
  const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null);
  const [showDeleteConversation, setShowDeleteConversation] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [targetHighlightedMessageId, setTargetHighlightedMessageId] = useState<string | null>(null);
  const [returnToMessageId, setReturnToMessageId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    onComposeStateChange?.(showComposeModal);
  }, [showComposeModal, onComposeStateChange]);

  /**
   * Кладёт файлы в очередь вложений. Сюда сходятся все способы прикрепить файл:
   * выбор через кнопку, вставка из буфера (Ctrl+V) и перетаскивание в поле
   * ввода — обработка у них одна.
   */
  const addFiles = (files: File[]) => {
    if (!files.length) return;
    const mapped: PendingFile[] = files.map((file, index) => {
      let type: MessageAttachment["type"] = "file";
      if (file.type.startsWith("image/")) type = "image";
      else if (file.type.startsWith("video/")) type = "video";
      else if (file.type.startsWith("audio/")) type = "audio";

      // Из буфера обмена файл приходит без имени — собираем его сами, иначе
      // вложение нечем подписать и не с чем отправить.
      const name =
        file.name || `image-${Date.now()}.${file.type.split("/")[1] || "png"}`;
      const entry: PendingFile = {
        id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        size: formatFileSize(file.size),
        type,
        raw: file,
      };
      if (type === "image") entry.preview = URL.createObjectURL(file);
      return entry;
    });

    setPendingFiles((prev) => [...prev, ...mapped]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    addFiles(selected);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePendingFile = (id: string) => {
    setPendingFiles((prev) => {
      const removed = prev.find((f) => f.id === id);
      if (removed?.preview) URL.revokeObjectURL(removed.preview);
      return prev.filter((f) => f.id !== id);
    });
  };

  const clearPendingFiles = () => {
    setPendingFiles((prev) => {
      prev.forEach((file) => {
        if (file.preview) URL.revokeObjectURL(file.preview);
      });
      return [];
    });
  };

  const handleEmojiSelect = (emoji: string) =>
    draftStore.set((prev) => prev + emoji);

  /** Ссылки на узлы сообщений: нужны для перехода к закреплённому и к совпадению поиска. */
  const setMessageRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) messageRefs.current[id] = el;
    else delete messageRefs.current[id];
  }, []);

  const handleMsgSearchChange = (value: string) => {
    setMsgSearchQuery(value);
    setSearchMatchIndex(0);
  };

  return {
    isDark,
    lang,
    setLang,
    cycleLang,
    LANG_LABELS,
    layout,
    setLayout,
    t,
    EMOJI_CATEGORIES_LOCALIZED,
    SCHEDULE_OPTIONS_LOCALIZED,
    draftStore,
    setInput: draftStore.set,
    searchQuery,
    setSearchQuery,
    showEmojiPicker,
    setShowEmojiPicker,
    showSchedulePicker,
    setShowSchedulePicker,
    showAIPanel,
    setShowAIPanel,
    showComposeModal,
    setShowComposeModal,
    showGroupModal,
    setShowGroupModal,
    showContactDrawer,
    setShowContactDrawer,
    showMsgSearch,
    setShowMsgSearch,
    msgSearchQuery,
    handleMsgSearchChange,
    searchMatchIndex,
    setSearchMatchIndex,
    showPinnedBanner,
    setShowPinnedBanner,
    isRecording,
    setIsRecording,
    replyingTo,
    setReplyingTo,
    forwardingMsg,
    setForwardingMsg,
    activeActionStore,
    openThreadMsgId,
    setOpenThreadMsgId,
    viewingStory,
    setViewingStory,
    deletingMsgId,
    setDeletingMsgId,
    showDeleteConversation,
    setShowDeleteConversation,
    hoveredMessageStore,
    pendingFiles,
    addFiles,
    handleFileChange,
    removePendingFile,
    clearPendingFiles,
    handleEmojiSelect,
    fileInputRef,
    scrollRef,
    messageRefs,
    setMessageRef,
    targetHighlightedMessageId,
    setTargetHighlightedMessageId,
    returnToMessageId,
    setReturnToMessageId,
  };
};
