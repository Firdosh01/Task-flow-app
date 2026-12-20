import { useLocalSearchParams } from 'expo-router';

import { Header, Screen } from '../../../components/layout';
import { ErrorState, Loading } from '../../../components/ui';
import { useProject } from '../../../query/useData';
import { ProjectForm } from '../../../screens/ProjectForm';

export default function EditProject() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const project = useProject(id);
  if (project.data) return <ProjectForm project={project.data} />;
  return (
    <Screen>
      <Header title="Edit Project" />
      {project.isError ? <ErrorState error={project.error} onRetry={project.refetch} /> : <Loading />}
    </Screen>
  );
}
