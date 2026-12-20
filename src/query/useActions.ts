import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { ApiError } from "../api/errors";
import * as authApi from "../api/services/auth";
import * as projectsApi from "../api/services/projects";
import * as tasksApi from "../api/services/tasks";
import * as userApi from "../api/services/user";
import { useAuth } from "../auth/AuthProvider";
import type { Priority, Project, Task, TaskStatus } from "../interfaces/models";
import type { ProjectInput } from "../interfaces/project";
import type { TaskInput } from "../interfaces/task";
import type { ProfileChanges } from "../interfaces/user";
import { keys } from "./keys";

/**
 * Tasks feed project stats and the dashboard, so all three are refreshed together.
 * A deleted item's own queries are skipped: refetching them would only return 404.
 */
const refresh = (client: QueryClient, deletedId?: string) =>
  Promise.all(
    [keys.projects, keys.tasks, keys.dashboard].map((queryKey) =>
      client.invalidateQueries({
        queryKey,
        predicate: (query) => !deletedId || query.queryKey[2] !== deletedId,
      }),
    ),
  );

/* ---------- authentication and account ---------- */

export const useLogin = () => {
  const { start } = useAuth();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: start,
    meta: { silent: true },
  });
};

export const useRegister = () => {
  const { start } = useAuth();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: start,
    meta: { silent: true },
  });
};

export const useForgotPassword = () =>
  useMutation({ mutationFn: authApi.forgotPassword, meta: { silent: true } });

export const useResetPassword = () =>
  useMutation({ mutationFn: authApi.resetPassword, meta: { silent: true } });

export const useSignOut = () => useMutation({ mutationFn: useAuth().signOut });

export const useLogoutAll = () => {
  const { clear } = useAuth();
  return useMutation({ mutationFn: authApi.logoutAll, onSuccess: clear });
};

export const useChangePassword = () =>
  useMutation({ mutationFn: userApi.changePassword, meta: { silent: true } });

export const useDeleteAccount = () => {
  const { clear } = useAuth();
  return useMutation({
    mutationFn: userApi.deleteAccount,
    onSuccess: clear,
    meta: { silent: true },
  });
};

export const useSaveProfile = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ changes }: { changes: ProfileChanges }) => {
      if (Object.keys(changes).length)
        client.setQueryData(keys.me, await userApi.updateMe(changes));
    },
    meta: { silent: true },
  });
};

/* ---------- projects ---------- */

export const useSaveProject = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ProjectInput }) =>
      id
        ? projectsApi.updateProject(id, input)
        : projectsApi.createProject(input),
    onSuccess: () => refresh(client),
    meta: { silent: true },
  });
};

export const useArchiveProject = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      projectsApi.setProjectArchived(id, archived),
    onSuccess: (project: Project) => {
      client.setQueryData(keys.project(project.id), project);
      return refresh(client);
    },
  });
};

export const useDeleteProject = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.deleteProject,
    onSuccess: ({ id }) => refresh(client, id),
  });
};

/* ---------- tasks ---------- */

export const useSaveTask = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: Partial<TaskInput> }) =>
      id
        ? tasksApi.updateTask(id, input)
        : tasksApi.createTask(input as TaskInput),
    onSuccess: (task) => {
      client.setQueryData(keys.task(task.id), task);
      return refresh(client);
    },
    meta: { silent: true },
  });
};

export type TaskChange =
  | { type: "status"; status: TaskStatus }
  | { type: "priority"; priority: Priority }
  | { type: "due"; dueDate: string; dueTime?: string }
  | { type: "project"; projectId: string }
  | { type: "complete"; completed: boolean }
  | { type: "addSubtask"; title: string }
  | { type: "updateSubtask"; subtaskId: string; title?: string; done?: boolean }
  | { type: "deleteSubtask"; subtaskId: string };

function apply(id: string, change: TaskChange): Promise<Task> {
  switch (change.type) {
    case "status":
      return tasksApi.setTaskStatus(id, change.status);
    case "priority":
      return tasksApi.setTaskPriority(id, change.priority);
    case "due":
      return tasksApi.setTaskDueDate(id, change.dueDate, change.dueTime);
    case "project":
      return tasksApi.moveTask(id, change.projectId);
    case "complete":
      return tasksApi.setTaskCompleted(id, change.completed);
    case "addSubtask":
      return tasksApi.addSubtask(id, change.title);
    case "updateSubtask":
      return tasksApi.updateSubtask(id, change.subtaskId, {
        title: change.title,
        done: change.done,
      });
    case "deleteSubtask":
      return tasksApi.deleteSubtask(id, change.subtaskId);
  }
}

export const useTaskChange = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (change: TaskChange) => apply(id, change),
    scope: { id: `task-${id}` },
    onSuccess: async (task) => {
      await client.cancelQueries({ queryKey: keys.task(id) });
      client.setQueryData(keys.task(id), task);
      return refresh(client);
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      )
        refresh(client);
    },
  });
};

export const useDeleteTask = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: ({ id }) => refresh(client, id),
  });
};
