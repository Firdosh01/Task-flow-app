export const keys = {
  me: ['me'] as const,
  health: ['health'] as const,
  dashboard: ['dashboard'] as const,
  projects: ['projects'] as const,
  projectList: (query: object) => ['projects', 'list', query] as const,
  project: (id: string) => ['projects', 'detail', id] as const,
  projectStats: (id: string) => ['projects', 'stats', id] as const,
  tasks: ['tasks'] as const,
  taskList: (view: string, query: object) => ['tasks', 'list', view, query] as const,
  calendar: (query: object) => ['tasks', 'calendar', query] as const,
  task: (id: string) => ['tasks', 'detail', id] as const,
};
