import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChips } from '../../components/forms';
import { Header, Screen } from '../../components/layout';
import { DateSheet } from '../../components/sheets';
import { AppText, EmptyState, Enter, ErrorState, Loading, LoadMore, PressableScale, TaskCard } from '../../components/ui';
import { STATUS_FILTERS } from '../../data/options';
import type { TaskStatus } from '../../interfaces/models';
import { useCalendarDays, useTasks } from '../../query/useData';
import { useSettings } from '../../store/settings';
import { colors, layout, MAX_CONTENT_WIDTH, s, shadows } from '../../theme';
import { addDays, dayOfMonth, daysBetween, shortMonth, today, weekday } from '../../utils/date';
import { useRefresh } from '../../utils/hooks';

const CARD = s(64);
const GAP = s(12);

type DateStripProps = {
  selected: string;
  onSelect: (iso: string) => void;
  onPressSelected: () => void;
  /** Days that have tasks, shown with a dot. */
  marked?: Set<string>;
};

/** Horizontally scrolling days that keep the selected one centred. */
function DateStrip({ selected, onSelect, onPressSelected, marked }: DateStripProps) {
  const width = Math.min(useWindowDimensions().width, MAX_CONTENT_WIDTH);
  const list = useRef<FlatList<string>>(null);

  const now = today();
  const first = addDays(selected < now ? selected : now, -60);
  const last = addDays(selected > now ? selected : now, 90);
  const days = useMemo(() => Array.from({ length: daysBetween(first, last) + 1 }, (_, i) => addDays(first, i)), [first, last]);

  const offsetFor = (iso: string) => daysBetween(first, iso) * (CARD + GAP);
  const side = (width - CARD) / 2;

  useEffect(() => {
    list.current?.scrollToOffset({ offset: offsetFor(selected), animated: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, first, width]);

  return (
    <FlatList
      ref={list}
      horizontal
      data={days}
      extraData={marked}
      keyExtractor={(iso) => iso}
      showsHorizontalScrollIndicator={false}
      style={styles.list}
      contentContainerStyle={{ paddingHorizontal: side - GAP / 2, paddingVertical: s(24) }}
      getItemLayout={(_, index) => ({ length: CARD + GAP, offset: (CARD + GAP) * index, index })}
      initialScrollIndex={daysBetween(first, selected)}
      initialNumToRender={days.length > 0 ? 7 : 0}
      contentOffset={{ x: offsetFor(selected), y: 0 }}
      renderItem={({ item }) => {
        const active = item === selected;
        const color = active ? colors.white : colors.ink;
        return (
          <PressableScale
            haptic
            accessibilityLabel={`${weekday(item)} ${dayOfMonth(item)} ${shortMonth(item)}`}
            accessibilityState={{ selected: active }}
            onPress={() => (active ? onPressSelected() : onSelect(item))}
            style={[styles.card, active && styles.active]}>
            <AppText size={11} color={color}>{shortMonth(item)}</AppText>
            <AppText size={19} weight="semibold" line={24} color={color}>{dayOfMonth(item)}</AppText>
            <AppText size={11} color={color}>{weekday(item)}</AppText>
            {marked?.has(item) && <View style={[styles.marker, active && styles.markerActive]} />}
          </PressableScale>
        );
      }}
    />
  );
}

export default function Tasks() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const [picked, setDate] = useState<string>();
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [picking, setPicking] = useState(false);
  // "Today" follows the clock until another day is chosen.
  const now = today();
  const date = picked ?? now;

  const tasks = useTasks('today', {
    date,
    status: filter === 'all' ? undefined : filter,
    excludeCompleted: filter === 'all' && !settings.showCompleted ? true : undefined,
    limit: 50,
  });
  // Dots on the strip for the days around the selected one.
  const days = useCalendarDays({ from: addDays(date, -60), to: addDays(date, 90) });
  const marked = useMemo(() => new Set(days.data?.map((day) => day.date)), [days.data]);
  const refresh = useRefresh(tasks.refetch, days.refetch);
  // While another day loads, the previous day's list is not shown as this one.
  const visible = tasks.isPlaceholderData ? [] : (tasks.data?.items ?? []);
  const select = (iso: string) => setDate(iso === now ? undefined : iso);

  return (
    <Screen>
      <Header
        title={date === now ? 'Today’s Tasks' : `${dayOfMonth(date)} ${shortMonth(date)} Tasks`}
        backTo="/home"
        onTitlePress={() => setPicking(true)}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingTop: s(4), paddingBottom: layout.tabBarHeight + insets.bottom + s(36) }}>
        <DateStrip selected={date} onSelect={select} onPressSelected={() => setPicking(true)} marked={marked} />
        <Enter style={styles.filters}>
          <FilterChips options={STATUS_FILTERS} value={filter} onChange={setFilter} />
        </Enter>
        {visible.map((task, i) => (
          <Enter key={task.id} index={i} style={styles.item}>
            <TaskCard task={task} />
          </Enter>
        ))}
        {(tasks.isPending || tasks.isPlaceholderData) && !tasks.isError && <Loading />}
        {tasks.isError && !visible.length && <ErrorState error={tasks.error} onRetry={tasks.refetch} />}
        {tasks.isSuccess && !tasks.isPlaceholderData && !visible.length && (
          <EmptyState icon="calendar" title="Nothing here" message="No tasks match this day and filter. Tap + to plan one." />
        )}
        <LoadMore query={tasks} />
        <AppText size={12} align="center" color={colors.primary} style={styles.all} accessibilityRole="link"
          onPress={() => router.push('/all-tasks')}>
          Search all tasks
        </AppText>
      </ScrollView>
      <DateSheet
        visible={picking}
        title="Jump to date"
        value={date}
        onClose={() => setPicking(false)}
        onSelect={(iso) => {
          select(iso);
          setPicking(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0, marginVertical: -s(16) },
  card: {
    width: CARD, marginHorizontal: GAP / 2, height: s(84), borderRadius: s(15), backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'space-between', paddingVertical: s(9), boxShadow: shadows.card,
  },
  active: { backgroundColor: colors.primary },
  marker: { position: 'absolute', bottom: s(3), width: s(4), height: s(4), borderRadius: s(2), backgroundColor: colors.primary },
  markerActive: { backgroundColor: colors.white },
  filters: { marginTop: s(24), marginBottom: s(28) },
  item: { paddingHorizontal: layout.gutter, marginBottom: s(16) },
  all: { marginTop: s(8), paddingVertical: s(8) },
});
