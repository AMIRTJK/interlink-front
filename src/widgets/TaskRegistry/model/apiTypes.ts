// Сырые типы ответов backend /api/v1/tasks — до маппинга в доменную модель.

/* ===================== RAW API TYPES ===================== */

export interface IApiAssignee {
  id: number;
  full_name?: string;
  name?: string;
  position?: string;
  role?: string;
  photo_path?: string | null;
  photo_url?: string | null;
  avatar?: string | null;
  photo?: string | null;
  [key: string]: unknown;
}

export interface IApiAttachment {
  id: number;
  name?: string;
  file_name?: string;
  original_name?: string;
  mime_type?: string | null;
  type?: string | null;
  size?: number | string | null;
  [key: string]: unknown;
}

export interface IApiTask {
  id: number;
  title: string;
  description?: string | null;
  status?: string | null;
  priority?: string | null;
  progress?: number | null;
  tags?: string[] | null;
  due_date?: string | null;
  planned_at?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  sort_order?: number | null;
  is_overdue?: boolean;
  assignees?: IApiAssignee[] | null;
  creator?: IApiAssignee | null;
  attachments?: IApiAttachment[] | null;
  attachments_count?: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface IApiStats {
  total: number;
  new: number;
  in_progress: number;
  review: number;
  completed: number;
  overdue: number;
  active: number;
  priority_breakdown?: Record<string, number>;
}
