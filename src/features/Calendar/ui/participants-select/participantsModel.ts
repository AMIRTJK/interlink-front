import type { IUserAvatarItem } from "@shared/ui";

export interface IParticipantUser extends IUserAvatarItem {
  id: string | number;
  name: string;
  role?: string;
}
