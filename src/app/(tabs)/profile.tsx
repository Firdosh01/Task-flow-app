import { useRouter } from "expo-router";
import { useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { errorMessage } from "../../api/errors";
import {
  AppText,
  Avatar,
  Button,
  Card,
  Enter,
  ErrorState,
  Loading,
  PressableScale,
} from "../../components/ui";
import { Header, Screen } from "../../components/layout";
import { Icon, type IconName } from "../../components/Icon";
import { PasswordInput } from "../../components/forms";
import { ConfirmSheet, Sheet } from "../../components/sheets";
import {
  useDeleteAccount,
  useLogoutAll,
  useSignOut,
} from "../../query/useActions";
import { useDashboard, useHealth, useMe } from "../../query/useData";
import { type Settings, useSettings } from "../../store/settings";
import { colors, layout, s } from "../../theme";
import { useRefresh } from '../../utils/hooks';

/** Placeholder content for the Profile screen. The API has no team endpoints. */
const TEAM = [
  { name: "Marcus Lee", role: "Frontend Developer" },
  { name: "Priya Nair", role: "UX Researcher" },
  { name: "Daniel Okafor", role: "Project Manager" },
  { name: "Sofia Rossi", role: "Visual Designer" },
];

const TOGGLES: { key: keyof Settings; icon: IconName; label: string }[] = [
  { key: "haptics", icon: "vibrate", label: "Haptic feedback" },
  { key: "showCompleted", icon: "check", label: "Show completed in “All”" },
];

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const me = useMe();
  const dashboard = useDashboard();
  const health = useHealth();
  const signOut = useSignOut();
  const logoutAll = useLogoutAll();
  const refresh = useRefresh(me.refetch, dashboard.refetch, health.refetch);
  const [confirm, setConfirm] = useState<"logoutAll" | "delete" | null>(null);

  const profile = me.data;
  const data = dashboard.data;
  const stats = [
    { label: "Projects", value: data?.projects.total },
    { label: "Completed", value: data?.tasks.completed },
    { label: "Active", value: data?.projects.inProgress },
  ];
  
  const actions: {
    icon: IconName;
    label: string;
    detail?: string;
    danger?: boolean;
    onPress: () => void;
  }[] = [
    {
      icon: "lock",
      label: "Change password",
      onPress: () => router.push("/change-password"),
    },
    {
      icon: "logout",
      label: "Sign out of all devices",
      onPress: () => setConfirm("logoutAll"),
    },
    {
      icon: "trash",
      label: "Delete account",
      danger: true,
      onPress: () => setConfirm("delete"),
    },
    {
      icon: "refresh",
      label: "Server status",
      detail: health.isFetching
        ? "Checking…"
        : health.isError
          ? "Unreachable"
          : "Online",
      onPress: () => health.refetch(),
    },
  ];

  return (
    <Screen>
      <Header title="Profile" backTo="/home" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl {...refresh} tintColor={colors.primary} />
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: layout.tabBarHeight + insets.bottom + s(36) },
        ]}
      >
        {profile ? (
          <Enter style={styles.identity}>
            <Avatar profile={profile} size={88} />
            <AppText
              size={19}
              weight="semibold"
              line={24}
              style={{ marginTop: s(12) }}
            >
              {profile.name}
            </AppText>
            <AppText size={12} color={colors.muted} style={{ marginTop: s(2) }}>
              {[profile.role, profile.email].filter(Boolean).join(" · ")}
            </AppText>
            <PressableScale
              style={styles.edit}
              onPress={() => router.push("/edit-profile")}
            >
              <Icon name="edit" size={s(13)} color={colors.primary} />
              <AppText size={12} color={colors.primary}>
                Edit Profile
              </AppText>
            </PressableScale>
          </Enter>
        ) : me.isError ? (
          <ErrorState error={me.error} onRetry={me.refetch} />
        ) : (
          <Loading />
        )}

        <Enter index={1} style={styles.stats}>
          {stats.map((stat) => (
            <Card key={stat.label} style={styles.stat}>
              <AppText
                size={19}
                weight="semibold"
                color={colors.primary}
                line={24}
              >
                {stat.value ?? "–"}
              </AppText>
              <AppText size={11} color={colors.muted}>
                {stat.label}
              </AppText>
            </Card>
          ))}
        </Enter>
        {!!data?.projects.archived && (
          <AppText
            size={11}
            align="center"
            color={colors.muted}
            style={{ marginTop: s(8) }}
          >
            {data.projects.archived} archived{" "}
            {data.projects.archived === 1 ? "project" : "projects"} not counted
          </AppText>
        )}

        <Enter index={2}>
          <AppText size={16} weight="semibold" style={styles.heading}>
            My Team
          </AppText>
          <Card style={styles.group}>
            {TEAM.map((member) => (
              <View key={member.name} style={styles.row}>
                <Avatar profile={member} size={34} />
                <View style={styles.rowBody}>
                  <AppText size={13}>{member.name}</AppText>
                  <AppText size={11} color={colors.muted}>
                    {member.role}
                  </AppText>
                </View>
              </View>
            ))}
          </Card>
        </Enter>

        <Enter index={3}>
          <AppText size={16} weight="semibold" style={styles.heading}>
            Settings
          </AppText>
          <Card style={styles.group}>
            {TOGGLES.map((toggle) => (
              <View key={toggle.key} style={styles.row}>
                <View style={styles.rowIcon}>
                  <Icon
                    name={toggle.icon}
                    size={s(16)}
                    color={colors.primary}
                  />
                </View>
                <AppText size={13} style={styles.rowBody}>
                  {toggle.label}
                </AppText>
                <Switch
                  accessibilityLabel={toggle.label}
                  value={settings[toggle.key]}
                  onValueChange={(value) =>
                    updateSettings({ [toggle.key]: value })
                  }
                  trackColor={{ true: colors.primary, false: "#DCD8E8" }}
                  thumbColor={colors.white}
                  {...{ activeThumbColor: colors.white }}
                />
              </View>
            ))}
            {actions.map((action) => (
              <PressableScale
                key={action.label}
                style={styles.row}
                onPress={action.onPress}
              >
                <View style={styles.rowIcon}>
                  <Icon
                    name={action.icon}
                    size={s(16)}
                    color={action.danger ? colors.danger : colors.primary}
                  />
                </View>
                <AppText
                  size={13}
                  style={styles.rowBody}
                  color={action.danger ? colors.danger : colors.ink}
                >
                  {action.label}
                </AppText>
                {action.detail ? (
                  <AppText
                    size={11}
                    color={health.isError ? colors.danger : colors.muted}
                  >
                    {action.detail}
                  </AppText>
                ) : (
                  <Icon name="chevronRight" size={s(16)} color={colors.muted} />
                )}
              </PressableScale>
            ))}
          </Card>
        </Enter>

        <Button
          label="Sign Out"
          variant="soft"
          loading={signOut.isPending}
          onPress={() => signOut.mutate()}
          style={{ marginTop: s(24) }}
        />
      </ScrollView>
      <ConfirmSheet
        visible={confirm === "logoutAll"}
        title="Sign out everywhere?"
        message="Every device signed in to this account, including this one, will need to sign in again."
        confirmLabel="Sign Out All"
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          logoutAll.mutate();
        }}
      />
      <Sheet
        visible={confirm === "delete"}
        title="Delete your account?"
        onClose={() => setConfirm(null)}
      >
        {confirm === "delete" && (
          <DeleteAccount onClose={() => setConfirm(null)} />
        )}
      </Sheet>
    </Screen>
  );
}

