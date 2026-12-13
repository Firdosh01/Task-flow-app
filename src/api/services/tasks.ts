import type { CalendarDay, Priority, Task, TaskStatus } from "../../data/types";
import { del, get, getPage, type Meta, patch, post } from "../client";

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
  /** Comma separated; prefix a key with `-` for descending. */
  sort?: string;
  /** `today` view only. */
  date?: string;
  /** `upcoming` view only. */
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

export const normalizeTask = (task: Task): Task => ({
  ...task,
  subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
});

const one = async (promise: Promise<Task>) => normalizeTask(await promise);

export const listTasks = (view: TaskView, query: TaskQuery) =>
  getPage<Task, TaskMeta>(
    view === "all" ? "/tasks" : `/tasks/${view}`,
    query,
    normalizeTask,
  );

export const getCalendar = (query: CalendarQuery) =>
  getPage<Task, TaskMeta>("/tasks/calendar", query, normalizeTask);

export const getTask = (id: string) => one(get<Task>(`/tasks/${id}`));

export const createTask = (body: TaskInput) => one(post<Task>("/tasks", body));

export const updateTask = (id: string, body: Partial<TaskInput>) =>
  one(patch<Task>(`/tasks/${id}`, body));

export const deleteTask = (id: string) => del<{ id: string }>(`/tasks/${id}`);

export const setTaskStatus = (id: string, status: TaskStatus) =>
  one(patch<Task>(`/tasks/${id}/status`, { status }));

export const setTaskPriority = (id: string, priority: Priority) =>
  one(patch<Task>(`/tasks/${id}/priority`, { priority }));

export const setTaskDueDate = (id: string, dueDate: string, dueTime?: string) =>
  one(patch<Task>(`/tasks/${id}/due-date`, { dueDate, dueTime }));

export const moveTask = (id: string, projectId: string) =>
  one(patch<Task>(`/tasks/${id}/project`, { projectId }));

export const setTaskCompleted = (id: string, completed: boolean) =>
  one(patch<Task>(`/tasks/${id}/complete`, { completed }));

export const addSubtask = (id: string, title: string) =>
  one(post<Task>(`/tasks/${id}/subtasks`, { title, done: false }));

export const updateSubtask = (
  id: string,
  subtaskId: string,
  changes: { title?: string; done?: boolean },
) => one(patch<Task>(`/tasks/${id}/subtasks/${subtaskId}`, changes));

export const deleteSubtask = (id: string, subtaskId: string) =>
  one(del<Task>(`/tasks/${id}/subtasks/${subtaskId}`));
