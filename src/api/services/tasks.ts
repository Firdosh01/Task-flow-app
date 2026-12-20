import type { Priority, Task, TaskStatus } from "../../interfaces/models";
import type {
  CalendarQuery,
  TaskInput,
  TaskMeta,
  TaskQuery,
  TaskView,
} from "../../interfaces/task";
import { del, get, getPage, patch, post } from "../client";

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
