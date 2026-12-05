import { useEffect, memo } from "react";
import {
  X,
  Clock,
  Calendar,
  Trash2,
  Check,
  XCircle,
  AlignLeft,
  Users,
  Loader2,
} from "lucide-react";
import { If, Avatar, Tooltip } from "@shared/ui";
import type { ICalendarEvent } from "@shared/lib/hooks/useCalendarEvents";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import { useCalendarTheme } from "../lib/useCalendarTheme";
import { useEventRsvp } from "../lib/useEventRsvp";
import { getEventColor } from "../model";

dayjs.locale("ru");

interface IProps {
  event: ICalendarEvent | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}


export const EventDetailsModal = memo(({ event, onClose, onDelete }: IProps) => {
  const { theme } = useCalendarTheme();
  const {
    rsvpStatus,
    canRespond,
    canDelete,
    isSubmitting,
    pendingResponse,
    submit,
  } = useEventRsvp(event);

  useEffect(() => {
    document.body.style.overflow = event ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [event]);

  const handleAccept = () => submit("accepted");
  const handleDecline = () => submit("declined");

  const handleDelete = () => {
    if (event) {
      onDelete(event.id);
      onClose();
    }
  };

  return (
    <If is={!!event}>
      <div
        className="fixed! inset-0! z-50! flex! items-center! justify-center! p-4! bg-black/40! backdrop-blur-sm!"
        onClick={onClose}
      >
        <div
          className="bg-white! dark:bg-th-base! rounded-3xl! shadow-2xl! w-full! max-w-md! overflow-hidden! animate-in! fade-in! zoom-in! duration-200!"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="h-2! w-full!"
            style={{ backgroundColor: getEventColor(event?.color) }}
          />

          <div className="flex! items-start! justify-between! px-7! pt-6! pb-4!">
            <div className="flex! items-start! gap-3! flex-1! min-w-0!">
              <div
                className="w-3! h-3! rounded-full! flex-shrink-0! mt-1.5!"
                style={{ backgroundColor: getEventColor(event?.color) }}
              />
              <h2 className="text-lg! font-bold! text-slate-800! dark:text-zinc-100! leading-snug! break-words!">
                {event?.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400! hover:text-slate-600! dark:hover:text-zinc-300! p-1.5! rounded-full! hover:bg-slate-100! dark:hover:bg-th-raised! transition-colors! cursor-pointer! flex-shrink-0! ml-3!"
            >
              <X size={18} />
            </button>
          </div>

          <div className="px-7! pb-6! space-y-3!">
            <div className="flex! items-center! gap-3! text-sm! text-slate-500! dark:text-zinc-400!">
              <Clock size={15} className="flex-shrink-0! text-slate-400!" />
              <span>
                {event?.time}
                {event?.endTime ? ` — ${event.endTime}` : ""}
              </span>
            </div>

            <div className="flex! items-center! gap-3! text-sm! text-slate-500! dark:text-zinc-400!">
              <Calendar size={15} className="flex-shrink-0! text-slate-400!" />
              <span>
                {event?.date
                  ? dayjs(event.date).format("D MMMM YYYY")
                  : ""}
              </span>
            </div>

            <If is={!!event?.description}>
              <div className="flex! items-start! gap-3! text-sm! text-slate-500! dark:text-zinc-400!">
                <AlignLeft size={15} className="flex-shrink-0! text-slate-400! mt-0.5!" />
                <p className="leading-relaxed! whitespace-pre-wrap! break-words!">
                  {event?.description}
                </p>
              </div>
            </If>

            <If is={!!event?.participants?.length}>
              <div className="flex! items-start! gap-3! text-sm! text-slate-500! dark:text-zinc-400!">
                <Users size={15} className="flex-shrink-0! text-slate-400! mt-1!" />
                <div className="flex! flex-wrap! items-center! gap-1.5!">
                  {(event?.participants || []).slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="inline-flex! items-center! gap-1.5! pl-1! pr-2.5! py-0.5! bg-slate-100! dark:bg-th-raised! text-slate-700! dark:text-zinc-200! text-xs! font-medium! rounded-full! border! border-zinc-200! dark:border-th-high/50!"
                    >
                      <Avatar
                        colleague={{
                          id: p.id,
                          name: p.name,
                          photo: p.photo || p.avatar,
                          initials: p.initials,
                        }}
                        className="w-5! h-5! text-[9px]!"
                        allowPreview={true}
                      />
                      <span className="max-w-[120px]! truncate!">{p.name}</span>
                    </div>
                  ))}

                  <If is={(event?.participants?.length || 0) > 3}>
                    <Tooltip
                      title={
                        <div className="flex! flex-col! gap-1.5! p-1! max-h-40! overflow-y-auto! min-w-[160px]!">
                          <div className="text-xs! font-semibold! text-slate-400! mb-1! border-b! border-th-high/50! pb-1!">
                            Остальные участники ({(event?.participants?.length || 0) - 3})
                          </div>
                          {(event?.participants || []).slice(3).map((p) => (
                            <div key={p.id} className="flex! items-center! gap-2! py-0.5!">
                              <Avatar
                                colleague={{
                                  id: p.id,
                                  name: p.name,
                                  photo: p.photo || p.avatar,
                                  initials: p.initials,
                                }}
                                className="w-5! h-5! text-[9px]!"
                                allowPreview={false}
                              />
                              <span className="text-xs! text-slate-100! font-medium! truncate!">
                                {p.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      }
                      placement="bottom"
                      color="#1e293b"
                    >
                      <button
                        type="button"
                        className="inline-flex! items-center! justify-center! px-2! py-0.5! bg-slate-200/80! dark:bg-th-high/80! hover:bg-slate-300! dark:hover:bg-th-higher! text-slate-700! dark:text-zinc-200! text-xs! font-semibold! rounded-full! border! border-slate-300/60! dark:border-th-higher/60! transition-colors! cursor-pointer!"
                      >
                        +{(event?.participants?.length || 0) - 3}
                      </button>
                    </Tooltip>
                  </If>
                </div>
              </div>
            </If>

            <If is={rsvpStatus !== null}>
              <div
                className={`flex! items-center! gap-2! text-sm! font-semibold! px-4! py-2.5! rounded-2xl! ${
                  rsvpStatus === "accepted"
                    ? "bg-emerald-50! dark:bg-emerald-950/30! text-emerald-600! dark:text-emerald-400!"
                    : "bg-rose-50! dark:bg-rose-950/30! text-rose-500! dark:text-rose-400!"
                }`}
              >
                <If is={rsvpStatus === "accepted"}>
                  <Check size={15} />
                  <span>Вы приняли это событие</span>
                </If>
                <If is={rsvpStatus === "declined"}>
                  <XCircle size={15} />
                  <span>Вы отклонили это событие</span>
                </If>
              </div>
            </If>
          </div>

          <If is={canDelete || canRespond}>
            <div className="flex! items-center! justify-between! px-7! py-4! border-t! border-zinc-200! dark:border-th-high/50!">
              <div>
                <If is={canDelete}>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex! items-center! gap-1.5! text-rose-500! hover:text-rose-600! dark:hover:text-rose-400! text-sm! font-semibold! transition-colors! cursor-pointer!"
                  >
                    <Trash2 size={15} />
                    <span>Удалить</span>
                  </button>
                </If>
              </div>

              <If is={canRespond}>
                <div className="flex! items-center! gap-2!">
                  <button
                    type="button"
                    onClick={handleDecline}
                    disabled={isSubmitting}
                    className={`flex! items-center! gap-1.5! px-4! py-2! rounded-full! text-sm! font-semibold! border! transition-all! cursor-pointer! disabled:opacity-60! disabled:cursor-not-allowed! ${
                      rsvpStatus === "declined"
                        ? "bg-rose-500! border-rose-500! text-white!"
                        : "border-zinc-200! dark:border-th-high/50! text-slate-600! dark:text-zinc-400! hover:bg-rose-50! dark:hover:bg-rose-950/20! hover:border-rose-300! hover:text-rose-500!"
                    }`}
                  >
                    <If is={pendingResponse === "declined"}>
                      <Loader2 size={15} className="animate-spin!" />
                    </If>
                    <If is={pendingResponse !== "declined"}>
                      <XCircle size={15} />
                    </If>
                    <span>Отклонить</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={isSubmitting}
                    className={`flex! items-center! gap-1.5! px-4! py-2! rounded-full! text-sm! font-semibold! border! transition-all! cursor-pointer! disabled:opacity-60! disabled:cursor-not-allowed! ${
                      rsvpStatus === "accepted"
                        ? `bg-gradient-to-r! ${theme.gradient} border-transparent! text-white!`
                        : "border-zinc-200! dark:border-th-high/50! text-slate-600! dark:text-zinc-400! hover:bg-emerald-50! dark:hover:bg-emerald-950/20! hover:border-emerald-300! hover:text-emerald-600!"
                    }`}
                  >
                    <If is={pendingResponse === "accepted"}>
                      <Loader2 size={15} className="animate-spin!" />
                    </If>
                    <If is={pendingResponse !== "accepted"}>
                      <Check size={15} />
                    </If>
                    <span>Принять</span>
                  </button>
                </div>
              </If>
            </div>
          </If>
        </div>
      </div>
    </If>
  );
});
