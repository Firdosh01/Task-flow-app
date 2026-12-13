import type {
  GroupId,
  Priority,
  Project,
  ProjectDetailStats,
  TaskStatus,
} from "../../data/types";
import { del, get, getPage, patch, post, put } from "../client";
import { imageForm, uploadConfig, type UploadImage } from "../upload";

export type ProjectInput = {
  name: string;
  description?: string;
  groupId?: GroupId;
  coverColor?: string | null;
  startDate: string;
  dueDate: string;
  status?: TaskStatus;
  priority?: Priority;
};

export type ProjectSort =
  | "createdAt"
  | "updatedAt"
  | "name"
  | "startDate"
  | "dueDate"
  | "priority";

export type ProjectQuery = {
  page?: number;
  limit?: number;
  q?: string;
  groupId?: GroupId;
  status?: TaskStatus;
  priority?: Priority;
  archived?: "false" | "true" | "all";
  sort?: ProjectSort | `-${ProjectSort}`;
};

const NO_STATS = {
  total: 0,
  completed: 0,
  inProgress: 0,
  pending: 0,
  overdue: 0,
  percent: 0,
};
export const normalizeProject = (project: Project): Project => ({
  ...project,
  stats: { ...NO_STATS, ...project.stats },
});

const one = async (promise: Promise<Project>) =>
  normalizeProject(await promise);

export const listProjects = (query: ProjectQuery) =>
  getPage<Project>("/projects", query, normalizeProject);

export const getProject = (id: string) => one(get<Project>(`/projects/${id}`));

export const createProject = (body: ProjectInput) =>
  one(post<Project>("/projects", body));

export const updateProject = (id: string, body: Partial<ProjectInput>) =>
  one(patch<Project>(`/projects/${id}`, body));

export const deleteProject = (id: string) =>
  del<{ id: string; deletedTasks: number }>(`/projects/${id}`);

export const setProjectArchived = (id: string, archived: boolean) =>
  one(patch<Project>(`/projects/${id}/${archived ? "archive" : "unarchive"}`));

export const getProjectStats = (id: string) =>
  get<ProjectDetailStats>(`/projects/${id}/stats`);

export const uploadProjectCover = async (id: string, image: UploadImage) =>
  one(
    put<Project>(`/projects/${id}/cover`, await imageForm(image), uploadConfig),
  );

export const removeProjectCover = (id: string) =>
  one(del<Project>(`/projects/${id}/cover`));
