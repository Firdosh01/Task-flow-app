import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TaskQuery, TaskSort, TaskView } from '../interfaces/task';
import { Icon } from '../components/Icon';
import { FilterChips, OptionGroup, SearchField, SelectCard } from '../components/forms';
import { Header, Screen } from '../components/layout';
import { DateSheet, Sheet } from '../components/sheets';
import { AppText, Button, EmptyState, Enter, ErrorState, Loading, LoadMore, PressableScale, TaskCard } from '../components/ui';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../data/options';
import type { Priority, TaskStatus } from '../interfaces/models';
import { useTasks } from '../query/useData';
import { colors, layout, s } from '../theme';
import { formatLong, today } from '../utils/date';
import { useDebounced, useRefresh } from '../utils/hooks';

type BrowseView = Exclude<TaskView, 'today'>;

const VIEWS: { value: BrowseView; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
];

/** `default` leaves the order to the server, which suits each view. */
const SORTS: { value: 'default' | TaskSort | `-${TaskSort}`; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'dueDate', label: 'Due soonest' },
  { value: '-dueDate', label: 'Due latest' },
  { value: '-priority', label: 'Priority' },
  { value: '-createdAt', label: 'Newest' },
  { value: '-updatedAt', label: 'Recently updated' },
  { value: 'title', label: 'Title' },
  { value: '-completedAt', label: 'Recently completed' },
];

type Options = {
  status: 'all' | TaskStatus;
  priority: 'all' | Priority;
  sort: (typeof SORTS)[number]['value'];
  days: '0' | '7' | '30' | '90';
  completed: 'show' | 'hide';
  archived: 'hide' | 'show';
  dueFrom?: string;
  dueTo?: string;
};
const DEFAULTS: Options = { status: 'all', priority: 'all', sort: 'default', days: '0', completed: 'show', archived: 'hide' };

export default function AllTasks() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ view?: BrowseView; projectId?: string }>();
  const [view, setView] = useState<BrowseView>(params.view ?? 'all');
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState(DEFAULTS);
  const [sheet, setSheet] = useState<'filter' | 'from' | 'to' | null>(null);
  const q = useDebounced(search.trim());

  const query: TaskQuery = {
    projectId: params.projectId,
    q: q || undefined,
    status: view === 'all' && options.status !== 'all' ? options.status : undefined,
    excludeCompleted: view === 'all' && options.completed === 'hide' ? true : undefined,
    priority: options.priority === 'all' ? undefined : options.priority,
    sort: options.sort === 'default' ? undefined : options.sort,
    days: view === 'upcoming' && options.days !== '0' ? Number(options.days) : undefined,
    includeArchived: options.archived === 'show' ? true : undefined,
    dueFrom: options.dueFrom,
    dueTo: options.dueTo,
  };
  const tasks = useTasks(view, query);
  const refresh = useRefresh(tasks.refetch);
  const items = tasks.data?.items ?? [];
  const filtered = JSON.stringify(options) !== JSON.stringify(DEFAULTS);
  const set = (change: Partial<Options>) => setOptions((current) => ({ ...current, ...change }));

  // Modals cannot be stacked reliably, so the date picker replaces the filter sheet for a moment.
  const open = (next: 'filter' | 'from' | 'to') => {
    setSheet(null);
    setTimeout(() => setSheet(next), 350);
  };

  return (
    <Screen>
      <Header title={params.projectId ? 'Project Tasks' : 'All Tasks'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingTop: s(10), paddingBottom: insets.bottom + s(30) }}>
        <SearchField value={search} onChange={setSearch} placeholder="Search tasks" trailing={
          <PressableScale accessibilityLabel="Filter and sort" onPress={() => setSheet('filter')} hitSlop={10}
            style={[styles.filterButton, filtered && styles.filterActive]}>
            <Icon name="dots" size={s(16)} color={filtered ? colors.white : colors.primary} />
          </PressableScale>
        } />
        <View style={styles.views}><FilterChips options={VIEWS} value={view} onChange={setView} /></View>

        {tasks.isSuccess && !!items.length && (
          <AppText size={11} color={colors.muted} style={styles.total}>
            {tasks.data.total} {tasks.data.total === 1 ? 'task' : 'tasks'}
          </AppText>
        )}
        {items.map((task, i) => (
          <Enter key={task.id} index={i} style={styles.item}>
            <TaskCard task={task} showDate />
          </Enter>
        ))}
        {tasks.isPending && <Loading />}
        {tasks.isError && !items.length && <ErrorState error={tasks.error} onRetry={tasks.refetch} />}
        {tasks.isSuccess && !items.length && (
          <EmptyState icon="check" title="No tasks found" message="Try another view, search or filter." />
        )}
        <LoadMore query={tasks} />
      </ScrollView>

      <Sheet visible={sheet === 'filter'} title="Filter & sort" onClose={() => setSheet(null)}>
        <View style={styles.options}>
          {view === 'all' && (
            <>
              <OptionGroup label="Status" options={[{ value: 'all', label: 'Any' }, ...STATUS_OPTIONS]} value={options.status}
                onChange={(status) => set({ status })} />
              <OptionGroup label="Completed tasks" options={[{ value: 'show', label: 'Show' }, { value: 'hide', label: 'Hide' }]}
                value={options.completed} onChange={(completed) => set({ completed })} />
            </>
          )}
          {view === 'upcoming' && (
            <OptionGroup label="Within" value={options.days} onChange={(days) => set({ days })}
              options={[{ value: '0', label: 'Any time' }, { value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />
          )}
          <OptionGroup label="Priority" options={[{ value: 'all', label: 'Any' }, ...PRIORITY_OPTIONS]} value={options.priority}
            onChange={(priority) => set({ priority })} />
          <OptionGroup label="Archived projects" options={[{ value: 'hide', label: 'Hide' }, { value: 'show', label: 'Include' }]}
            value={options.archived} onChange={(archived) => set({ archived })} />
          <OptionGroup label="Sort by" options={SORTS} value={options.sort} onChange={(sort) => set({ sort })} />
          <SelectCard label="Due from" value={options.dueFrom ? formatLong(options.dueFrom) : 'Any date'} onPress={() => open('from')} />
          <SelectCard label="Due to" value={options.dueTo ? formatLong(options.dueTo) : 'Any date'} onPress={() => open('to')} />
          <Button label="Done" onPress={() => setSheet(null)} />
          <Button label="Reset" variant="soft" onPress={() => setOptions(DEFAULTS)} />
        </View>
      </Sheet>
      <DateSheet visible={sheet === 'from'} title="Due from" value={options.dueFrom ?? today()} onClose={() => open('filter')}
        onClear={() => {
          set({ dueFrom: undefined });
          open('filter');
        }}
        onSelect={(dueFrom) => {
          set({ dueFrom, dueTo: options.dueTo && options.dueTo < dueFrom ? undefined : options.dueTo });
          open('filter');
        }} />
      <DateSheet visible={sheet === 'to'} title="Due to" value={options.dueTo ?? options.dueFrom ?? today()} min={options.dueFrom}
        onClose={() => open('filter')}
        onClear={() => {
          set({ dueTo: undefined });
          open('filter');
        }}
        onSelect={(dueTo) => {
          set({ dueTo });
          open('filter');
        }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterButton: { width: s(30), height: s(30), borderRadius: s(9), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  filterActive: { backgroundColor: colors.primary },
  views: { marginTop: s(20), marginBottom: s(20) },
  total: { paddingHorizontal: layout.gutter, marginBottom: s(10) },
  item: { paddingHorizontal: layout.gutter, marginBottom: s(16) },
  options: { gap: s(14) },
});
