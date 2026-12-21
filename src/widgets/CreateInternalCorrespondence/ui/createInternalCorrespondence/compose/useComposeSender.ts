import { useState } from "react";

import { useCurrentUser } from "@shared/lib";

interface IParams {
  initialData?: any;
}

/** Отправитель и дата письма для модалки реквизитов. */
export const useComposeSender = ({ initialData }: IParams) => {
  const [docCreator, setDocCreator] = useState<any>(null);
  const { user: currentUser } = useCurrentUser();
  // Отправитель — автор сохранённого письма, а у нового письма — текущий пользователь.
  const composeSender = docCreator || currentUser;
  const composeSenderName: string = composeSender?.full_name || "—";
  const composeSenderPhoto: string | null =
    (composeSender as { photo_url?: string | null } | null)?.photo_url ?? null;
  const composeDateRaw = initialData?.item?.doc_date || initialData?.item?.created_at;
  const composeDate = (composeDateRaw ? new Date(composeDateRaw) : new Date()).toLocaleDateString("ru-RU");

  return {
    docCreator,
    setDocCreator,
    composeSenderName,
    composeSenderPhoto,
    composeDate,
  };
};

export type TComposeSender = ReturnType<typeof useComposeSender>;
