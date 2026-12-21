import type { IChatConversation, IChatMember, IChatUser } from "../model";

/**
 * Приводит участника к плоскому виду: у вложенной формы (`{ user, role }`)
 * идентификатором участника является id пользователя, а не строки участия.
 */
export const normalizeMember = (member: IChatMember): IChatMember => {
  if (!member) return member;
  if (!member.user) return member;
  return { ...member, ...member.user, role: member.role };
};

export const normalizeMembers = (members?: IChatMember[] | null): IChatMember[] =>
  (members ?? []).map(normalizeMember);

/** Собеседник личной беседы — единственный участник, кроме меня. */
export const getPeer = (
  conversation: IChatConversation,
  currentUserId: number | null,
): IChatUser | null => {
  if (conversation.type !== "direct") return null;
  const members = normalizeMembers(conversation.members);
  const peer =
    members.find((member) => member.id !== currentUserId) ?? members[0] ?? null;
  return peer ? { ...peer, full_name: peer.full_name ?? "" } : null;
};
