import { useRouter } from "expo-router";
import { type ReactNode, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useProjects } from "../query/useData";
import { colors, MAX_CONTENT_WIDTH, s } from "../theme";
import { formatTime, fromISO, monthName, today, toISO } from "../utils/date";
import { Icon, type IconName } from "./Icon";
import {
  AppText,
  Button,
  ErrorState,
  GroupTile,
  Loading,
  LoadMore,
  PressableScale,
} from "./ui";

export function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={sheetStyles.fill}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Animated.View
          entering={FadeIn.duration(180)}
          style={sheetStyles.backdrop}
        >
          <Pressable
            accessibilityLabel="Close"
            style={StyleSheet.absoluteFill}
            onPress={onClose}
          />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(280)}
          style={[
            sheetStyles.sheet,
            { paddingBottom: insets.bottom + s(18), maxHeight: height * 0.85 },
          ]}
        >
          <View style={sheetStyles.grabber} />
          <AppText
            size={16}
            weight="semibold"
            align="center"
            style={sheetStyles.title}
          >
            {title}
          </AppText>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const sheetStyles = StyleSheet.create({
  fill: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(36, 37, 44, 0.4)",
  },
  sheet: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    backgroundColor: colors.white,
    paddingHorizontal: s(22),
    paddingTop: s(10),
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
  },
  grabber: {
    alignSelf: "center",
    width: s(40),
    height: s(4),
    borderRadius: s(2),
    backgroundColor: colors.primarySoft,
  },
  title: { marginTop: s(14), marginBottom: s(14) },
});

export function SheetOption({
  label,
  icon,
  leading,
  selected,
  onPress,
}: {
  label: string;
  icon?: IconName;
  leading?: ReactNode;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      haptic
      onPress={onPress}
      style={[
        sheetOptionStyles.option,
        selected && sheetOptionStyles.optionSelected,
      ]}
    >
      {leading ??
        (icon && (
          <View style={sheetOptionStyles.optionIcon}>
            <Icon name={icon} size={s(17)} color={colors.primary} />
          </View>
        ))}
      <AppText
        style={sheetOptionStyles.optionLabel}
        weight={selected ? "semibold" : "regular"}
      >
        {label}
      </AppText>
      {selected && <Icon name="check" size={s(16)} color={colors.primary} />}
    </PressableScale>
  );
}

const sheetOptionStyles = StyleSheet.create({
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    height: s(52),
    paddingHorizontal: s(12),
    borderRadius: s(14),
  },
  optionSelected: { backgroundColor: "#F6F3FF" },
  optionIcon: {
    width: s(32),
    height: s(32),
    borderRadius: s(9),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabel: { flex: 1 },
});

export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <AppText color={colors.muted} align="center" line={19}>
        {message}
      </AppText>
      <Button
        label={confirmLabel}
        variant="danger"
        onPress={onConfirm}
        style={{ marginTop: s(20) }}
      />
      <Button
        label="Cancel"
        variant="soft"
        onPress={onClose}
        style={{ marginTop: s(10) }}
      />
    </Sheet>
  );
}

type DateProps = {
  visible: boolean;
  title: string;
  value: string;
  min?: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
  onClear?: () => void;
};

export function DateSheet(props: DateProps) {
  return (
    <Sheet visible={props.visible} title={props.title} onClose={props.onClose}>
      {props.visible && <MonthGrid {...props} />}
      {props.onClear && (
        <Button
          label="Clear Date"
          variant="soft"
          onPress={props.onClear}
          style={{ marginTop: s(12) }}
        />
      )}
    </Sheet>
  );
}

