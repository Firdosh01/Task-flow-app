import { useLocalSearchParams } from 'expo-router';

import { TaskForm } from '../../screens/TaskForm';

export default function AddTask() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  return <TaskForm projectId={projectId} />;
}
