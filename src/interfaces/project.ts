import type { GroupId, Priority, TaskStatus } from "./models";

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
