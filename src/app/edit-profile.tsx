import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { deviceTimezone } from "../api/config";
import { errorMessage, fieldErrors, toApiError } from "../api/errors";
import type { ProfileChanges } from "../api/services/user";
import type { UploadImage } from "../api/upload";
import {
  AppText,
  Avatar,
  ErrorState,
  Loading,
  PressableScale,
} from "../components/ui";
import { InputCard, PasswordInput } from "../components/forms";
import { FormLayout, Header, Screen } from "../components/layout";
import type { User } from "../data/types";
import { useSaveProfile } from "../query/useActions";
import { useMe } from "../query/useData";
import { showToast } from "../store/toast";
import { colors, s } from "../theme";
import { useSubmitLock } from '../utils/hooks';
import { emailError, nameError } from "../utils/validate";

export default function EditProfile() {
  const me = useMe();
  if (me.data) return <ProfileForm user={me.data} />;
  return (
    <Screen>
      <Header title="Edit Profile" />
      {me.isError ? (
        <ErrorState error={me.error} onRetry={me.refetch} />
      ) : (
        <Loading />
      )}
    </Screen>
  );
}

function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const save = useSaveProfile();
  const once = useSubmitLock();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role ?? "");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<UploadImage | null>();
  const [submitted, setSubmitted] = useState(false);

  const shownAvatar =
    avatar === undefined ? user.avatar : (avatar?.uri ?? null);
  const emailChanged = email.trim().toLowerCase() !== user.email.toLowerCase();
  const local = {
    name: nameError(name),
    email: emailError(email),
    password:
      emailChanged && !password
        ? "Enter your password to change your email"
        : undefined,
  };
  const server = fieldErrors(save.error);
  const incorrect =
    save.error && toApiError(save.error).code === "INCORRECT_PASSWORD";


  const submit = () => {
    setSubmitted(true);
    if (local.name || local.email || local.password) return;

    const changes: ProfileChanges = {};
    if (name.trim() !== user.name) changes.name = name.trim();
    if (role.trim() !== (user.role ?? "")) changes.role = role.trim();
    if (emailChanged)
      Object.assign(changes, {
        email: email.trim(),
        currentPassword: password,
      });
    const timezone = deviceTimezone();
    if (timezone && timezone !== user.timezone) changes.timezone = timezone;

    once(async () => {
      try {
        await save.mutateAsync({ changes, avatar });
        showToast("Profile updated", "success");
        router.back();
      } catch {
        // Shown from the mutation state.
      }
    });
  };

  return (
    <FormLayout
      title="Edit Profile"
      submitLabel="Save Changes"
      submitting={save.isPending}
      onSubmit={submit}
    >
      <View style={styles.photo}>
        <Avatar profile={{ name, avatar: shownAvatar }} size={96} />
        <View style={styles.actions}>
          <PressableScale style={styles.change}>
            <AppText size={11} color={colors.primary}>
              Change Photo
            </AppText>
          </PressableScale>
          {!!shownAvatar && (
            <PressableScale
              style={styles.change}
              onPress={() => setAvatar(user.avatar ? null : undefined)}
            >
              <AppText size={11} color={colors.danger}>
                Remove
              </AppText>
            </PressableScale>
          )}
        </View>
      </View>
      <InputCard
        label="Full Name"
        value={name}
        onChangeText={setName}
        maxLength={80}
        error={(submitted && local.name) || server.name}
      />
      <InputCard
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={(submitted && local.email) || server.email}
      />
      {emailChanged && (
        <PasswordInput
          label="Current Password"
          value={password}
          onChangeText={setPassword}
          error={
            (submitted && local.password) ||
            (incorrect ? errorMessage(save.error) : server.currentPassword)
          }
        />
      )}
      <InputCard
        label="Role"
        value={role}
        onChangeText={setRole}
        maxLength={80}
        error={server.role}
      />
      <View>
        {!!save.error && !incorrect && (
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
  photo: { alignItems: "center", gap: s(12) },
  actions: { flexDirection: "row", gap: s(10) },
  change: {
    height: s(31),
    paddingHorizontal: s(20),
    borderRadius: s(9),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
