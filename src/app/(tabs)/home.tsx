import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { Screen } from '../../components/layout';
import { Sheet, SheetOption } from '../../components/sheets';
import {
  AppText,
  Avatar,
  BulgeShape,
  cardStyle,
  CountBadge,
  EmptyState,
  Enter,
  ErrorState,
  GroupTile,
  Loading,
  PressableScale,
  ProgressBar,
  ProgressRing,
  ProjectLogo,
  TaskCard,
} from '../../components/ui';
import { groupById, GROUPS } from '../../data/groups';
import type { GroupId, Project } from '../../interfaces/models';
import { useDashboard, useMe } from '../../query/useData';
import { colors, layout, radius, s, shadows } from '../../theme';
import { formatLong } from '../../utils/date';
import { useRefresh } from '../../utils/hooks';

const TONES = [
  { background: colors.cardBlue, bar: colors.blue },
  { background: colors.cardPeach, bar: colors.coral },
  { background: colors.cardLavender, bar: colors.violet },
  { background: colors.cardYellow, bar: colors.yellow },
];

/** Tinted tile from the home "In Progress" carousel. */
function ProjectTile({ project, index }: { project: Project; index: number }) {
  const router = useRouter();
  const { percent } = project.stats;
  const tone = TONES[index % TONES.length];

  return (
    <PressableScale
      accessibilityLabel={project.name}
      onPress={() => router.push({ pathname: '/project/[id]', params: { id: project.id } })}
      style={[styles.projectTile, { backgroundColor: tone.background }]}>
      <AppText size={11} line={14} color={colors.muted}>{groupById(project.groupId).name}</AppText>
      <AppText size={14} line={18} numberOfLines={2} color="#000000" style={styles.projectName}>{project.name}</AppText>
      <ProgressBar percent={percent} color={tone.bar} height={s(6)} />
      <View style={styles.tile}><GroupTile groupId={project.groupId} /></View>
    </PressableScale>
  );
}

function GroupRow({ groupId, total, percent, onPress }: { groupId: GroupId; total: number; percent: number; onPress: () => void }) {
  const group = groupById(groupId);
  return (
    <PressableScale accessibilityLabel={group.name} onPress={onPress} style={[cardStyle, styles.row]}>
      <GroupTile groupId={groupId} size={34} />
      <View style={styles.rowBody}>
        <AppText size={14} line={18}>{group.name}</AppText>
        <AppText size={11} line={14} color={colors.muted} style={{ marginTop: s(2) }}>{total} {total === 1 ? 'Task' : 'Tasks'}</AppText>
      </View>
      <ProgressRing size={s(42)} stroke={s(3.5)} percent={percent} color={group.color} track={group.tint} rotation={0}>
        <AppText size={11}>{percent}%</AppText>
      </ProgressRing>
    </PressableScale>
  );
}

