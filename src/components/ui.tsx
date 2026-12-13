import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  type TextProps,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  LinearTransition,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { errorMessage } from "../api/errors";
import { groupById } from "../data/groups";
import type { GroupId, ProjectSummary, Task, TaskStatus } from "../data/types";
import { useSettings } from "../store/settings";
import { colors, fonts, radius, s, shadows } from "../theme";
import { dayOfMonth, formatTime, shortMonth, today } from "../utils/date";
import { Icon, type IconName } from "./Icon";

type AppTextProps = TextProps & {
  size?: number;
  weight?: keyof typeof fonts;
  color?: string;
  line?: number;
  align?: TextStyle["textAlign"];
};

export function AppText({
  size = 14,
  weight = "regular",
  color = colors.ink,
  line,
  align,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      {...rest}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: s(size),
          lineHeight: s(line ?? Math.round(size * 1.28)),
          color,
          textAlign: align,
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: boolean;
};

/** Every tappable surface in the app: springs down slightly while pressed. */
export function PressableScale({
  style,
  scaleTo = 0.97,
  haptic,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: PressableScaleProps) {
  const { settings } = useSettings();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      style={[style, animated]}
      onPressIn={(e) => {
        scale.set(withSpring(scaleTo, { duration: 180 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, { duration: 320 }));
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic && settings.haptics && Platform.OS !== "web")
          Haptics.selectionAsync();
        onPress?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}

/** The design's signature button silhouette: rounded corners with gently bowed top and bottom edges. */
export function BulgeShape({
  color,
  radius = 16,
  bulge = 2,
}: {
  color: string;
  radius?: number;
  bulge?: number;
}) {
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  const r = Math.min(radius, h / 2 - bulge);
  const b = bulge;
  // Clockwise from the top left: top edge, right side, bottom edge, left side.
  const outline = [
    `M${r},${b} Q${w / 2},${-b} ${w - r},${b}`,
    `Q${w},${b} ${w},${r + b} V${h - r - b} Q${w},${h - b} ${w - r},${h - b}`,
    `Q${w / 2},${h + b} ${r},${h - b}`,
    `Q0,${h - b} 0,${h - r - b} V${r + b} Q0,${b} ${r},${b} Z`,
  ].join(" ");

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) =>
        setSize({
          w: e.nativeEvent.layout.width,
          h: e.nativeEvent.layout.height,
        })
      }
      pointerEvents="none"
    >
      {w > 0 && (
        <Svg width={w} height={h}>
          <Path d={outline} fill={color} />
        </Svg>
      )}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "soft" | "danger";
  trailingArrow?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Shows a spinner and blocks further taps. */
  loading?: boolean;
  disabled?: boolean;
};

const BUTTON_COLORS = {
  primary: { fill: colors.primary, text: colors.white },
  soft: { fill: colors.primarySoft, text: colors.primary },
  danger: { fill: colors.dangerSoft, text: colors.danger },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  trailingArrow,
  style,
  loading,
  disabled,
}: ButtonProps) {
  const colorsFor = BUTTON_COLORS[variant];
  const blocked = loading || disabled;

  return (
    <PressableScale
      haptic
      onPress={onPress}
      disabled={blocked}
      accessibilityLabel={label}
      accessibilityState={{ busy: loading, disabled: blocked }}
      style={[buttonStyles.button, disabled && buttonStyles.disabled, style]}
    >
      {variant === "primary" && <View style={buttonStyles.glow} />}
      <BulgeShape color={colorsFor.fill} radius={s(17)} />
      {loading ? (
        <ActivityIndicator color={colorsFor.text} />
      ) : (
        <AppText size={19} weight="semibold" color={colorsFor.text}>
          {label}
        </AppText>
      )}
      {trailingArrow && !loading && (
        <View style={buttonStyles.arrow}>
          <Icon name="forward" size={s(19)} color={colorsFor.text} />
        </View>
      )}
    </PressableScale>
  );
}

const buttonStyles = StyleSheet.create({
  button: { height: s(52), alignItems: "center", justifyContent: "center" },
  glow: {
    position: "absolute",
    left: s(10),
    right: s(10),
    top: s(14),
    bottom: s(2),
    borderRadius: s(16),
    boxShadow: shadows.button,
  },
  disabled: { opacity: 0.5 },
  arrow: { position: "absolute", right: s(24) },
});

export function Card({ style, ...rest }: ViewProps) {
  return <View {...rest} style={[cardStyle, style]} />;
}

export const cardStyle = {
  backgroundColor: colors.white,
  borderRadius: radius.card,
  boxShadow: shadows.card,
} as const;

export function GroupTile({
  groupId,
  size = 24,
}: {
  groupId: GroupId;
  size?: number;
}) {
  const group = groupById(groupId);
  return (
    <View
      style={{
        width: s(size),
        height: s(size),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: group.tint,
        borderRadius: size > 28 ? s(9) : radius.tile,
      }}
    >
      <Icon name={group.icon} size={s(size * 0.62)} color={group.color} />
    </View>
  );
}

export const STATUS: Record<
  TaskStatus,
  { label: string; color: string; tint: string }
> = {
  todo: { label: "To-do", color: colors.blue, tint: colors.blueSoft },
  progress: {
    label: "In Progress",
    color: colors.coral,
    tint: colors.coralSoft,
  },
  done: { label: "Done", color: colors.primary, tint: colors.primarySoft },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, color, tint } = STATUS[status];
  return (
    <View style={[statusBadgeStyles.badge, { backgroundColor: tint }]}>
      <AppText size={9} line={12} color={color}>
        {label}
      </AppText>
    </View>
  );
}

