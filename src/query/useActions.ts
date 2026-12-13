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
import type { UploadImage } from "../api/upload";
import { useAuth } from "../auth/AuthProvider";
import type { Priority, Project, Task, TaskStatus } from "../data/types";
import { keys } from "./keys";

/* Write hooks. Each one refreshes every view that the change can affect. */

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
    /** `avatar`: a new image, `null` to remove it, or `undefined` to leave it. */
    mutationFn: async ({
      changes,
      avatar,
    }: {
      changes: userApi.ProfileChanges;
      avatar?: UploadImage | null;
    }) => {
      if (Object.keys(changes).length)
        client.setQueryData(keys.me, await userApi.updateMe(changes));
      if (avatar)
        client.setQueryData(keys.me, await userApi.uploadAvatar(avatar));
      else if (avatar === null)
        client.setQueryData(keys.me, await userApi.removeAvatar());
    },
    meta: { silent: true },
  });
};

/* ---------- projects ---------- */

export const useSaveProject = () => {
  const client = useQueryClient();
  return useMutation({
    /**
     * Creates or updates, then applies the cover. The cover is a separate request, so its
     * failure is returned rather than thrown: the project itself has already been saved.
     */
    mutationFn: async ({
      id,
      input,
      cover,
    }: {
      id?: string;
      input: projectsApi.ProjectInput;
      cover?: UploadImage | null;
    }) => {
      const project = id
        ? await projectsApi.updateProject(id, input)
        : await projectsApi.createProject(input);
      let coverError: unknown;
      try {
        if (cover) await projectsApi.uploadProjectCover(project.id, cover);
        else if (cover === null)
          await projectsApi.removeProjectCover(project.id);
      } catch (error) {
        coverError = error;
      }
      return { project, coverError };
    },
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
    mutationFn: ({
      id,
      input,
    }: {
      id?: string;
      input: Partial<tasksApi.TaskInput>;
    }) =>
      id
        ? tasksApi.updateTask(id, input)
        : tasksApi.createTask(input as tasksApi.TaskInput),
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

/** Single-field and checklist updates from Task Details. */
export const useTaskChange = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (change: TaskChange) => apply(id, change),
    // Quick taps run one after another, which avoids edit conflicts on the server.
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
