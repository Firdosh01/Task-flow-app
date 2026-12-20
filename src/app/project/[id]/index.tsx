import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toApiError } from '../../../api/errors';
import { Icon } from '../../../components/Icon';
import { FilterChips } from '../../../components/forms';
import { Header, Screen } from '../../../components/layout';
import { ConfirmSheet, Sheet, SheetOption } from '../../../components/sheets';
import {
  AppText,
  Button,
  Card,
  CountBadge,
  EmptyState,
  Enter,
  ErrorState,
  Loading,
  LoadMore,
  PressableScale,
  ProgressRing,
  ProjectLogo,
  STATUS,
  TaskCard,
} from '../../../components/ui';
import { groupById } from '../../../data/groups';
import { STATUS_FILTERS } from '../../../data/options';
import type { TaskStatus } from '../../../interfaces/models';
import { useArchiveProject, useDeleteProject } from '../../../query/useActions';
import { useProject, useProjectStats, useTasks } from '../../../query/useData';
import { colors, layout, radius, s } from '../../../theme';
import { formatLong } from '../../../utils/date';
import { useRefresh } from '../../../utils/hooks';

export default function ProjectDetails() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [sheet, setSheet] = useState<'menu' | 'delete' | null>(null);

  const projectQuery = useProject(id);
  const statsQuery = useProjectStats(id);
  const tasks = useTasks('all', { projectId: id, status: filter === 'all' ? undefined : filter });
  const archive = useArchiveProject();
  const remove = useDeleteProject();
  const refresh = useRefresh(projectQuery.refetch, statsQuery.refetch, tasks.refetch);

  const project = projectQuery.data;
  const missing = projectQuery.isError && toApiError(projectQuery.error).status === 404;

  if (!project || missing) {
    return (
      <Screen>
        <Header title="Project" />
        {missing ? (
          <EmptyState icon="document" title="Project not found" message="It may have been deleted." />
        ) : projectQuery.isError ? (
          <ErrorState error={projectQuery.error} onRetry={projectQuery.refetch} />
        ) : (
          <Loading />
        )}
      </Screen>
    );
  }

  const group = groupById(project.groupId);
  const stats = project.stats;
  const detail = statsQuery.data;
  const visible = tasks.data?.items ?? [];
  const toggleArchive = () => archive.mutate({ id, archived: !project.isArchived });

  return (
    <Screen>
      <Header
        title="Project Details"
        right={
          <PressableScale accessibilityLabel="Project options" style={styles.headerAction} onPress={() => setSheet('menu')}>
            <Icon name="dots" size={s(20)} />
          </PressableScale>
        }
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingTop: s(8), paddingBottom: insets.bottom + s(100) }}>
        <Enter style={styles.hero}>
          <View style={styles.heroBody}>
            <AppText size={11} color={colors.primarySoft}>{group.name}{project.isArchived ? ' · Archived' : ''}</AppText>
            <AppText size={19} weight="semibold" line={25} color={colors.white} style={{ marginTop: s(4) }}>{project.name}</AppText>
            <AppText size={12} color={colors.primarySoft} style={{ marginTop: s(10) }}>{stats.completed} of {stats.total} tasks done</AppText>
          </View>
          <ProgressRing size={s(76)} stroke={s(8)} percent={stats.percent} color={colors.primarySoft} track={colors.primaryMid} rotation={-90}>
            <AppText size={14} weight="medium" color={colors.white}>{stats.percent}%</AppText>
          </ProgressRing>
        </Enter>

        <Enter index={1} style={styles.section}>
          <Card style={styles.card}>
            <View style={styles.about}>
              <ProjectLogo project={project} size={40} />
              <View>
                <AppText size={14} weight="semibold">About</AppText>
                <AppText size={11} color={colors.muted}>
                  {STATUS[project.status]?.label} · {project.priority} priority
                </AppText>
              </View>
            </View>
            <AppText size={12} line={18} color={colors.muted} style={{ marginTop: s(10) }}>
              {project.description || 'No description yet.'}
            </AppText>
            <View style={styles.dates}>
              {[['Start Date', project.startDate], ['End Date', project.dueDate]].map(([label, value]) => (
                <View key={label} style={styles.date}>
                  <Icon name="calendar" size={s(22)} color={colors.primary} accent="#BFAEF0" />
                  <View>
                    <AppText size={9} color={colors.muted}>{label}</AppText>
                    <AppText size={11}>{formatLong(value)}</AppText>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </Enter>

        <Enter index={2} style={styles.section}>
          <Card style={styles.card}>
            <AppText size={14} weight="semibold">Statistics</AppText>
            {detail ? (
              <>
                <View style={styles.statsRow}>
                  {[
                    ['To do', detail.pending],
                    ['In progress', detail.inProgress],
                    ['Overdue', detail.overdue],
                    ['High', detail.byPriority.high],
                    ['Medium', detail.byPriority.medium],
                    ['Low', detail.byPriority.low],
                  ].map(([label, value]) => (
                    <View key={label} style={styles.stat}>
                      <AppText size={16} weight="semibold" color={colors.primary}>{value}</AppText>
                      <AppText size={10} color={colors.muted}>{label}</AppText>
                    </View>
                  ))}
                </View>
                <AppText size={11} color={colors.muted} style={styles.statNote}>
                  {detail.subtasks.completed} of {detail.subtasks.total} checklist items done ·{' '}
                  {detail.daysRemaining >= 0 ? `${detail.daysRemaining} days remaining` : `${-detail.daysRemaining} days past due`}
                </AppText>
              </>
            ) : statsQuery.isError ? (
              <AppText size={12} color={colors.danger} style={styles.statNote} onPress={() => statsQuery.refetch()}>
                Couldn’t load statistics. Tap to retry.
              </AppText>
            ) : (
              <Loading />
            )}
          </Card>
        </Enter>

        <View style={styles.title}>
          <AppText size={19} weight="semibold">Tasks</AppText>
          <CountBadge count={stats.total} />
        </View>
        <View style={styles.filters}><FilterChips options={STATUS_FILTERS} value={filter} onChange={setFilter} /></View>
        {visible.map((task, i) => (
          <Enter key={task.id} index={i} style={styles.item}>
            <TaskCard task={task} showDate />
          </Enter>
        ))}
        {tasks.isPending && <Loading />}
        {tasks.isError && !visible.length && <ErrorState error={tasks.error} onRetry={tasks.refetch} />}
        {tasks.isSuccess && !visible.length && <EmptyState icon="check" title="No tasks here" message="Add a task to start making progress." />}
        <LoadMore query={tasks} />
      </ScrollView>

      <View style={[styles.footer, { bottom: insets.bottom + s(24) }]}>
        {project.isArchived ? (
          <Button label="Unarchive Project" loading={archive.isPending} onPress={toggleArchive} />
        ) : (
          <Button label="Add Task" onPress={() => router.push({ pathname: '/task/new', params: { projectId: id } })} />
        )}
      </View>

      <Sheet visible={sheet === 'menu'} title="Project" onClose={() => setSheet(null)}>
        <SheetOption icon="edit" label="Edit project" onPress={() => {
          setSheet(null);
          router.push({ pathname: '/project/[id]/edit', params: { id } });
        }} />
        <SheetOption icon="search" label="Search and filter its tasks" onPress={() => {
          setSheet(null);
          router.push({ pathname: '/all-tasks', params: { projectId: id } });
        }} />
        <SheetOption icon="document" label={project.isArchived ? 'Unarchive project' : 'Archive project'} onPress={() => {
          setSheet(null);
          toggleArchive();
        }} />
        <SheetOption icon="trash" label="Delete project" onPress={() => {
          setSheet(null);
          // iOS cannot present a second modal while the first is still closing.
          setTimeout(() => setSheet('delete'), 350);
        }} />
      </Sheet>
      <ConfirmSheet
        visible={sheet === 'delete'}
        title="Delete this project?"
        message={`“${project.name}” and its ${stats.total} tasks will be removed permanently.`}
        confirmLabel="Delete"
        onClose={() => setSheet(null)}
        onConfirm={() => {
          setSheet(null);
          if (remove.isPending) return;
          remove.mutate(id, {
            onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/projects')),
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerAction: { width: s(36), height: s(44), alignItems: 'center', justifyContent: 'center' },
  hero: { marginHorizontal: layout.gutter, flexDirection: 'row', alignItems: 'center', gap: s(14), padding: s(22), borderRadius: radius.hero, backgroundColor: colors.primary },
  heroBody: { flex: 1 },
  section: { paddingHorizontal: layout.gutter, marginTop: s(20) },
  card: { padding: s(16) },
  about: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  dates: { flexDirection: 'row', marginTop: s(14) },
  date: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: s(8) },
  title: { flexDirection: 'row', alignItems: 'center', gap: s(7), paddingHorizontal: layout.gutter, marginTop: s(24), marginBottom: s(14) },
  filters: { marginBottom: s(20) },
  item: { paddingHorizontal: layout.gutter, marginBottom: s(16) },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: s(14), rowGap: s(10) },
  stat: { width: '33.3%' },
  statNote: { marginTop: s(12) },
  footer: { position: 'absolute', left: layout.gutter, right: layout.gutter },
});
