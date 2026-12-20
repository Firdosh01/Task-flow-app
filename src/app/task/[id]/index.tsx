import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toApiError } from '../../../api/errors';
import { Icon } from '../../../components/Icon';
import { InputCard, OptionGroup } from '../../../components/forms';
import { Header, Screen } from '../../../components/layout';
import { ConfirmSheet, DateSheet, ProjectSheet, Sheet, TimeSheet } from '../../../components/sheets';
import {
  AppText,
  Button,
  Card,
  cardStyle,
  EmptyState,
  Enter,
  ErrorState,
  GroupTile,
  Loading,
  PressableScale,
  ProgressBar,
  StatusBadge,
} from '../../../components/ui';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../../data/options';
import type { Subtask, Task } from '../../../interfaces/models';
import { useDeleteTask, useTaskChange } from '../../../query/useActions';
import { useTask } from '../../../query/useData';
import { colors, fonts, layout, noOutline, s } from '../../../theme';
import { formatLong, formatTime } from '../../../utils/date';
import { useRefresh } from '../../../utils/hooks';

/** Completion of one task, for its progress bar. */
const taskProgress = (task: Task) => {
  if (task.status === 'done') return 100;
  if (task.status === 'todo') return 0;
  if (task.subtasks.length) return (task.subtasks.filter((t) => t.done).length / task.subtasks.length) * 100;
  return task.progress ?? 50;
};

