export interface IParticipant {
  id: number;
  full_name: string;
  photo_path: string | null;
  photo_url?: string | null;
  permission_names?: string[];
}

/** Событие календаря в том виде, в котором его отдаёт бэкенд. */
export interface IEventResponse {
  id: number;
  title: string;
  description: string;
  start_at: string;
  end_at: string;
  color: string;
  status: string;
  participants: IParticipant[];
  created_at: string;
  updated_at: string;
}

/** Событие или задача, разложенные по дате и времени для показа на экране. */
export interface ITask {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  endTime?: string;
  category?: string;
  color?: string;
  participants?: Array<{
    id: string;
    name: string;
    avatar?: string;
    photo?: string;
    initials?: string;
  }>;
}
