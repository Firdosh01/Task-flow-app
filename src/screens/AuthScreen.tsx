import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deviceTimezone } from '../api/config';
import { errorMessage, fieldErrors } from '../api/errors';
import { Icon } from '../components/Icon';
import { InputCard, PasswordInput } from '../components/forms';
import { Header, INTRO_BLOBS, Screen } from '../components/layout';
import { AppText, Button, Enter } from '../components/ui';
import { useLogin, useRegister } from '../query/useActions';
import { useHealth } from '../query/useData';
import { colors, layout, s } from '../theme';
import { useSubmitLock } from '../utils/hooks';
import { emailError, nameError, newPasswordError } from '../utils/validate';

/** Sign in and sign up share one form. */
export function AuthScreen({ mode }: { mode: 'signIn' | 'signUp' }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const signingUp = mode === 'signUp';
  const login = useLogin();
  const register = useRegister();
  const active = signingUp ? register : login;
  const health = useHealth();
  const once = useSubmitLock();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // A new password has rules; signing in only needs one to be typed.
  const passwordError = () => {
    if (signingUp) return newPasswordError(password);
    if (!password) return 'Enter your password';
    return undefined;
  };

  const local = {
    name: signingUp ? nameError(name) : undefined,
    email: emailError(email),
    password: passwordError(),
  };
  const server = fieldErrors(active.error);
  const errors = {
    name: (submitted && local.name) || server.name,
    email: (submitted && local.email) || server.email,
    password: (submitted && local.password) || server.password,
  };
  const formError = active.error && !server.name && !server.email && !server.password ? errorMessage(active.error) : undefined;

  const edit = (set: (text: string) => void) => (text: string) => {
    set(text);
    if (active.error) active.reset();
  };

  const submit = () => {
    setSubmitted(true);
    if (local.name || local.email || local.password) return;
    // Failures are shown from the mutation state.
    once(() =>
      (signingUp
        ? register.mutateAsync({ name: name.trim(), email: email.trim(), password, timezone: deviceTimezone() })
        : login.mutateAsync({ email: email.trim(), password })
      ).catch(() => {}),
    );
  };

  return (
    <Screen blobs={INTRO_BLOBS}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <Header title={signingUp ? 'Sign Up' : 'Sign In'} />
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + s(30) }]}
          keyboardShouldPersistTaps="handled">
          <Enter>
            <AppText size={24} weight="semibold" line={30}>{signingUp ? 'Create your\naccount' : 'Welcome\nback!'}</AppText>
            <AppText color={colors.muted} line={18} style={styles.lead}>
              {signingUp ? 'Start organising your projects in minutes.' : 'Sign in to pick up where you left off.'}
            </AppText>
          </Enter>

          <Enter index={1} style={styles.form}>
            {signingUp && (
              <InputCard label="Full Name" value={name} onChangeText={edit(setName)} placeholder="Your name" autoCapitalize="words"
                maxLength={80} leading={<Icon name="user" size={s(20)} color={colors.primary} />} error={errors.name} />
            )}
            <InputCard label="Email" value={email} onChangeText={edit(setEmail)} placeholder="you@company.com"
              keyboardType="email-address" autoCapitalize="none" autoComplete="email"
              leading={<Icon name="mail" size={s(20)} color={colors.primary} />} error={errors.email} />
            <PasswordInput label="Password" value={password} onChangeText={edit(setPassword)}
              placeholder={signingUp ? 'At least 8 characters' : 'Your password'} onSubmitEditing={submit} error={errors.password} />
            {!signingUp && (
              <AppText size={12} align="right" color={colors.primary} accessibilityRole="link" onPress={() => router.push('/forgot-password')}>
                Forgot password?
              </AppText>
            )}
          </Enter>

          <Enter index={2} style={styles.actions}>
            {!!(formError || health.isError) && (
              <AppText size={12} line={17} align="center" color={colors.danger} style={styles.error} accessibilityRole="alert">
                {formError ?? errorMessage(health.error)}
              </AppText>
            )}
            <Button label={signingUp ? 'Create Account' : 'Sign In'} trailingArrow loading={active.isPending} onPress={submit} />
            <AppText size={12} align="center" color={colors.muted} style={styles.switch}>
              {signingUp ? 'Already have an account? ' : 'New here? '}
              <AppText size={12} weight="semibold" color={colors.primary}
                onPress={() => router.replace(signingUp ? '/sign-in' : '/sign-up')}>
                {signingUp ? 'Sign In' : 'Create an account'}
              </AppText>
            </AppText>
          </Enter>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: layout.gutter, paddingTop: s(16) },
  lead: { marginTop: s(8) },
  form: { marginTop: s(30), gap: s(16) },
  actions: { marginTop: 'auto', paddingTop: s(32) },
  error: { marginBottom: s(12) },
  switch: { marginTop: s(20) },
});