export default function TaskDetails() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useTask(id);
  const change = useTaskChange(id);
  const remove = useDeleteTask();
  const refresh = useRefresh(query.refetch);
  const [sheet, setSheet] = useState<'delete' | 'project' | 'date' | 'time' | null>(null);
  const [draft, setDraft] = useState('');
  const [renaming, setRenaming] = useState<Subtask | null>(null);

  const task = query.data;
  const missing = query.isError && toApiError(query.error).status === 404;

  if (!task || missing) {
    return (
      <Screen>
        <Header title="Task Details" />
        {missing ? (
          <EmptyState icon="document" title="Task not found" message="It may have been deleted." />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={query.refetch} />
        ) : (
          <Loading />
        )}
      </Screen>
    );
  }

  const percent = Math.round(taskProgress(task));
  const done = task.status === 'done';
  const busy = change.isPending;
  const close = () => setSheet(null);

  const addSubtask = () => {
    const title = draft.trim();
    if (!title) return;
    setDraft('');
    // Put the text back if the server did not accept it.
    change.mutate({ type: 'addSubtask', title }, { onError: () => setDraft(title) });
  };

  const rename = () => {
    const title = renaming?.title.trim();
    if (!renaming || !title) return;
    change.mutate({ type: 'updateSubtask', subtaskId: renaming.id, title });
    setRenaming(null);
  };

  return (
    <Screen>
      <Header title="Task Details" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl {...refresh} tintColor={colors.primary} />}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + s(30) }]}
        showsVerticalScrollIndicator={false}>
        <Enter>
          <Card style={styles.card}>
            <PressableScale style={styles.projectRow} onPress={() => router.push({ pathname: '/project/[id]', params: { id: task.projectId } })}>
              <AppText size={11} color={colors.muted} numberOfLines={1} style={styles.fill}>{task.project?.name}</AppText>
              {task.project && <GroupTile groupId={task.project.groupId} />}
            </PressableScale>
            <AppText size={19} weight="semibold" line={25} style={{ marginTop: s(4) }}>{task.title}</AppText>
            <View style={styles.meta}>
              <PressableScale accessibilityLabel="Change due date" style={styles.inline} onPress={() => setSheet('date')}>
                <Icon name="calendar" size={s(14)} color={colors.lavender} />
                <AppText size={11} color={colors.lavender}>{formatLong(task.dueDate)}</AppText>
              </PressableScale>
              <PressableScale accessibilityLabel="Change due time" style={styles.inline} onPress={() => setSheet('time')}>
                <Icon name="clock" size={s(12)} color={colors.lavender} />
                <AppText size={11} color={colors.lavender}>{formatTime(task.dueTime)}</AppText>
              </PressableScale>
              <View style={styles.right}><StatusBadge status={task.status} /></View>
            </View>
            {!!task.startDate && (
              <AppText size={11} color={colors.muted} style={{ marginTop: s(8) }}>Starts {formatLong(task.startDate)}</AppText>
            )}
          </Card>
          <View style={styles.dueRow}>
            <PressableScale style={styles.link} onPress={() => setSheet('date')}>
              <AppText size={12} color={colors.primary}>Reschedule</AppText>
            </PressableScale>
            <PressableScale style={styles.link} onPress={() => setSheet('project')}>
              <AppText size={12} color={colors.primary}>Move to Project</AppText>
            </PressableScale>
          </View>
        </Enter>

        <Enter index={1}>
          <AppText size={16} weight="semibold" style={styles.heading}>Status</AppText>
          <OptionGroup options={STATUS_OPTIONS} value={task.status} disabled={busy}
            onChange={(status) => change.mutate({ type: 'status', status })} />
          <AppText size={16} weight="semibold" style={styles.heading}>Priority</AppText>
          <OptionGroup options={PRIORITY_OPTIONS} value={task.priority} disabled={busy}
            onChange={(priority) => change.mutate({ type: 'priority', priority })} />
        </Enter>

        {!!task.description && (
          <Enter index={2}>
            <AppText size={16} weight="semibold" style={styles.heading}>Description</AppText>
            <Card style={styles.card}>
              <AppText size={12} line={18} color={colors.muted}>{task.description}</AppText>
            </Card>
          </Enter>
        )}

        <Enter index={3}>
          <View style={styles.headingRow}>
            <AppText size={16} weight="semibold">Progress</AppText>
            <AppText size={12} weight="semibold" color={colors.primary}>{percent}%</AppText>
          </View>
          <ProgressBar percent={percent} color={colors.primary} track={colors.primarySoft} height={s(8)} />
          {task.subtasks.map((item) => (
            <PressableScale key={item.id} haptic accessibilityRole="checkbox" accessibilityState={{ checked: item.done }}
              disabled={busy}
              onPress={() => change.mutate({ type: 'updateSubtask', subtaskId: item.id, done: !item.done })}
              onLongPress={() => setRenaming(item)}
              style={[cardStyle, styles.subtask]}>
              <View style={[styles.check, item.done && styles.checked]}>
                {item.done && <Icon name="check" size={s(12)} color={colors.white} />}
              </View>
              <AppText size={13} style={styles.subtaskText} color={item.done ? colors.muted : colors.ink}>{item.title}</AppText>
              <PressableScale accessibilityLabel={`Rename ${item.title}`} hitSlop={8} style={styles.remove} onPress={() => setRenaming(item)}>
                <Icon name="edit" size={s(14)} color={colors.muted} />
              </PressableScale>
              <PressableScale accessibilityLabel={`Remove ${item.title}`} hitSlop={8} style={styles.remove} disabled={busy}
                onPress={() => change.mutate({ type: 'deleteSubtask', subtaskId: item.id })}>
                <Icon name="close" size={s(14)} color={colors.muted} />
              </PressableScale>
            </PressableScale>
          ))}
          <View style={[cardStyle, styles.addRow]}>
            <TextInput
              accessibilityLabel="New checklist item"
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={addSubtask}
              submitBehavior="submit"
              maxLength={200}
              placeholder="Add a step"
              placeholderTextColor={colors.placeholder}
              style={[styles.input, noOutline]}
            />
            <PressableScale accessibilityLabel="Add step" style={styles.add} onPress={addSubtask}>
              <Icon name="plus" size={s(14)} color={colors.primary} />
            </PressableScale>
          </View>
        </Enter>

        <View style={styles.actions}>
          <Button label={done ? 'Reopen Task' : 'Mark as Complete'} variant="soft" disabled={busy}
            onPress={() => change.mutate({ type: 'complete', completed: !done })} />
          <Button label="Edit Task" style={{ marginTop: s(12) }}
            onPress={() => router.push({ pathname: '/task/[id]/edit', params: { id } })} />
          <Button label="Delete Task" variant="danger" loading={remove.isPending} onPress={() => setSheet('delete')} style={{ marginTop: s(12) }} />
        </View>
      </ScrollView>

      <DateSheet visible={sheet === 'date'} title="Due Date" value={task.dueDate} min={task.startDate ?? undefined} onClose={close}
        onSelect={(dueDate) => {
          close();
          change.mutate({ type: 'due', dueDate });
        }} />
      <TimeSheet visible={sheet === 'time'} value={task.dueTime} onClose={close}
        onSelect={(dueTime) => {
          close();
          change.mutate({ type: 'due', dueDate: task.dueDate, dueTime });
        }} />
      <ProjectSheet visible={sheet === 'project'} selected={task.projectId} onClose={close}
        onSelect={(projectId) => {
          close();
          if (projectId !== task.projectId) change.mutate({ type: 'project', projectId });
        }} />
      <Sheet visible={!!renaming} title="Rename step" onClose={() => setRenaming(null)}>
        <InputCard label="Step" value={renaming?.title ?? ''} autoFocus maxLength={200} onSubmitEditing={rename}
          onChangeText={(title) => setRenaming((current) => current && { ...current, title })} />
        <Button label="Save" disabled={!renaming?.title.trim()} onPress={rename} style={{ marginTop: s(16) }} />
      </Sheet>
      <ConfirmSheet
        visible={sheet === 'delete'}
        title="Delete this task?"
        message={`“${task.title}” will be removed permanently.`}
        confirmLabel="Delete"
        onClose={close}
        onConfirm={() => {
          close();
          if (remove.isPending) return;
          remove.mutate(id, {
            onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/tasks')),
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: layout.gutter, paddingTop: s(8) },
  card: { padding: s(16) },
  fill: { flex: 1 },
  projectRow: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: s(14), marginTop: s(14) },
  inline: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  right: { marginLeft: 'auto' },
  heading: { marginTop: s(24), marginBottom: s(12) },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: s(24), marginBottom: s(12) },
  segments: { flexDirection: 'row', gap: s(10) },
  segment: { flex: 1, height: s(36), borderRadius: s(11), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: colors.primary },
  subtask: { flexDirection: 'row', alignItems: 'center', gap: s(12), minHeight: s(48), paddingHorizontal: s(14), marginTop: s(12) },
  check: { width: s(20), height: s(20), borderRadius: s(6), borderWidth: 1.5, borderColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.primary, borderColor: colors.primary },
  subtaskText: { flex: 1, textDecorationLine: 'none' },
  remove: { padding: s(4) },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: s(10), minHeight: s(48), paddingHorizontal: s(14), marginTop: s(12) },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: s(13), color: colors.ink, padding: 0, height: s(30) },
  add: { width: s(28), height: s(28), borderRadius: s(8), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  dueRow: { flexDirection: 'row', gap: s(10), marginTop: s(12) },
  link: { flex: 1, height: s(36), borderRadius: s(11), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  actions: { marginTop: 'auto', paddingTop: s(30) },
});
