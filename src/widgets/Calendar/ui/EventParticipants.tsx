import { memo, useMemo } from "react";
import { Users, Check, XCircle, Clock3, Crown } from "lucide-react";
import { Avatar, If } from "@shared/ui";
import { useCurrentUser } from "@shared/lib";
import type {
  ICalendarEvent,
  ICalendarEventParticipant,
  TEventParticipantResponse,
} from "@shared/lib/hooks/useCalendarEvents";

interface IProps {
  event: ICalendarEvent | null;
}

const RESPONSE_META: Record<
  TEventParticipantResponse,
  { label: string; className: string }
> = {
  accepted: {
    label: "Принял",
    className:
      "bg-emerald-50! dark:bg-emerald-950/30! text-emerald-600! dark:text-emerald-400!",
  },
  declined: {
    label: "Отклонил",
    className:
      "bg-rose-50! dark:bg-rose-950/30! text-rose-500! dark:text-rose-400!",
  },
  pending: {
    label: "Ожидает",
    className:
      "bg-slate-100! dark:bg-th-high/60! text-slate-500! dark:text-slate-400!",
  },
};

const ResponseIcon = ({ response }: { response: TEventParticipantResponse }) => {
  if (response === "accepted") return <Check size={12} />;
  if (response === "declined") return <XCircle size={12} />;
  return <Clock3 size={12} />;
};

/** Автор события и его участники с ответом каждого (`pivot.response`). */
export const EventParticipants = memo(({ event }: IProps) => {
  const { user } = useCurrentUser();
  const currentUserId = user?.id === undefined ? undefined : String(user.id);

  const rows = useMemo(() => {
    const creator = event?.creator;
    const participants = event?.participants || [];
    const creatorAsParticipant = creator
      ? participants.find((p) => p.id === creator.id)
      : undefined;
    const rest = creator
      ? participants.filter((p) => p.id !== creator.id)
      : participants;

    return [
      ...(creator
        ? [
            {
              // Автор в участниках — берём его запись с `pivot.response`.
              person: creatorAsParticipant ?? creator,
              isAuthor: true,
              isParticipant: !!creatorAsParticipant,
            },
          ]
        : []),
      ...rest.map((person: ICalendarEventParticipant) => ({
        person,
        isAuthor: false,
        isParticipant: true,
      })),
    ];
  }, [event?.creator, event?.participants]);

  return (
    <If is={rows.length > 0}>
      <div className="flex! items-start! gap-3! text-sm!">
        <Users size={15} className="flex-shrink-0! text-slate-400! mt-2!" />
        <div className="flex-1! min-w-0! max-h-52! overflow-y-auto! pr-1! space-y-1!">
          {rows.map(({ person, isAuthor, isParticipant }) => {
            const meta = RESPONSE_META[person.response ?? "pending"];

            return (
              <div
                key={person.id}
                className="flex! items-center! gap-2! py-1!"
              >
                <Avatar
                  colleague={{
                    id: person.id,
                    name: person.name,
                    photo: person.photo || person.avatar,
                    initials: person.initials,
                  }}
                  className="w-7! h-7! text-[10px]! flex-shrink-0!"
                  allowPreview={true}
                />
                <span className="flex-1! min-w-0! truncate! text-slate-700! dark:text-slate-200! font-medium!">
                  {person.name}
                  <If is={!!currentUserId && person.id === currentUserId}>
                    <span className="text-slate-400! dark:text-slate-500! font-normal!">
                      {" "}
                      (вы)
                    </span>
                  </If>
                </span>

                <If is={isAuthor}>
                  <span className="inline-flex! items-center! gap-1! px-2! py-0.5! rounded-full! text-[11px]! font-semibold! bg-th-accent-50! dark:bg-th-accent-950! text-th-accent-600! dark:text-th-accent-400! flex-shrink-0!">
                    <Crown size={12} />
                    Организатор
                  </span>
                </If>

                <If is={isParticipant}>
                  <span
                    className={`inline-flex! items-center! gap-1! px-2! py-0.5! rounded-full! text-[11px]! font-semibold! flex-shrink-0! ${meta.className}`}
                  >
                    <ResponseIcon response={person.response ?? "pending"} />
                    {meta.label}
                  </span>
                </If>
              </div>
            );
          })}
        </div>
      </div>
    </If>
  );
});
