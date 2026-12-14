import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { errorMessage, fieldErrors } from "../api/errors";
import type { TaskInput } from "../api/services/tasks";
import { Icon } from "../components/Icon";
import { InputCard, OptionGroup, SelectCard } from "../components/forms";
import { FormLayout } from "../components/layout";
import {
  DateSheet,
  ProjectSheet,
  Sheet,
  SheetOption,
  TimeSheet,
} from "../components/sheets";
import {
  AppText,
  Card,
  GroupTile,
  PressableScale,
  STATUS,
} from "../components/ui";
import { PRIORITY_OPTIONS } from "../data/options";
import type { Priority, Subtask, Task, TaskStatus } from "../data/types";
import { useSaveTask } from "../query/useActions";
import { useProject, useProjects } from "../query/useData";
import { colors, fonts, noOutline, s } from "../theme";
import { formatLong, formatTime, today } from "../utils/date";
import { useSubmitLock } from '../utils/hooks';

type Picker = "project" | "status" | "start" | "date" | "time" | null;

const PROGRESS_OPTIONS = ["0", "25", "50", "75", "100"].map((value) => ({
  value,
  label: `${value}%`,
}));
const NEW = "new-";

/** Used for both adding and editing a task. */
export function TaskForm({
  task,
  projectId,
}: {
  task?: Task;
  projectId?: string;
}) {
  const router = useRouter();
  const save = useSaveTask();
  const once = useSubmitLock();
  // What editing started from, so only the fields the user changed are sent.
  const [original] = useState(task);

  const [chosenProject, setProject] = useState(
    original?.projectId ?? projectId,
  );
  const [title, setTitle] = useState(original?.title ?? "");
  const [description, setDescription] = useState(original?.description ?? "");
  const [priority, setPriority] = useState<Priority>(
    original?.priority ?? "medium",
  );
  const [startDate, setStartDate] = useState(original?.startDate ?? null);
  const [date, setDate] = useState(() => original?.dueDate ?? today());
  const [time, setTime] = useState(original?.dueTime ?? "10:00");
  /** Stays undefined until picked, so a new task's status can follow its checklist. */
  const [status, setStatus] = useState<TaskStatus | undefined>(
    original?.status,
  );
  const [progress, setProgress] = useState(original?.progress ?? null);
  const [subtasks, setSubtasks] = useState<Subtask[]>(original?.subtasks ?? []);
  const [draft, setDraft] = useState("");
  const [picker, setPicker] = useState<Picker>(null);
  const [missing, setMissing] = useState<{ title?: string; project?: string }>(
    {},
  );

  // Without a choice, a new task goes into the first project.
  const projects = useProjects({ limit: 100, sort: "name" });
  const selectedId = chosenProject ?? projects.data?.items[0]?.id ?? "";
  const listed = projects.data?.items.find((p) => p.id === selectedId);
  const fetched = useProject(listed ? "" : selectedId);
  const project =
    listed ??
    fetched.data ??
    (original?.projectId === selectedId ? original.project : undefined);

  const shownStatus = status ?? "todo";
  const server = fieldErrors(save.error);
  const close = () => setPicker(null);
  const calendar = (
    <Icon
      name="calendar"
      size={s(23)}
      color={colors.primary}
      accent="#BFAEF0"
    />
  );

  const addSubtask = () => {
    if (!draft.trim()) return;
    setSubtasks([
      ...subtasks,
      {
        id: `${NEW}${Date.now()}`,
        title: draft.trim(),
        done: status === "done",
      },
    ]);
    setDraft("");
  };

  const submit = () => {
    const next = {
      title: title.trim() ? undefined : "Give your task a name",
      project: project ? undefined : "Choose a project first",
    };
    setMissing(next);
    if (next.title || next.project) return;

    // A step still being typed counts too.
    const list = draft.trim()
      ? [
          ...subtasks,
          { id: `${NEW}draft`, title: draft.trim(), done: status === "done" },
        ]
      : subtasks;
    // Choosing a status by hand wins over the checklist, so tick or clear it to match.
    const statusChanged = status !== original?.status;
    const checklist = list.map(({ id, title: text, done }) => ({
      ...(!id.startsWith(NEW) && { id }),
      title: text,
      done:
        statusChanged && status && status !== "progress"
          ? status === "done"
          : done,
    }));

    const input: Partial<TaskInput> = {
      projectId: selectedId,
      title: title.trim(),
      description: description.trim(),
      priority,
      startDate,
      dueDate: date,
      dueTime: time,
      status,
      subtasks: checklist,
      progress: status === "progress" && !list.length ? progress : undefined,
    };

    if (original) {
      if (input.projectId === original.projectId) delete input.projectId;
      if (input.title === original.title) delete input.title;
      if (input.description === original.description) delete input.description;
      if (input.priority === original.priority) delete input.priority;
      if (input.startDate === original.startDate) delete input.startDate;
      if (input.dueDate === original.dueDate) delete input.dueDate;
      if (input.dueTime === original.dueTime) delete input.dueTime;
      if (!statusChanged) delete input.status;
      if (input.progress === undefined || input.progress === original.progress)
        delete input.progress;
      if (list === original.subtasks) delete input.subtasks;
      if (!Object.keys(input).length) return router.back();
    } else if (startDate === null) {
      delete input.startDate;
    }

    once(async () => {
      try {
        await save.mutateAsync({ id: original?.id, input });
        if (router.canGoBack()) router.back();
        else router.replace("/tasks");
      } catch {
        // Shown from the mutation state.
      }
    });
  };

  return (
    <FormLayout
      title={original ? "Edit Task" : "Add Task"}
      submitLabel={original ? "Save Changes" : "Add Task"}
      submitting={save.isPending}
      onSubmit={submit}
      overlay={
        <>
          <ProjectSheet
            visible={picker === "project"}
            selected={selectedId}
            onClose={close}
            onSelect={(id) => {
              setProject(id);
              setMissing({});
              close();
            }}
          />
          <Sheet visible={picker === "status"} title="Status" onClose={close}>
            {(Object.keys(STATUS) as TaskStatus[]).map((key) => (
              <SheetOption
                key={key}
                label={STATUS[key].label}
                selected={key === shownStatus}
                leading={
                  <View
                    style={[styles.dot, { backgroundColor: STATUS[key].color }]}
                  />
                }
                onPress={() => {
                  setStatus(key);
                  close();
                }}
              />
            ))}
          </Sheet>
          <DateSheet
            visible={picker === "start"}
            title="Start Date"
            value={startDate ?? date}
            onClose={close}
            onClear={() => {
              setStartDate(null);
              close();
            }}
            onSelect={(iso) => {
              setStartDate(iso);
              if (date < iso) setDate(iso);
              close();
            }}
          />
          <DateSheet
            visible={picker === "date"}
            title="Due Date"
            value={date}
            min={startDate ?? undefined}
            onClose={close}
            onSelect={(iso) => {
              setDate(iso);
              close();
            }}
          />
          <TimeSheet
            visible={picker === "time"}
            value={time}
            onClose={close}
            onSelect={(value) => {
              setTime(value);
              close();
            }}
          />
        </>
      }
    >
      <SelectCard
        label="Project"
        value={project?.name ?? "Choose a project"}
        strong
        error={missing.project ?? server.projectId}
        leading={project && <GroupTile groupId={project.groupId} />}
        onPress={() => setPicker("project")}
      />
      <InputCard
        label="Task Name"
        value={title}
        placeholder="What needs to be done?"
        maxLength={200}
        error={missing.title ?? server.title}
        onChangeText={(text) => {
          setTitle(text);
          setMissing({});
        }}
      />
      <InputCard
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Add a few details"
        multiline
        maxLength={5000}
        error={server.description}
      />
      <OptionGroup
        label="Priority"
        options={PRIORITY_OPTIONS}
        value={priority}
        onChange={setPriority}
      />
      <SelectCard
        label="Start Date (optional)"
        value={startDate ? formatLong(startDate) : "Not set"}
        gap={14}
        leading={calendar}
        error={server.startDate}
        onPress={() => setPicker("start")}
      />
      <SelectCard
        label="Date"
        value={formatLong(date)}
        gap={14}
        leading={calendar}
        error={server.dueDate}
        onPress={() => setPicker("date")}
      />
      <SelectCard
        label="Time"
        value={formatTime(time)}
        gap={14}
        leading={<Icon name="clock" size={s(21)} color={colors.lavender} />}
        error={server.dueTime}
        onPress={() => setPicker("time")}
      />
      <SelectCard
        label="Status"
        value={STATUS[shownStatus].label}
        error={server.status}
        leading={
          <View
            style={[styles.dot, { backgroundColor: STATUS[shownStatus].color }]}
          />
        }
        onPress={() => setPicker("status")}
      />
      {status === "progress" && !subtasks.length && (
        <OptionGroup
          label="Progress"
          options={PROGRESS_OPTIONS}
          value={String(progress ?? "")}
          onChange={(v) => setProgress(Number(v))}
        />
      )}

      <Card style={styles.checklist}>
        <AppText size={9} line={12} color={colors.muted}>
          Checklist
        </AppText>
        {subtasks.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.bullet} />
            <AppText size={13} style={styles.itemText}>
              {item.title}
            </AppText>
            <PressableScale
              accessibilityLabel={`Remove ${item.title}`}
              hitSlop={10}
              onPress={() =>
                setSubtasks(subtasks.filter((t) => t.id !== item.id))
              }
            >
              <Icon name="close" size={s(14)} color={colors.muted} />
            </PressableScale>
          </View>
        ))}
        <View style={styles.item}>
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
          <PressableScale
            accessibilityLabel="Add step"
            style={styles.add}
            onPress={addSubtask}
          >
            <Icon name="plus" size={s(14)} color={colors.primary} />
          </PressableScale>
        </View>
      </Card>
      <View>
        {!!save.error && (
          <AppText
            size={12}
            line={17}
            align="center"
            color={colors.danger}
            accessibilityRole="alert"
          >
            {errorMessage(save.error)}
          </AppText>
        )}
      </View>
    </FormLayout>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: s(12),
    height: s(12),
    borderRadius: s(6),
    marginHorizontal: s(5),
  },
  checklist: { paddingHorizontal: s(16), paddingVertical: s(14) },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    minHeight: s(38),
  },
  bullet: {
    width: s(6),
    height: s(6),
    borderRadius: s(3),
    backgroundColor: colors.lavender,
  },
  itemText: { flex: 1 },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: s(13),
    color: colors.ink,
    padding: 0,
    height: s(30),
  },
  add: {
    width: s(28),
    height: s(28),
    borderRadius: s(8),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