/** Mounted only while open, so the typed password and any error are discarded on close. */
function DeleteAccount({ onClose }: { onClose: () => void }) {
  const remove = useDeleteAccount();
  const [password, setPassword] = useState("");

  return (
    <View style={{ gap: s(12) }}>
      <AppText color={colors.muted} align="center" line={19}>
        Your account, projects and tasks will be removed permanently.
        Enter your password to confirm.
      </AppText>
      <PasswordInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={remove.error ? errorMessage(remove.error) : undefined}
      />
      <Button
        label="Delete Account"
        variant="danger"
        disabled={!password}
        loading={remove.isPending}
        onPress={() => remove.mutate(password)}
      />
      <Button label="Cancel" variant="soft" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: layout.gutter, paddingTop: s(8) },
  identity: { alignItems: "center" },
  edit: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(6),
    marginTop: s(12),
    height: s(32),
    paddingHorizontal: s(16),
    borderRadius: s(10),
    backgroundColor: colors.primarySoft,
  },
  stats: { flexDirection: "row", gap: s(12), marginTop: s(20) },
  stat: { flex: 1, alignItems: "center", paddingVertical: s(12) },
  heading: { marginTop: s(24), marginBottom: s(12) },
  group: { paddingVertical: s(6), paddingHorizontal: s(14) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    minHeight: s(52),
  },
  rowIcon: {
    width: s(32),
    height: s(32),
    borderRadius: s(9),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: { flex: 1 },
});
