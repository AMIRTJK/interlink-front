import { useState, useMemo } from "react";
import dayjs from "dayjs";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import type { Task, EventResponse } from "@features/tasks";

/** Ответ участника на событие: бэкенд отдаёт его в `participants[].pivot.response`. */
export type TEventParticipantResponse = "pending" | "accepted" | "declined";

export interface ICalendarEventParticipant {
  id: string;
  name: string;
  avatar?: string;
  photo?: string;
  initials?: string;
  response?: TEventParticipantResponse;
  respondedAt?: string;
}

/** Событие календаря: `Task` плюс автор и ответы участников из `GET /events`. */
export interface ICalendarEvent extends Omit<Task, "participants"> {
  creatorId?: string;
  participants?: ICalendarEventParticipant[];
}

type TRawParticipant = EventResponse["participants"][number] & {
  pivot?: { response?: string | null; responded_at?: string | null } | null;
};

type TRawEvent = Omit<EventResponse, "participants"> & {
  creator?: { id: number } | null;
  creator_id?: number | null;
  participants?: TRawParticipant[];
};

const PARTICIPANT_RESPONSES: TEventParticipantResponse[] = [
  "pending",
  "accepted",
  "declined",
];

const toParticipantResponse = (
  value?: string | null
): TEventParticipantResponse | undefined =>
  PARTICIPANT_RESPONSES.find((item) => item === value);

const toCreatorId = (event: TRawEvent): string | undefined => {
  const raw = event.creator?.id ?? event.creator_id;
  return raw === null || raw === undefined ? undefined : String(raw);
};

const mapEventToTask = (event: TRawEvent): ICalendarEvent => {
  const datePart = event.start_at.split("T")[0];
  const timePart = event.start_at.split("T")[1].substring(0, 5);
  const endTimePart = event.end_at
    ? event.end_at.split("T")[1].substring(0, 5)
    : undefined;

  return {
    id: String(event.id),
    title: event.title,
    description: event.description,
    date: datePart,
    time: timePart,
    endTime: endTimePart,
    category: "work",
    color: event.color,
    creatorId: toCreatorId(event),
    participants: (event.participants || []).map((p) => {
      const name = p.full_name || "Без имени";
      const photo = p.photo_url || p.photo_path || undefined;
      const initials = (
        name
          .split(/\s+/)
          .filter(Boolean)
          .map((part) => part[0])
          .slice(0, 2)
          .join("") || "?"
      ).toUpperCase();

      return {
        id: String(p.id),
        name,
        avatar: photo,
        photo,
        initials,
        response: toParticipantResponse(p.pivot?.response),
        respondedAt: p.pivot?.responded_at ?? undefined,
      };
    }),
  };
};

const cacheOptions = {
  staleTime: 5 * 60 * 1000,
  keepPreviousData: true,
  refetchOnWindowFocus: false,
};

export const useCalendarEvents = () => {
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [search, setSearch] = useState("");

  const dateParams = useMemo(() => {
    const gridStart = currentDate.startOf("month").startOf("isoWeek");
    return {
      from: gridStart.format("YYYY-MM-DD"),
      to: gridStart.add(42, "day").format("YYYY-MM-DD"),
      title: search || undefined,
    };
  }, [currentDate, search]);

  const { data, isLoading, refetch } = useGetQuery<
    typeof dateParams,
    { data: TRawEvent[] }
  >({
    url: ApiRoutes.GET_EVENTS,
    params: dateParams,
    useToken: true,
    options: cacheOptions,
  });

  const tasks = useMemo(() => {
    const rawList = Array.isArray(data?.data) ? data.data : [];
    return rawList.map(mapEventToTask);
  }, [data]);

  return {
    tasks,
    currentDate,
    setCurrentDate,
    fetchEvents: refetch,
    isLoading,
    search,
    setSearch,
  };
};
