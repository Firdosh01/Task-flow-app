import { Redirect, useLocalSearchParams } from 'expo-router';

import { toApiError } from '../../../api/errors';
import { Header, Screen } from '../../../components/layout';
import { ErrorState, Loading } from '../../../components/ui';
import { useTask } from '../../../query/useData';
import { TaskForm } from '../../../screens/TaskForm';

export default function EditTask() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTask(id);
  if (task.isError && toApiError(task.error).status === 404) return <Redirect href="/tasks" />;
  if (task.data) return <TaskForm task={task.data} />;
  return (
    <Screen>
      <Header title="Edit Task" />
      {task.isError ? <ErrorState error={task.error} onRetry={task.refetch} /> : <Loading />}
    </Screen>
  );
}
