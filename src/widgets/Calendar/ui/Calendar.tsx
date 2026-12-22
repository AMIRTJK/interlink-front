import { Suspense, lazy, useState, useCallback, memo } from "react";
import dayjs, { Dayjs } from "dayjs";
import { CalendarHeader } from "./CalendarHeader";
import { CalendarSidebar } from "./CalendarSidebar";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";
import { DayView } from "./DayView";
import { CreateTaskModal } from "@features/Calendar";
import type { ICalendarEvent } from "../lib/useCalendarEvents";
import { useCalendarEvents } from "../lib/useCalendarEvents";
import { useCalendarUrlState } from "../lib/useCalendarUrlState";
import { useCalendarView } from "../lib/useCalendarView";
import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";

const EventDetailsModal = lazy(() =>
  import("./EventDetailsModal").then((module) => ({ default: module.EventDetailsModal })),
);

export const Calendar = memo(() => {
  const { viewMode, setViewMode, currentDate, setCurrentDate } = useCalendarUrlState();
  const { tasks: serverTasks, fetchEvents } = useCalendarEvents(currentDate);
  const { daysToShow } = useCalendarView({ viewMode, currentDate, onDateChange: setCurrentDate });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ICalendarEvent | null>(null);
  const [selectedDateTime, setSelectedDateTime] = useState<{
    date: Dayjs;
    time: Dayjs;
  } | null>(null);

  // Окна подгружаются при первом открытии и дальше остаются смонтированными:
  // их состояние и незавершённые запросы переживают закрытие.
  const [isCreateMounted, setIsCreateMounted] = useState(false);
  const [isDetailsMounted, setIsDetailsMounted] = useState(false);
  if (isModalOpen && !isCreateMounted) setIsCreateMounted(true);
  if (selectedEvent && !isDetailsMounted) setIsDetailsMounted(true);

  // Use only real tasks from the server (no mock data)
  const allTasks: ICalendarEvent[] = serverTasks || [];

  const { mutate: deleteEvent } = useMutationQuery<string>({
    method: "DELETE",
    url: (eventId) => `${ApiRoutes.GET_EVENTS}/${eventId}`,
    messages: {
      success: "Событие удалено!",
      error: "Не удалось удалить событие",
      invalidate: [ApiRoutes.GET_EVENTS, ApiRoutes.PERSONAL_ANALYTICS],
    },
  });

  const handleDeleteEvent = useCallback(
    (eventId: string) => {
      deleteEvent(eventId);
    },
    [deleteEvent]
  );

  const handleEventClick = useCallback((task: ICalendarEvent) => {
    setSelectedEvent(task);
  }, []);

  const handleCloseEventDetails = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const handleDayClick = useCallback((date: Dayjs, selectedHour?: number) => {
    const finalTime =
      selectedHour !== undefined
        ? dayjs().hour(selectedHour).minute(0)
        : dayjs().hour(9).minute(0);

    setSelectedDateTime({
      date,
      time: finalTime,
    });
    setIsModalOpen(true);
  }, []);

  const handleCreateClick = useCallback(() => {
    setSelectedDateTime({
      date: currentDate,
      time: dayjs().hour(9).minute(0),
    });
    setIsModalOpen(true);
  }, [currentDate]);

  const handleCancelCreate = useCallback(() => {
    setIsModalOpen(false);
    setSelectedDateTime(null);
  }, []);

  const handleTaskCreated = useCallback(() => {
    fetchEvents();
    setIsModalOpen(false);
    setSelectedDateTime(null);
  }, [fetchEvents]);

  const renderActiveView = () => {
    if (viewMode === "month") {
      return (
        <MonthView
          daysToShow={daysToShow}
          tasks={allTasks}
          currentDate={currentDate}
          onDeleteEvent={handleDeleteEvent}
          onDayClick={handleDayClick}
          onEventClick={handleEventClick}
        />
      );
    }
    if (viewMode === "week") {
      return (
        <WeekView
          daysToShow={daysToShow}
          tasks={allTasks}
          onDayClick={handleDayClick}
          onHeaderClick={setCurrentDate}
          onEventClick={handleEventClick}
        />
      );
    }
    return (
      <DayView
        currentDate={currentDate}
        tasks={allTasks}
        onDayClick={handleDayClick}
        onEventClick={handleEventClick}
      />
    );
  };

  return (
    <div className="w-full! flex! flex-col! lg:flex-row! gap-6! p-1!">
      {/* Left Sidebar */}
      <CalendarSidebar
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        tasks={allTasks}
        onCreateEvent={handleCreateClick}
        onEventClick={handleEventClick}
      />

      {/* Main Calendar View Area */}
      <div className="flex-1! flex! flex-col! gap-2! min-w-0!">
        <CalendarHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          currentDate={currentDate}
        />

        <div className="w-full! transition-all! duration-300!">
          {renderActiveView()}
        </div>
      </div>

      {isCreateMounted && (
        <Suspense fallback={null}>
          <CreateTaskModal
            isOpen={isModalOpen}
            onClose={handleCancelCreate}
            selectedDateTime={selectedDateTime}
            onSuccess={handleTaskCreated}
            mode="create"
          />
        </Suspense>
      )}

      {isDetailsMounted && (
        <Suspense fallback={null}>
          <EventDetailsModal
            event={selectedEvent}
            onClose={handleCloseEventDetails}
            onDelete={handleDeleteEvent}
          />
        </Suspense>
      )}
    </div>
  );
});
