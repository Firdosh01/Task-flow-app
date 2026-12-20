import { useLocalSearchParams } from 'expo-router';

import type { GroupId } from '../../interfaces/models';
import { ProjectForm } from '../../screens/ProjectForm';

export default function AddProject() {
  const { group } = useLocalSearchParams<{ group?: GroupId }>();
  return <ProjectForm initialGroup={group} />;
}
