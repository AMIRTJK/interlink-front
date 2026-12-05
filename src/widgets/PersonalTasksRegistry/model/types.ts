export type TPriority = "low" | "medium" | "high" | "critical";

export type TTaskStatus = "new" | "in_progress" | "review" | "completed" | "overdue";

export interface IPersonalTask {
  id: number;
  title: string;
  description: string;
  status: TTaskStatus;
  base_status?: TTaskStatus;
  priority: TPriority;
  progress?: number;
  progress_is_manual?: boolean;
  due_date: string;
  dueDate?: string;
  tags: string[];
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export interface IPersonalTaskForm {
  title: string;
  description: string;
  status: TTaskStatus;
  base_status?: TTaskStatus;
  priority: TPriority;
  /** `null` возвращает задачу к автоматическому расчёту прогресса по статусу. */
  progress?: number | null;
  due_date: string;
  tags: string[];
}

export type TSortField = "dueDate" | "priority" | "status";

export interface ISortConfig {
  field: TSortField;
  order: "asc" | "desc";
}

export type TFilterTab = "all" | "new" | "in_progress" | "review" | "completed" | "overdue" | "active";