const headline = (percent: number, count: number) => {
  if (!count) return 'No tasks planned\nfor today yet.';
  if (percent >= 100) return 'Your today’s tasks\nare all done!';
  if (percent >= 75) return 'Your today’s task\nalmost done!';
  if (percent >= 40) return 'You’re half way\nthrough today!';
  return 'Let’s get today’s\ntasks going!';
};

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const dashboard = useDashboard();
  const refresh = useRefresh(me.refetch, dashboard.refetch);
  const [menu, setMenu] = useState(false);

  const data = dashboard.data;
  const profile = me.data ?? { name: '' };
  const active = data?.inProgressProjects ?? [];
  const percent = data?.today.percent ?? 0;
  const deadlines = data?.upcomingDeadlines;

  const go = (action: () => void) => {
    setMenu(false);
    action();
  };

  let heroText = 'Loading your\nday…';
  if (data) heroText = headline(percent, data.today.total);
  else if (dashboard.isError) heroText = 'Your day isn’t\navailable yet.';

  return (
    <Screen>
      <View style={[styles.header, { paddingTop: Math.max(insets.top + s(8), s(28)) }]}>
        <PressableScale accessibilityLabel="Open profile" onPress={() => router.navigate('/profile')}>
          <Avatar profile={profile} size={46} />
        </PressableScale>
        <View style={styles.greeting}>
          <AppText size={14} line={18}>Hello!</AppText>
          <AppText size={19} weight="semibold" line={24} numberOfLines={1} style={{ marginTop: s(2) }}>{profile.name}</AppText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: layout.tabBarHeight + insets.bottom + s(36) }}>
        <Enter style={styles.hero}>
          <AppText size={14} line={18} color={colors.white}>{heroText}</AppText>
          <PressableScale haptic style={styles.viewTask} onPress={() => router.navigate('/tasks')}>
            <BulgeShape color={colors.primarySoft} radius={s(10)} bulge={1.5} />
            <AppText size={14} weight="semibold" color={colors.primary}>View Task</AppText>
          </PressableScale>
          <View style={styles.ring}>
            <ProgressRing size={s(76)} stroke={s(8)} percent={percent} color={colors.primarySoft} track={colors.primaryMid} rotation={14}>
              <AppText size={14} color={colors.white}>{percent}%</AppText>
            </ProgressRing>
          </View>
          <PressableScale accessibilityLabel="More options" style={styles.more} onPress={() => setMenu(true)} hitSlop={10}>
            <Icon name="dots" size={s(15)} color={colors.white} />
          </PressableScale>
        </Enter>

        {!data && (dashboard.isError ? <ErrorState error={dashboard.error} onRetry={dashboard.refetch} /> : <Loading />)}
        {data && (
        <>
        <Enter index={1}>
          <View style={styles.sectionTitle}>
            <AppText size={19} weight="semibold" line={24}>In Progress</AppText>
            <CountBadge count={data.projects.inProgress} />
          </View>
          {active.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}
              snapToInterval={s(218)} decelerationRate="fast">
              {active.map((project, i) => <ProjectTile key={project.id} project={project} index={i} />)}
            </ScrollView>
          ) : (
            <EmptyState icon="check" title="All caught up" message="Projects you are working on show up here." />
          )}
        </Enter>

        <View style={styles.sectionTitle}>
          <AppText size={19} weight="semibold" line={24}>Task Groups</AppText>
          <CountBadge count={GROUPS.length} />
        </View>
        <View style={styles.groups}>
          {GROUPS.map((group, i) => (
            <Enter key={group.id} index={i + 2}>
              <GroupRow
                groupId={group.id}
                total={data.groups.find((g) => g.groupId === group.id)?.total ?? 0}
                percent={data.groups.find((g) => g.groupId === group.id)?.percent ?? 0}
                onPress={() => router.navigate({ pathname: '/projects', params: { group: group.id } })}
              />
            </Enter>
          ))}
        </View>

        <View style={styles.sectionTitle}>
          <AppText size={19} weight="semibold" line={24}>Upcoming Deadlines</AppText>
          <CountBadge count={(deadlines?.tasks.length ?? 0) + (deadlines?.projects.length ?? 0)} />
        </View>
        {!!data.tasks.overdue && (
          <AppText size={12} color={colors.danger} style={styles.overdue} accessibilityRole="link"
            onPress={() => router.push({ pathname: '/all-tasks', params: { view: 'overdue' } })}>
            {data.tasks.overdue} overdue {data.tasks.overdue === 1 ? 'task' : 'tasks'} · View
          </AppText>
        )}
        <View style={styles.groups}>
          {deadlines?.tasks.map((task) => <TaskCard key={task.id} task={task} showDate />)}
          {deadlines?.projects.map((project) => (
            <PressableScale key={project.id} accessibilityLabel={project.name} style={[cardStyle, styles.deadline]}
              onPress={() => router.push({ pathname: '/project/[id]', params: { id: project.id } })}>
              <ProjectLogo project={project} size={34} />
              <View style={styles.deadlineBody}>
                <AppText size={14} line={18} numberOfLines={1}>{project.name}</AppText>
                <AppText size={11} color={colors.lavender} style={{ marginTop: s(2) }}>Due {formatLong(project.dueDate)}</AppText>
              </View>
              <AppText size={12} weight="semibold" color={colors.primary}>{project.stats.percent}%</AppText>
            </PressableScale>
          ))}
        </View>
        {!deadlines?.tasks.length && !deadlines?.projects.length && (
          <EmptyState icon="calendar" title="Nothing due soon" message="Upcoming tasks and projects show up here." />
        )}
        </>
        )}
      </ScrollView>

      <Sheet visible={menu} title="Today" onClose={() => setMenu(false)}>
        <SheetOption icon="calendar" label="Open today’s schedule" onPress={() => go(() => router.navigate('/tasks'))} />
        <SheetOption icon="search" label="Browse all tasks" onPress={() => go(() => router.push('/all-tasks'))} />
        <SheetOption icon="plus" label="Add a task for today" onPress={() => go(() => router.push('/task/new'))} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tile: { position: 'absolute', top: s(12), right: s(12) },
  projectTile: { width: s(202), height: s(116), borderRadius: radius.project, paddingHorizontal: s(16), paddingTop: s(16), paddingBottom: s(17) },
  projectName: { height: s(36), marginTop: s(12), marginBottom: s(15) },
  row: { height: s(66), flexDirection: 'row', alignItems: 'center', paddingLeft: s(16), paddingRight: s(19) },
  rowBody: { flex: 1, marginLeft: s(12) },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: layout.gutter, paddingRight: s(16), paddingBottom: s(24) },
  greeting: { flex: 1, marginLeft: s(16) },
  hero: {
    marginHorizontal: layout.gutter, height: s(146), borderRadius: radius.hero, backgroundColor: colors.primary,
    paddingTop: s(22), paddingLeft: s(22), boxShadow: shadows.card,
  },
  viewTask: { position: 'absolute', left: s(22), top: s(87), width: s(111), height: s(37), alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', left: '55.3%', top: s(35) },
  more: {
    position: 'absolute', top: s(18), right: s(18), width: s(20), height: s(20), borderRadius: s(6),
    backgroundColor: 'rgba(255, 255, 255, 0.4)', alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: s(7), paddingHorizontal: layout.gutter, marginTop: s(24), marginBottom: s(16) },
  carousel: { paddingHorizontal: layout.gutter, gap: s(16) },
  groups: { paddingHorizontal: layout.gutter, gap: s(16) },
  overdue: { paddingHorizontal: layout.gutter, marginBottom: s(14) },
  deadline: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(16) },
  deadlineBody: { flex: 1 },
});