const statusBadgeStyles = StyleSheet.create({
  badge: {
    height: s(14),
    minWidth: s(35),
    paddingHorizontal: s(6),
    borderRadius: s(7),
    alignItems: "center",
    justifyContent: "center",
  },
});

export function CountBadge({ count }: { count: number }) {
  return (
    <View style={countBadgeStyles.count}>
      <AppText size={11} line={14} color={colors.primary}>
        {count}
      </AppText>
    </View>
  );
}

const countBadgeStyles = StyleSheet.create({
  count: {
    minWidth: s(16),
    height: s(16),
    paddingHorizontal: s(3),
    borderRadius: s(8),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
});

const AVATAR_COLORS = [
  [colors.violetSoft, colors.violet],
  [colors.pinkSoft, colors.pink],
  [colors.orangeSoft, colors.orange],
  [colors.blueSoft, colors.blue],
];

export function Avatar({
  profile,
  size,
}: {
  profile: { name: string; avatar?: string | null };
  size: number;
}) {
  const box = { width: s(size), height: s(size), borderRadius: s(size / 2) };

  const name = profile.name ?? "";
  const words = name.split(/\s+/).filter(Boolean).slice(0, 2);
  const initials = words.map((word) => word[0].toUpperCase()).join("");
  const [tint, color] = AVATAR_COLORS[name.length % AVATAR_COLORS.length];
  return (
    <View
      style={[
        box,
        {
          backgroundColor: tint,
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <AppText size={size * 0.34} weight="semibold" color={color}>
        {initials}
      </AppText>
    </View>
  );
}

type LogoProps = {
  project: { groupId: GroupId } & Partial<
    Pick<ProjectSummary, "coverImage" | "coverColor">
  >;
  size?: number;
};

/** The uploaded cover, or the group icon (on the project's colour when it has one). */
export function ProjectLogo({ project, size = 44 }: LogoProps) {
  const round = { width: s(size), height: s(size), borderRadius: s(size / 2) };

  if (!project.coverColor)
    return <GroupTile groupId={project.groupId} size={size} />;
  return (
    <View
      style={[
        round,
        {
          backgroundColor: project.coverColor,
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <Icon
        name={groupById(project.groupId).icon}
        size={s(size * 0.55)}
        color={colors.white}
      />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function useAnimatedPercent(percent: number) {
  const value = useSharedValue(0);
  useEffect(() => {
    value.value = withTiming(percent / 100, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
  }, [percent, value]);
  return value;
}

type RingProps = {
  size: number;
  stroke: number;
  percent: number;
  color: string;
  track: string;
  rotation?: number;
  children?: ReactNode;
};

export function ProgressRing({
  size,
  stroke,
  percent,
  color,
  track,
  rotation = 0,
  children,
}: RingProps) {
  const value = useAnimatedPercent(percent);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - value.value),
    // A zero-length round cap would still paint a dot.
    opacity: value.value > 0.001 ? 1 : 0,
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: `${rotation}deg` }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={track}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
        />
      </Svg>
      <View
        style={[
          StyleSheet.absoluteFill,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function ProgressBar({
  percent,
  color,
  track = "#FFFFFF",
  height = 6,
}: {
  percent: number;
  color: string;
  track?: string;
  height?: number;
}) {
  const value = useAnimatedPercent(percent);
  const fill = useAnimatedStyle(() => ({ width: `${value.value * 100}%` }));
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: track,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={[
          { height, borderRadius: height / 2, backgroundColor: color },
          fill,
        ]}
      />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: IconName;
  title: string;
  message: string;
}) {
  return (
    <View style={emptyStateStyles.wrap}>
      <View style={emptyStateStyles.circle}>
        <Icon name={icon} size={s(30)} color={colors.primary} />
      </View>
      <AppText
        size={16}
        weight="semibold"
        align="center"
        style={{ marginTop: s(16) }}
      >
        {title}
      </AppText>
      <AppText
        size={12}
        line={18}
        color={colors.muted}
        align="center"
        style={{ marginTop: s(6) }}
      >
        {message}
      </AppText>
    </View>
  );
}

const emptyStateStyles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: s(48),
    paddingHorizontal: s(40),
  },
  circle: {
    width: s(72),
    height: s(72),
    borderRadius: s(36),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

/** Staggered fade-up used when content first appears. */
export function Enter({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 8) * 55).duration(360)}
      layout={LinearTransition.duration(220)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function Loading() {
  return (
    <View
      style={{ paddingVertical: s(48), alignItems: "center" }}
      accessibilityLabel="Loading"
    >
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <View>
      <EmptyState
        icon="refresh"
        title="Couldn’t load"
        message={errorMessage(error)}
      />
      <Button
        label="Try Again"
        variant="soft"
        onPress={onRetry}
        style={styles.retry}
      />
    </View>
  );
}

/** "Load more" for paginated lists. */
export function LoadMore({
  query,
}: {
  query: {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
  };
}) {
  if (!query.hasNextPage) return null;
  return (
    <Button
      label="Load More"
      variant="soft"
      loading={query.isFetchingNextPage}
      onPress={() => query.fetchNextPage()}
      style={styles.retry}
    />
  );
}

export function TaskCard({
  task,
  showDate,
}: {
  task: Task;
  showDate?: boolean;
}) {
  const router = useRouter();
  const { project } = task;

  // Lists that span several days also say which day, unless it is today.
  let day = "";
  if (showDate && task.dueDate !== today()) {
    day = `${dayOfMonth(task.dueDate)} ${shortMonth(task.dueDate)}, `;
  }

  return (
    <PressableScale
      accessibilityLabel={task.title}
      onPress={() =>
        router.push({ pathname: "/task/[id]", params: { id: task.id } })
      }
      style={[cardStyle, taskCardStyles.task]}
    >
      <AppText
        size={11}
        line={14}
        color={colors.muted}
        numberOfLines={1}
        style={taskCardStyles.clearOfTile}
      >
        {project?.name}
      </AppText>
      <AppText
        size={14}
        line={18}
        numberOfLines={1}
        style={taskCardStyles.taskTitle}
      >
        {task.title}
      </AppText>
      <View style={taskCardStyles.taskMeta}>
        <View style={taskCardStyles.time}>
          <Icon name="clock" size={s(12)} color={colors.lavender} />
          <AppText size={11} line={14} color={colors.lavender}>
            {day}
            {formatTime(task.dueTime)}
          </AppText>
        </View>
        <StatusBadge status={task.status} />
      </View>
      {project && (
        <View style={taskCardStyles.tile}>
          <GroupTile groupId={project.groupId} />
        </View>
      )}
    </PressableScale>
  );
}

const taskCardStyles = StyleSheet.create({
  task: { height: s(94), padding: s(16) },
  clearOfTile: { paddingRight: s(28) },
  taskTitle: { marginTop: s(8) },
  taskMeta: {
    marginTop: s(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginRight: -s(4),
  },
  time: { flexDirection: "row", alignItems: "center", gap: s(7) },
  tile: { position: "absolute", top: s(12), right: s(12) },
});

// Shared by the retry and load-more buttons
const styles = StyleSheet.create({
  retry: { marginHorizontal: s(22), marginTop: s(4) },
});
