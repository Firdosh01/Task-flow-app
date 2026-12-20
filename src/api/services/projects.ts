import type { Project, ProjectDetailStats } from "../../interfaces/models";
import type {
  ProjectInput,
  ProjectQuery,
} from "../../interfaces/project";
import { del, get, getPage, patch, post } from "../client";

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
