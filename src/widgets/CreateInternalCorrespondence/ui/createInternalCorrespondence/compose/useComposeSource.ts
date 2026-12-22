import { useMemo } from "react";
import type { Location } from "react-router-dom";

import {
  stripDocLayout,
  type ICorrespondenceDetails,
} from "@entities/correspondence";

interface IParams {
  location: Pick<Location, "state">;
  initialData?: ICorrespondenceDetails;
}

/**
 * Исходное письмо для «Ответить»/«Перенаправить»: контекст из navigate state
 * до сохранения и из сохранённого письма после.
 */
export const useComposeSource = ({ location, initialData }: IParams) => {
  // Контекст «Ответить»/«Перенаправить»: данные исходного входящего письма
  // приходят через navigate state со страницы просмотра входящего.
  const composeState = (location.state || null) as {
    composeMode?: "reply" | "forward";
    sourceLetter?: {
      id?: string | number;
      subject?: string;
      creator?: {
        id?: string | number;
        full_name?: string;
        position?: string;
        department?: string;
      };
      senderName?: string;
      date?: string;
      status?: string;
      priority?: string;
      inboundNumber?: string;
      body?: string;
    };
  } | null;
  const composeMode = composeState?.composeMode;
  const sourceLetter = composeState?.sourceLetter;

  // Связь ответа/пересылки с исходным письмом. Контекст приходит двумя путями:
  // со страницы просмотра входящего (composeMode + sourceLetter.id) либо из
  // реестра исходящих (source_correspondence_id + link_type напрямую в state).
  // Нормализуем к паре полей бэкенда — их всегда передаём вместе.
  const linkState = (location.state || null) as {
    source_correspondence_id?: string | number;
    link_type?: "reply" | "forward";
  } | null;
  const sourceCorrespondenceId =
    linkState?.source_correspondence_id ?? sourceLetter?.id ?? null;
  const linkType: "reply" | "forward" | null =
    linkState?.link_type ?? composeMode ?? null;

  // Блок «Исходное письмо» показываем не только ДО сохранения (из navigate
  // state), но и ПОСЛЕ — GET уже отдаёт link_type + source_document связанного
  // письма. Здесь собираем поля для панели из сохранённого ответа как фолбэк.
  // ВАЖНО: только для отображения. Префилл темы/получателей и боковой A4-показ
  // исходного письма ниже завязаны строго на navigate state (composeMode/
  // sourceLetter), чтобы при открытии готового черновика ничего не перетиралось.
  const savedItem = initialData?.item;
  const savedLinkType: "reply" | "forward" | null =
    savedItem?.link_type === "reply" || savedItem?.link_type === "forward"
      ? savedItem.link_type
      : null;
  const savedSourceDoc = savedItem?.source_document;
  // Тело исходного письма source_document не содержит — достаём из incoming_links.
  const savedSourceBody: string | undefined =
    savedItem?.incoming_links?.find(
      (l) => Number(l?.incoming_id) === Number(savedSourceDoc?.id),
    )?.incoming?.body ?? undefined;

  const panelMode: "reply" | "forward" | undefined =
    composeMode ?? savedLinkType ?? undefined;
  const panelSource = sourceLetter
    ? sourceLetter
    : savedSourceDoc
      ? {
          id: savedSourceDoc.id,
          subject: savedSourceDoc.subject,
          creator: savedSourceDoc.creator,
          senderName: savedSourceDoc.creator?.full_name,
          date: savedSourceDoc.sent_at
            ? new Date(savedSourceDoc.sent_at).toLocaleDateString("ru-RU")
            : savedSourceDoc.created_at
              ? new Date(savedSourceDoc.created_at).toLocaleDateString("ru-RU")
              : "—",
          status: savedSourceDoc.status,
          priority: undefined as string | undefined,
          inboundNumber:
            savedSourceDoc.reg_number || savedSourceDoc.tracking_number || "—",
          body: savedSourceBody,
        }
      : undefined;

  // Исходное письмо могло быть создано этим же редактором — снимаем служебный
  // маркер раскладки, чтобы он не попадал в боковой просмотр и его пагинацию.
  const panelSourceBody = useMemo(
    () => stripDocLayout(panelSource?.body),
    [panelSource?.body],
  );
  return {
    composeMode,
    sourceLetter,
    sourceCorrespondenceId,
    linkType,
    panelMode,
    panelSource,
    panelSourceBody,
  };
};

export type TComposeSource = ReturnType<typeof useComposeSource>;
