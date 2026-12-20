import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ProjectQuery, ProjectSort } from '../../interfaces/project';
import { Icon } from '../../components/Icon';
import { FilterChips, OptionGroup, SearchField } from '../../components/forms';
import { Header, Screen } from '../../components/layout';
import { Sheet } from '../../components/sheets';
import {
  AppText,
  Button,
  cardStyle,
  EmptyState,
  Enter,
  ErrorState,
  Loading,
  LoadMore,
  PressableScale,
  ProgressBar,
  ProjectLogo,
} from '../../components/ui';
import { groupById, GROUPS } from '../../data/groups';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../data/options';
import type { GroupId, Priority, TaskStatus } from '../../interfaces/models';
import { useProjects } from '../../query/useData';
import { colors, layout, s } from '../../theme';
import { formatLong } from '../../utils/date';
import { useDebounced, useRefresh } from '../../utils/hooks';

type Filter = 'all' | GroupId;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...GROUPS.map((g) => ({ value: g.id, label: g.shortName })),
];

const SORTS: { value: `${'' | '-'}${ProjectSort}`; label: string }[] = [
  { value: '-createdAt', label: 'Newest' },
  { value: '-updatedAt', label: 'Recently updated' },
  { value: 'name', label: 'Name' },
  { value: 'startDate', label: 'Start date' },
  { value: 'dueDate', label: 'Due date' },
  { value: '-priority', label: 'Priority' },
];

type Options = { status: 'all' | TaskStatus; priority: 'all' | Priority; archived: 'false' | 'true' | 'all'; sort: (typeof SORTS)[number]['value'] };
const DEFAULTS: Options = { status: 'all', priority: 'all', archived: 'false', sort: '-createdAt' };

export default function Projects() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ group?: GroupId }>();
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState(DEFAULTS);
  const [filtering, setFiltering] = useState(false);
  const filter: Filter = params.group ?? 'all';
  const q = useDebounced(search.trim());

  const query: ProjectQuery = {
    q: q || undefined,
    groupId: filter === 'all' ? undefined : filter,
    status: options.status === 'all' ? undefined : options.status,
    priority: options.priority === 'all' ? undefined : options.priority,
    archived: options.archived,
    sort: options.sort,
  };
  const projects = useProjects(query);
  const refresh = useRefresh(projects.refetch);
  const items = projects.data?.items ?? [];
  const filtered = JSON.stringify(options) !== JSON.stringify(DEFAULTS);
  const set = (change: Partial<Options>) => setOptions((current) => ({ ...current, ...change }));

  return (
    <Screen>
      <Header title="All Projects" backTo="/home" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingTop: s(10), paddingBottom: layout.tabBarHeight + insets.bottom + s(36) }}>
        <SearchField value={search} onChange={setSearch} placeholder="Search projects" trailing={
          <PressableScale accessibilityLabel="Filter and sort" onPress={() => setFiltering(true)} hitSlop={10}
            style={[styles.filterButton, filtered && styles.filterActive]}>
            <Icon name="dots" size={s(16)} color={filtered ? colors.white : colors.primary} />
          </PressableScale>
        } />
        <View style={styles.filters}>
          <FilterChips options={FILTERS} value={filter} onChange={(group) => router.setParams({ group: group === 'all' ? undefined : group })} />
        </View>

        {items.map((project, i) => {
          const group = groupById(project.groupId);
          return (
            <Enter key={project.id} index={i} style={styles.item}>
              <PressableScale
                accessibilityLabel={project.name}
                onPress={() => router.push({ pathname: '/project/[id]', params: { id: project.id } })}
                style={[cardStyle, styles.card]}>
                <View style={styles.top}>
                  <ProjectLogo project={project} size={40} />
                  <View style={styles.body}>
                    <AppText size={11} color={colors.muted}>{group.name}{project.isArchived ? ' · Archived' : ''}</AppText>
                    <AppText size={14} line={18} numberOfLines={1} style={{ marginTop: s(3) }}>{project.name}</AppText>
                  </View>
                  <AppText size={12} weight="semibold" color={colors.primary}>{project.stats.percent}%</AppText>
                </View>
                <View style={styles.bar}>
                  <ProgressBar percent={project.stats.percent} color={group.color} track={group.tint} height={s(6)} />
                </View>
                <View style={styles.meta}>
                  <AppText size={11} color={colors.muted}>{project.stats.completed}/{project.stats.total} tasks done</AppText>
                  <AppText size={11} color={colors.lavender}>Due {formatLong(project.dueDate)}</AppText>
                </View>
              </PressableScale>
            </Enter>
          );
        })}

        {projects.isPending && <Loading />}
        {projects.isError && !items.length && <ErrorState error={projects.error} onRetry={projects.refetch} />}
        {projects.isSuccess && !items.length && (
          <EmptyState icon="document" title="No projects found" message="Try another search or create a new project." />
        )}
        <LoadMore query={projects} />
        <Button label="New Project" variant="soft" style={styles.add}
          onPress={() => router.push({ pathname: '/project/new', params: params.group ? { group: params.group } : {} })} />
      </ScrollView>

      <Sheet visible={filtering} title="Filter & sort" onClose={() => setFiltering(false)}>
        <View style={styles.options}>
          <OptionGroup label="Status" options={[{ value: 'all', label: 'Any' }, ...STATUS_OPTIONS]} value={options.status}
            onChange={(status) => set({ status })} />
          <OptionGroup label="Priority" options={[{ value: 'all', label: 'Any' }, ...PRIORITY_OPTIONS]} value={options.priority}
            onChange={(priority) => set({ priority })} />
          <OptionGroup label="Archived"
            options={[{ value: 'false', label: 'Active' }, { value: 'true', label: 'Archived' }, { value: 'all', label: 'Both' }]}
            value={options.archived} onChange={(archived) => set({ archived })} />
          <OptionGroup label="Sort by" options={SORTS} value={options.sort} onChange={(sort) => set({ sort })} />
          <Button label="Done" onPress={() => setFiltering(false)} />
          <Button label="Reset" variant="soft" onPress={() => setOptions(DEFAULTS)} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterButton: { width: s(30), height: s(30), borderRadius: s(9), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  filterActive: { backgroundColor: colors.primary },
  filters: { marginTop: s(20), marginBottom: s(20) },
  item: { paddingHorizontal: layout.gutter, marginBottom: s(16) },
  card: { padding: s(16) },
  top: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  body: { flex: 1 },
  bar: { marginTop: s(14) },
  meta: { marginTop: s(10), flexDirection: 'row', justifyContent: 'space-between' },
  add: { marginHorizontal: layout.gutter, marginTop: s(6) },
  options: { gap: s(14) },
});
