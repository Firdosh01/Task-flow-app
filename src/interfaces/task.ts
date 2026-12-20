import type { Meta } from "./api";
import type { CalendarDay, Priority, TaskStatus } from "./models";

export type TaskInput = {
  projectId: string;
  title: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  startDate?: string | null;
  dueDate: string;
  dueTime?: string;
  progress?: number | null;
  subtasks?: { id?: string; title: string; done?: boolean }[];
};

export type TaskSort =
  | "dueDate"
  | "priority"
  | "createdAt"
  | "updatedAt"
  | "title"
  | "completedAt";

export type TaskView = "all" | "today" | "upcoming" | "overdue" | "completed";

export type TaskQuery = {
  page?: number;
  limit?: number;
  projectId?: string;
  status?: TaskStatus;
  priority?: Priority;
  q?: string;
  dueFrom?: string;
  dueTo?: string;
  excludeCompleted?: boolean;
  includeArchived?: boolean;
  sort?: string;
  date?: string;
  days?: number;
};

export type CalendarQuery = {
  from: string;
  to: string;
  projectId?: string;
  status?: TaskStatus;
  priority?: Priority;
  includeArchived?: boolean;
  page?: number;
  limit?: number;
};

export type TaskMeta = Meta & {
  today?: string;
  timezone?: string;
  date?: string;
  days?: CalendarDay[];
};
