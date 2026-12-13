import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import type { Meta, Page } from "../api/client";
import { getDashboard } from "../api/services/dashboard";
import { getHealth } from "../api/services/health";
import {
  getProject,
  getProjectStats,
  listProjects,
  type ProjectQuery,
} from "../api/services/projects";
import {
  type CalendarQuery,
  getCalendar,
  getTask,
  listTasks,
  type TaskQuery,
  type TaskView,
} from "../api/services/tasks";
import { getMe } from "../api/services/user";
import { keys } from "./keys";

const nextPage = <T>({ meta }: Page<T, Meta>) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;
const flatten = <T>(data: { pages: Page<T, Meta>[] }) => {
  // Items can shift between pages while paging, so drop repeats.
  const seen = new Map<string, T>();
  for (const page of data.pages)
    for (const item of page.items) seen.set((item as { id: string }).id, item);
  return { items: [...seen.values()], total: data.pages[0]?.meta.total ?? 0 };
};

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: getMe });
export const useHealth = () =>
  useQuery({
    queryKey: keys.health,
    queryFn: getHealth,
    retry: false,
    staleTime: 10_000,
  });
export const useDashboard = () =>
  useQuery({ queryKey: keys.dashboard, queryFn: getDashboard });

export const useProjects = (query: ProjectQuery = {}, enabled = true) =>
  useInfiniteQuery({
    queryKey: keys.projectList(query),
    queryFn: ({ pageParam }) => listProjects({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    select: flatten,
    placeholderData: keepPreviousData,
    enabled,
  });

export const useProject = (id: string) =>
  useQuery({
    queryKey: keys.project(id),
    queryFn: () => getProject(id),
    enabled: !!id,
  });
export const useProjectStats = (id: string) =>
  useQuery({
    queryKey: keys.projectStats(id),
    queryFn: () => getProjectStats(id),
    enabled: !!id,
  });

export const useTasks = (view: TaskView, query: TaskQuery = {}) =>
  useInfiniteQuery({
    queryKey: keys.taskList(view, query),
    queryFn: ({ pageParam }) => listTasks(view, { ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    select: flatten,
    placeholderData: keepPreviousData,
  });

/** Per-day totals for the range; only one task is requested because just `meta.days` is used. */
export const useCalendarDays = (query: CalendarQuery) =>
  useQuery({
    queryKey: keys.calendar(query),
    queryFn: () => getCalendar({ ...query, limit: 1 }),
    select: (page) => page.meta.days ?? [],
    placeholderData: keepPreviousData,
  });

export const useTask = (id: string) =>
  useQuery({
    queryKey: keys.task(id),
    queryFn: () => getTask(id),
    enabled: !!id,
  });
