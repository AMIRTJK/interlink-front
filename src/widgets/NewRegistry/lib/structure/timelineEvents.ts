import { ITimelineEvent } from "./types";

export const getTargetUserName = (event: ITimelineEvent): string => {
  const d = event.data;
  if (!d) return "";

  if (typeof d.approver === "object" && d.approver?.full_name) {
    return d.approver.full_name;
  }
  if (typeof d.signer === "object" && d.signer?.full_name) {
    return d.signer.full_name;
  }
  if (typeof d.visor === "object" && d.visor?.full_name) {
    return d.visor.full_name;
  }
  if (typeof d.target_user === "object" && d.target_user?.full_name) {
    return d.target_user.full_name;
  }
  if (typeof d.invited_user === "object" && d.invited_user?.full_name) {
    return d.invited_user.full_name;
  }
  if (typeof d.user === "object" && d.user?.full_name) {
    return d.user.full_name;
  }
  if (typeof d.recipient === "object" && d.recipient?.full_name) {
    return d.recipient.full_name;
  }
  if (typeof d.recipient === "object" && d.recipient?.user?.full_name) {
    return d.recipient.user.full_name;
  }
  if (typeof d.target_name === "string" && d.target_name.trim()) {
    return d.target_name.trim();
  }
  if (typeof d.user_name === "string" && d.user_name.trim()) {
    return d.user_name.trim();
  }
  if (typeof d.user_full_name === "string" && d.user_full_name.trim()) {
    return d.user_full_name.trim();
  }
  if (typeof d.invited_user_name === "string" && d.invited_user_name.trim()) {
    return d.invited_user_name.trim();
  }
  if (typeof d.visor_name === "string" && d.visor_name.trim()) {
    return d.visor_name.trim();
  }
  if (typeof d.recipient_name === "string" && d.recipient_name.trim()) {
    return d.recipient_name.trim();
  }
  if (typeof d.full_name === "string" && d.full_name.trim()) {
    return d.full_name.trim();
  }
  if (typeof d.name === "string" && d.name.trim()) {
    return d.name.trim();
  }
  return "";
};

export const isInitialVersionEvent = (event: ITimelineEvent): boolean => {
  const isVersionCreated =
    event.type === "version_created" || event.action === "version_created";
  if (!isVersionCreated) return false;

  const raw = event.data?.version ?? event.data?.version_number;
  if (raw === null || raw === undefined || raw === "") return false;
  const str = String(raw).trim().toLowerCase().replace(/^v\.?\s*/i, "").trim();
  return str === "1" || str === "1.0" || str === "1.0.0" || /^1\.0+$/.test(str);
};

export const isDocumentSentEvent = (event: ITimelineEvent): boolean => {
  const type = event.type;
  const action = event.action;
  return (
    type === "document_sent" ||
    action === "sent" ||
    type === "internal_correspondence_sent" ||
    action === "internal_correspondence_sent" ||
    type === "internal_correspondence.sent" ||
    action === "internal_correspondence.sent"
  );
};

export const isVersionSelectedEvent = (event: ITimelineEvent): boolean => {
  const type = event.type;
  const action = event.action;
  return (
    type === "version_selected_for_signature" ||
    type === "version_selected" ||
    action === "version_selected_for_signing" ||
    action === "version_selected"
  );
};

export const filterTimelineEvents = (
  events?: ITimelineEvent[] | null,
): ITimelineEvent[] => {
  if (!Array.isArray(events)) return [];
  let hasBeenSent = false;
  return events.filter((e) => {
    // 1. Никогда не показываем авто-созданную начальную версию 1.0
    if (isInitialVersionEvent(e)) return false;

    // 2. После отправки документа выбор версии для подписи не имеет смысла и скрывается
    if (hasBeenSent && isVersionSelectedEvent(e)) return false;

    if (isDocumentSentEvent(e)) {
      hasBeenSent = true;
    }

    return true;
  });
};
