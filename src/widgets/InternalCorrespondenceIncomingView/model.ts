// Визирующие входящего письма. Бэкенд отдаёт списки как в «плоском» виде
// (массив пользователей), так и в пагинированном (data/items) — приводим к
// одному типу, чтобы UI не зависел от формы ответа.

export interface IVisorUser {
  id: number;
  full_name: string;
  position?: string;
  phone?: string;
  invited_at?: string;
}

export const VISOR_INVITE_HINT =
  "Поручение доступно после приглашения визирующего";

interface IServerVisorUser {
  id?: number | string;
  full_name?: string;
  last_name?: string;
  first_name?: string;
  position?: string;
  phone?: string;
}

/** Визирующий в ответе: сам пользователь либо запись приглашения с ним внутри. */
export interface IServerVisor extends IServerVisorUser {
  user_id?: number | string;
  user?: IServerVisorUser | null;
  visor?: IServerVisorUser | null;
  invited_user?: IServerVisorUser | null;
  invited_at?: string;
  created_at?: string;
}

type TServerVisorPayload =
  | IServerVisor[]
  | { data?: IServerVisor[]; items?: IServerVisor[]; visors?: IServerVisor[] };

export const extractVisorList = (raw: unknown): IServerVisor[] => {
  const payload = (raw as { data?: TServerVisorPayload } | undefined)?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.visors)) return payload.visors;
  return [];
};

export const normalizeVisor = (raw: IServerVisor): IVisorUser => {
  const user = raw?.user || raw?.visor || raw?.invited_user || raw;
  const fullName =
    user?.full_name ||
    [user?.last_name, user?.first_name].filter(Boolean).join(" ") ||
    "Без имени";

  return {
    id: Number(user?.id ?? raw?.user_id ?? 0),
    full_name: fullName,
    position: user?.position || undefined,
    phone: user?.phone || undefined,
    invited_at: raw?.invited_at || raw?.created_at || undefined,
  };
};

export const normalizeVisors = (raw: unknown): IVisorUser[] =>
  extractVisorList(raw)
    .map(normalizeVisor)
    .filter((visor) => visor.id > 0);

export const formatVisorDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** Инициалы на аватарах экрана: «??» без имени, две буквы у имени из одного слова. */
export const INITIALS_OPTIONS = { fallback: "??", singleWordLetters: 2 } as const;
