import { Suspense, lazy, useState, useEffect, useMemo, useCallback, memo } from "react";
import { AnimatePresence } from "framer-motion";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api/api-routes";
import { StatsCards } from "./StatsCards";
import { RegistryHeader } from "./RegistryHeader";
import { FilterTabs } from "./FilterTabs";
import { TasksTable } from "./TasksTable";
import type { IPersonalTask, IPersonalTaskForm } from "../model/types";
import { useTasksFilters } from "../lib/useTasksFilters";
import { calculateStats, getFilteredTasks } from "./lib";
import { getThemeInfo, THEME_STORAGE_KEY, readThemeKey } from "@shared/config";
import { SectionEnter } from "./SectionEnter";
import "./style.css";

const CreateTaskModal = lazy(() =>
  import("./CreateTaskModal").then((module) => ({ default: module.CreateTaskModal })),
);
const TaskDetailsModal = lazy(() =>
  import("./TaskDetailsModal").then((module) => ({ default: module.TaskDetailsModal })),
);

interface ITasksResponse {
  data?: IPersonalTask[];
}

const cacheOptions = {
  staleTime: 5 * 60 * 1000,
  refetchOnWindowFocus: false,
};

// Вкладка «Аналитика» считается по тем же задачам: без сброса её кэш до 5 минут показывает старые числа.
const TASK_INVALIDATE_KEYS = [ApiRoutes.PERSONAL_TASKS, ApiRoutes.PERSONAL_ANALYTICS];

const EMPTY_TASKS: IPersonalTask[] = [];

export const PersonalTasksRegistry = memo(() => {
  const { searchInput, appliedSearch, filterTab, sortConfig, changeSearch, changeFilterTab, changeSort } =
    useTasksFilters();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<IPersonalTask | null>(null);
  const [themeKey, setThemeKey] = useState(readThemeKey);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        setThemeKey(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const activeTheme = getThemeInfo(themeKey);

  // Полный список нужен счётчикам: они показывают все задачи, а не найденные.
  const { data: rawTasks } = useGetQuery<undefined, ITasksResponse>({
    url: ApiRoutes.PERSONAL_TASKS,
    useToken: true,
    options: cacheOptions,
  });

  const { data: rawSearchedTasks } = useGetQuery<{ search: string }, ITasksResponse>({
    url: ApiRoutes.PERSONAL_TASKS,
    params: { search: appliedSearch },
    useToken: true,
    options: { ...cacheOptions, enabled: !!appliedSearch, keepPreviousData: true },
  });

  const { mutateAsync: createTask } = useMutationQuery<IPersonalTaskForm>({
    url: ApiRoutes.PERSONAL_TASKS,
    method: "POST",
    messages: { success: "Заметка успешно создана", invalidate: TASK_INVALIDATE_KEYS },
  });

  const { mutateAsync: updateTask } = useMutationQuery<IPersonalTaskForm & { id: number }>({
    url: (task) => `${ApiRoutes.PERSONAL_TASKS}/${task.id}`,
    method: "PUT",
    messages: { success: "Заметка успешно обновлена", invalidate: TASK_INVALIDATE_KEYS },
  });

  const { mutateAsync: deleteTask } = useMutationQuery<number>({
    url: (id) => `${ApiRoutes.PERSONAL_TASKS}/${id}`,
    method: "DELETE",
    messages: { success: "Заметка успешно удалена", invalidate: TASK_INVALIDATE_KEYS },
  });

  const tasks: IPersonalTask[] = useMemo(
    () => rawTasks?.data || EMPTY_TASKS,
    [rawTasks],
  );
  const stats = useMemo(() => calculateStats(tasks), [tasks]);
  const listTasks: IPersonalTask[] = useMemo(
    () => (appliedSearch ? rawSearchedTasks?.data || EMPTY_TASKS : tasks),
    [appliedSearch, rawSearchedTasks, tasks],
  );
  const filteredTasks = useMemo(() => getFilteredTasks(listTasks, filterTab, sortConfig), [listTasks, filterTab, sortConfig]);

  const handleSaveTask = useCallback(async (values: IPersonalTaskForm) => {
    if (activeTask) {
      await updateTask({ id: activeTask.id, ...values });
    } else {
      await createTask(values);
    }
    setIsCreateOpen(false);
    setActiveTask(null);
  }, [activeTask, createTask, updateTask]);

  const handleDeleteTask = useCallback(async (id: number) => {
    await deleteTask(id);
  }, [deleteTask]);

  const handleOpenTask = useCallback((t: IPersonalTask) => {
    setActiveTask(t);
    setIsDetailsOpen(true);
  }, []);

  const handleEditTask = useCallback((t: IPersonalTask) => {
    setActiveTask(t);
    setIsCreateOpen(true);
  }, []);

  const handleCreateTaskClick = useCallback(() => {
    setActiveTask(null);
    setIsCreateOpen(true);
  }, []);

  const handleCloseCreateModal = useCallback(() => {
    setIsCreateOpen(false);
    setActiveTask(null);
  }, []);

  const handleCloseDetailsModal = useCallback(() => {
    setIsDetailsOpen(false);
    setActiveTask(null);
  }, []);

  const handleEditFromDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setIsCreateOpen(true);
  }, []);

  return (
    <div className="w-full! flex! flex-col! gap-4! selection:bg-th-accent-100! selection:text-th-accent-900!">
      <SectionEnter className="flex! flex-col! gap-4!">
        <StatsCards stats={stats} />
        <div className="rounded-3xl! bg-white/40! dark:bg-th-raised/90! backdrop-blur-xl! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! shadow-none! flex! flex-col! overflow-hidden!">
          <RegistryHeader
            taskCount={filteredTasks.length}
            searchQuery={searchInput}
            onSearchChange={changeSearch}
            sortConfig={sortConfig}
            onSortChange={changeSort}
            onCreateClick={handleCreateTaskClick}
            activeTheme={activeTheme}
          />
          <FilterTabs activeTab={filterTab} onTabChange={changeFilterTab} stats={stats} activeTheme={activeTheme} />
          <TasksTable
            tasks={filteredTasks}
            onOpen={handleOpenTask}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
          />
        </div>
      </SectionEnter>

      <AnimatePresence>
        {isCreateOpen && (
          <Suspense fallback={null}>
            <CreateTaskModal
              onClose={handleCloseCreateModal}
              task={activeTask}
              onSave={handleSaveTask}
              isSaving={false}
              activeTheme={activeTheme}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDetailsOpen && (
          <Suspense fallback={null}>
            <TaskDetailsModal
              onClose={handleCloseDetailsModal}
              task={activeTask}
              onEditClick={handleEditFromDetails}
              activeTheme={activeTheme}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
});
