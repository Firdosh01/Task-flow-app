/** Shapes returned by the TaskFlow API. */
export type GroupId = "office" | "personal" | "study" | "workout";
export type GroupIcon = "briefcase" | "person" | "book" | "dumbbell";

export type TaskGroup = {
  id: GroupId;
  name: string;
  shortName: string;
  icon: GroupIcon;
  color: string;
  tint: string;
};

export type TaskStatus = "todo" | "progress" | "done";
export type Priority = "low" | "medium" | "high";

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  timezone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectStats = {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  overdue: number;
  percent: number;
};

export type Project = {
  id: string;
  ownerId: string;
  groupId: GroupId;
  name: string;
  description: string;
  coverColor: string | null;
  coverImage: string | null;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  priority: Priority;
  isArchived: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  stats: ProjectStats;
};

export type ProjectDetailStats = ProjectStats & {
  projectId: string;
  byPriority: Record<Priority, number>;
  subtasks: { total: number; completed: number };
  daysRemaining: number;
};

export type ProjectSummary = Pick<
  Project,
  "id" | "name" | "groupId" | "coverColor" | "coverImage" | "isArchived"
>;

export type Subtask = { id: string; title: string; done: boolean };

export type Task = {
  id: string;
  userId: string;
  projectId: string;
  project?: ProjectSummary;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  startDate: string | null;
  dueDate: string;
  dueTime: string;
  progress: number | null;
  subtasks: Subtask[];
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CalendarDay = { date: string; total: number; completed: number };

export type Dashboard = {
  date: string;
  timezone: string;
  projects: {
    total: number;
    inProgress: number;
    completed: number;
    archived: number;
  };
  tasks: ProjectStats;
  today: ProjectStats;
  groups: {
    groupId: GroupId;
    projects: number;
    total: number;
    percent: number;
  }[];
  inProgressProjects: Project[];
  upcomingDeadlines: { tasks: Task[]; projects: Project[] };
};