function MonthGrid({ value, min, onSelect }: DateProps) {
  const start = fromISO(value);
  const [month, setMonth] = useState(
    new Date(start.getFullYear(), start.getMonth(), 1),
  );
  const year = month.getFullYear();
  const index = month.getMonth();
  const days = new Date(year, index + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(month.getDay()).fill(null),
    ...Array.from({ length: days }, (_, i) =>
      toISO(new Date(year, index, i + 1)),
    ),
  ];

  return (
    <View>
      <View style={monthGridStyles.monthRow}>
        <PressableScale
          accessibilityLabel="Previous month"
          style={monthGridStyles.arrow}
          onPress={() => setMonth(new Date(year, index - 1, 1))}
        >
          <Icon name="chevronLeft" size={s(16)} color={colors.primary} />
        </PressableScale>
        <AppText weight="medium">
          {monthName(index)} {year}
        </AppText>
        <PressableScale
          accessibilityLabel="Next month"
          style={monthGridStyles.arrow}
          onPress={() => setMonth(new Date(year, index + 1, 1))}
        >
          <Icon name="chevronRight" size={s(16)} color={colors.primary} />
        </PressableScale>
      </View>
      <View style={styles.grid}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <View key={i} style={monthGridStyles.cell}>
            <AppText size={11} color={colors.muted}>
              {d}
            </AppText>
          </View>
        ))}
        {cells.map((iso, i) => {
          const selected = iso === value;
          const disabled = !!iso && !!min && iso < min;
          return (
            <View key={iso ?? `empty${i}`} style={monthGridStyles.cell}>
              {iso && (
                <PressableScale
                  accessibilityLabel={iso}
                  disabled={disabled}
                  haptic
                  onPress={() => onSelect(iso)}
                  style={[
                    monthGridStyles.day,
                    iso === today() && monthGridStyles.today,
                    selected && styles.selected,
                  ]}
                >
                  <AppText
                    size={13}
                    color={
                      selected
                        ? colors.white
                        : disabled
                          ? colors.placeholder
                          : colors.ink
                    }
                  >
                    {fromISO(iso).getDate()}
                  </AppText>
                </PressableScale>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

type TimeProps = {
  visible: boolean;
  value: string;
  onSelect: (time: string) => void;
  onClose: () => void;
};

const monthGridStyles = StyleSheet.create({
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: s(8),
  },
  arrow: {
    width: s(32),
    height: s(32),
    borderRadius: s(10),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cell: {
    width: `${100 / 7}%`,
    height: s(40),
    alignItems: "center",
    justifyContent: "center",
  },
  day: {
    width: s(34),
    height: s(34),
    borderRadius: s(11),
    alignItems: "center",
    justifyContent: "center",
  },
  today: { backgroundColor: colors.primarySoft },
});

export function TimeSheet(props: TimeProps) {
  return (
    <Sheet visible={props.visible} title="Time" onClose={props.onClose}>
      {props.visible && <TimeGrid {...props} />}
    </Sheet>
  );
}

function TimeGrid({ value, onSelect }: TimeProps) {
  const [h, m] = value.split(":").map(Number);
  const [hour, setHour] = useState(h % 12 || 12);
  const [minute, setMinute] = useState(m);
  const [pm, setPm] = useState(h >= 12);
  const result = `${String((hour % 12) + (pm ? 12 : 0)).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  const chip = (
    key: string | number,
    label: string,
    active: boolean,
    onPress: () => void,
  ) => (
    <View key={key} style={timeGridStyles.timeCell}>
      <PressableScale
        haptic
        onPress={onPress}
        style={[timeGridStyles.chip, active && styles.selected]}
      >
        <AppText size={13} color={active ? colors.white : colors.primary}>
          {label}
        </AppText>
      </PressableScale>
    </View>
  );

  return (
    <View>
      <AppText size={11} color={colors.muted}>
        Hour
      </AppText>
      <View style={styles.grid}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((v) =>
          chip(v, String(v), hour === v, () => setHour(v)),
        )}
      </View>
      <AppText size={11} color={colors.muted} style={{ marginTop: s(8) }}>
        Minute
      </AppText>
      <View style={styles.grid}>
        {[0, 10, 15, 30, 40, 45].map((v) =>
          chip(v, String(v).padStart(2, "0"), minute === v, () => setMinute(v)),
        )}
        {chip("am", "AM", !pm, () => setPm(false))}
        {chip("pm", "PM", pm, () => setPm(true))}
      </View>
      <Button
        label={`Set ${formatTime(result)}`}
        onPress={() => onSelect(result)}
        style={{ marginTop: s(16) }}
      />
    </View>
  );
}

type ProjectSheetProps = {
  visible: boolean;
  selected?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

const timeGridStyles = StyleSheet.create({
  timeCell: { width: `${100 / 6}%`, padding: s(4) },
  chip: {
    height: s(34),
    borderRadius: s(10),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

/** Picks one of the user's active projects. */
export function ProjectSheet({
  visible,
  selected,
  onSelect,
  onClose,
}: ProjectSheetProps) {
  const router = useRouter();
  const projects = useProjects({ limit: 100, sort: "name" }, visible);
  const items = projects.data?.items ?? [];

  return (
    <Sheet visible={visible} title="Project" onClose={onClose}>
      {items.map((project) => (
        <SheetOption
          key={project.id}
          label={project.name}
          leading={<GroupTile groupId={project.groupId} size={32} />}
          selected={project.id === selected}
          onPress={() => onSelect(project.id)}
        />
      ))}
      {projects.isPending && <Loading />}
      {projects.isError && !items.length && (
        <ErrorState error={projects.error} onRetry={projects.refetch} />
      )}
      {projects.isSuccess && !items.length && (
        <SheetOption
          label="Create a project"
          icon="plus"
          onPress={() => {
            onClose();
            router.push("/project/new");
          }}
        />
      )}
      <LoadMore query={projects} />
    </Sheet>
  );
}

// Styles used by more than one component
const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap" },
  selected: { backgroundColor: colors.primary },
});
