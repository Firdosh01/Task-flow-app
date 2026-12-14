
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage, fieldErrors } from '../api/errors';
import type { ProjectInput } from '../api/services/projects';
import type { UploadImage } from '../api/upload';
import { Icon } from '../components/Icon';
import { InputCard, OptionGroup, SelectCard } from '../components/forms';
import { FormLayout } from '../components/layout';
import { DateSheet, Sheet, SheetOption } from '../components/sheets';
import { AppText, Card, GroupTile, PressableScale, ProjectLogo } from '../components/ui';
import { groupById, GROUPS } from '../data/groups';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../data/options';
import type { GroupId, Priority, Project, TaskStatus } from '../data/types';
import { useSaveProject } from '../query/useActions';
import { showToast } from '../store/toast';
import { colors, s } from '../theme';
import { addDays, formatLong, today } from '../utils/date';
import { useSubmitLock } from '../utils/hooks';

const COLORS = [colors.primary, colors.pink, colors.orange, colors.yellow, colors.blue];

/** Used for both adding and editing a project. */
export function ProjectForm({ project, initialGroup }: { project?: Project; initialGroup?: GroupId }) {
  const router = useRouter();
  const save = useSaveProject();
  const once = useSubmitLock();

  const [groupId, setGroupId] = useState<GroupId>(project?.groupId ?? initialGroup ?? 'office');
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [startDate, setStartDate] = useState(() => project?.startDate ?? today());
  const [dueDate, setDueDate] = useState(() => project?.dueDate ?? addDays(today(), 30));
  const [status, setStatus] = useState<TaskStatus>(project?.status ?? 'todo');
  const [priority, setPriority] = useState<Priority>(project?.priority ?? 'medium');
  const [coverColor, setCoverColor] = useState(project?.coverColor ?? null);
  /** A newly picked image, `null` once removed, `undefined` while unchanged. */
  const [cover, setCover] = useState<UploadImage | null>();
  const [picker, setPicker] = useState<'group' | 'start' | 'due' | null>(null);
  const [nameMissing, setNameMissing] = useState(false);

  const close = () => setPicker(null);
  const server = fieldErrors(save.error);
  const shownCover = cover === undefined ? (project?.coverImage ?? null) : (cover?.uri ?? null);


  const submit = () => {
    if (!name.trim()) return setNameMissing(true);
    const input: ProjectInput = {
      name: name.trim(), description: description.trim(), groupId, coverColor, startDate, dueDate, status, priority,
    };
    once(async () => {
      try {
        const { project: saved, coverError } = await save.mutateAsync({ id: project?.id, input, cover });
        if (coverError) showToast(`Project saved, but the image was not: ${errorMessage(coverError)}`);
        if (project) router.back();
        else router.replace({ pathname: '/project/[id]', params: { id: saved.id } });
      } catch {
        // Shown from the mutation state.
      }
    });
  };

  const calendar = <Icon name="calendar" size={s(23)} color={colors.primary} accent="#BFAEF0" />;

  return (
    <FormLayout
      title={project ? 'Edit Project' : 'Add Project'}
      submitLabel={project ? 'Save Changes' : 'Add Project'}
      submitting={save.isPending}
      onSubmit={submit}
      overlay={
        <>
          <Sheet visible={picker === 'group'} title="Task Group" onClose={close}>
            {GROUPS.map((group) => (
              <SheetOption
                key={group.id}
                label={group.shortName}
                leading={<GroupTile groupId={group.id} size={32} />}
                selected={group.id === groupId}
                onPress={() => {
                  setGroupId(group.id);
                  close();
                }}
              />
            ))}
          </Sheet>
          <DateSheet visible={picker === 'start'} title="Start Date" value={startDate} onClose={close}
            onSelect={(iso) => {
              setStartDate(iso);
              if (dueDate < iso) setDueDate(iso);
              close();
            }} />
          <DateSheet visible={picker === 'due'} title="End Date" value={dueDate} min={startDate} onClose={close}
            onSelect={(iso) => {
              setDueDate(iso);
              close();
            }} />
        </>
      }>
      <SelectCard label="Task Group" value={groupById(groupId).shortName} strong leading={<GroupTile groupId={groupId} />}
        error={server.groupId} onPress={() => setPicker('group')} />
      <InputCard label="Project Name" value={name} placeholder="Name your project" maxLength={120}
        error={nameMissing ? 'Give your project a name' : server.name}
        onChangeText={(text) => {
          setName(text);
          setNameMissing(false);
        }} />
      <InputCard label="Description" value={description} onChangeText={setDescription} placeholder="What is this project about?" multiline
        maxLength={2000} error={server.description} />
      <SelectCard label="Start Date" value={formatLong(startDate)} leading={<View style={styles.dateIcon}>{calendar}</View>} gap={14}
        error={server.startDate} onPress={() => setPicker('start')} />
      <SelectCard label="End Date" value={formatLong(dueDate)} leading={<View style={styles.dateIcon}>{calendar}</View>} gap={14}
        error={server.dueDate} onPress={() => setPicker('due')} />
      <OptionGroup label="Priority" options={PRIORITY_OPTIONS} value={priority} onChange={setPriority} />
      <OptionGroup label="Status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />

      <Card style={styles.logo}>
        <ProjectLogo project={{ coverImage: shownCover, coverColor, groupId }} size={44} />
        <AppText size={14} weight="semibold" style={styles.logoName} numberOfLines={2}>{name || 'Project logo'}</AppText>
        {!!shownCover && (
          <PressableScale accessibilityLabel="Remove logo" hitSlop={8} style={styles.remove}
            onPress={() => setCover(project?.coverImage ? null : undefined)}>
            <Icon name="trash" size={s(16)} color={colors.danger} />
          </PressableScale>
        )}
        <PressableScale style={styles.change}>
          <AppText size={11} color={colors.primary}>Change Logo</AppText>
        </PressableScale>
      </Card>
      <View>
        <AppText size={11} color={colors.muted} style={styles.label}>Logo colour (used without an image)</AppText>
        <View style={styles.swatches}>
          {[null, ...COLORS].map((color) => (
            <PressableScale key={color ?? 'none'} accessibilityLabel={color ? `Colour ${color}` : 'No colour'}
              accessibilityState={{ selected: coverColor?.toLowerCase() === color?.toLowerCase() }}
              onPress={() => setCoverColor(color)}
              style={[styles.swatch, { backgroundColor: color ?? colors.primarySoft },
                (coverColor?.toLowerCase() ?? null) === (color?.toLowerCase() ?? null) && styles.swatchActive]}>
              {!color && <Icon name="close" size={s(12)} color={colors.primary} />}
            </PressableScale>
          ))}
        </View>
      </View>
      <View>
        {!!save.error && (
          <AppText size={12} line={17} align="center" color={colors.danger} accessibilityRole="alert">{errorMessage(save.error)}</AppText>
        )}
      </View>
    </FormLayout>
  );
}

const styles = StyleSheet.create({
  dateIcon: { marginLeft: s(1) },
  logo: { height: s(63), flexDirection: 'row', alignItems: 'center', paddingHorizontal: s(16) },
  logoName: { flex: 1, marginHorizontal: s(8) },
  remove: { marginRight: s(10) },
  change: { width: s(104), height: s(31), borderRadius: s(9), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  label: { marginBottom: s(8) },
  swatches: { flexDirection: 'row', gap: s(12) },
  swatch: { width: s(32), height: s(32), borderRadius: s(16), alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  swatchActive: { borderColor: colors.ink },
});
