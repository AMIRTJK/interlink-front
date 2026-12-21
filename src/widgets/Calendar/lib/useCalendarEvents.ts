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
  creator?: ICalendarEventParticipant;
  participants?: ICalendarEventParticipant[];
}

type TRawPerson = {
  id: number | string;
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  photo_url?: string | null;
  photo_path?: string | null;
  pivot?: { response?: string | null; responded_at?: string | null } | null;
};

type TRawParticipant = EventResponse["participants"][number] & {
  pivot?: { response?: string | null; responded_at?: string | null } | null;
};

type TRawEvent = Omit<EventResponse, "participants"> & {
  creator?: TRawPerson | null;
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

/** Автор и участник приходят одинаковой формой — различает их только `pivot`. */
const mapPerson = (person: TRawPerson): ICalendarEventParticipant => {
  const name =
    person.full_name ||
    [person.first_name, person.last_name].filter(Boolean).join(" ") ||
    "Без имени";
  const photo = person.photo_url || person.photo_path || undefined;
  const initials = (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("") || "?"
  ).toUpperCase();

  return {
    id: String(person.id),
    name,
    avatar: photo,
    photo,
    initials,
    response: toParticipantResponse(person.pivot?.response),
    respondedAt: person.pivot?.responded_at ?? undefined,
  };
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
    creator: event.creator ? mapPerson(event.creator) : undefined,
    participants: (event.participants || []).map(mapPerson),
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
