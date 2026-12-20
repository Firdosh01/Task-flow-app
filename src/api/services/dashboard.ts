import type { Dashboard } from '../../interfaces/models';
import { get } from '../client';
import { normalizeProject } from './projects';
import { normalizeTask } from './tasks';

const NO_COUNTS = { total: 0, completed: 0, inProgress: 0, pending: 0, overdue: 0, percent: 0 };
const NO_PROJECTS = { total: 0, inProgress: 0, completed: 0, archived: 0 };

export async function getDashboard(): Promise<Dashboard> {
  const data = await get<Dashboard>('/dashboard');
  return {
    ...data,
    projects: { ...NO_PROJECTS, ...data.projects },
    tasks: { ...NO_COUNTS, ...data.tasks },
    today: { ...NO_COUNTS, ...data.today },
    groups: data.groups ?? [],
    inProgressProjects: (data.inProgressProjects ?? []).map(normalizeProject),
    upcomingDeadlines: {
      tasks: (data.upcomingDeadlines?.tasks ?? []).map(normalizeTask),
      projects: (data.upcomingDeadlines?.projects ?? []).map(normalizeProject),
    },
  };
}
