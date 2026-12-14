import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage, fieldErrors } from '../api/errors';
import { Icon } from '../components/Icon';
import { InputCard, PasswordInput } from '../components/forms';
import { FormLayout } from '../components/layout';
import { AppText } from '../components/ui';
import { useForgotPassword, useResetPassword } from '../query/useActions';
import { showToast } from '../store/toast';
import { colors, s } from '../theme';
import { useSubmitLock } from '../utils/hooks';
import { emailError, newPasswordError } from '../utils/validate';

/** Two steps: request a code by email, then choose a new password with it. */
export default function ForgotPassword() {
  const router = useRouter();
  const request = useForgotPassword();
  const reset = useResetPassword();
  const once = useSubmitLock();

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const error = step === 'email' ? request.error : reset.error;
  const server = fieldErrors(error);
  const local = {
    email: emailError(email),
    code: step === 'code' && !/^\d{8}$/.test(code) ? 'Enter the 8-digit code' : undefined,
    password: step === 'code' ? newPasswordError(password) : undefined,
  };

  const submit = () => {
    setSubmitted(true);
    if (local.email || local.code || local.password) return;
    once(async () => {
      try {
        if (step === 'email') {
          const { message } = await request.mutateAsync(email.trim());
          showToast(message, 'success');
          setSubmitted(false);
          setStep('code');
        } else {
          const { message } = await reset.mutateAsync({ email: email.trim(), code, newPassword: password });
          showToast(message, 'success');
          router.replace('/sign-in');
        }
      } catch {
        // Shown from the mutation state.
      }
    });
  };

  return (
    <FormLayout
      title="Reset Password"
      submitLabel={step === 'email' ? 'Send Code' : 'Update Password'}
      submitting={request.isPending || reset.isPending}
      onSubmit={submit}>
      <AppText color={colors.muted} line={18}>
        {step === 'email'
          ? 'Enter your account email and we will send you an 8-digit reset code.'
          : 'Enter the code from your email. It is valid for 15 minutes.'}
      </AppText>
      <InputCard label="Email" value={email} onChangeText={setEmail} placeholder="you@company.com" editable={step === 'email'}
        keyboardType="email-address" autoCapitalize="none" autoComplete="email"
        leading={<Icon name="mail" size={s(20)} color={colors.primary} />} error={(submitted && local.email) || server.email} />
      {step === 'code' && (
        <>
          <InputCard label="Reset Code" value={code} onChangeText={(text) => setCode(text.replace(/\D/g, ''))} placeholder="12345678"
            keyboardType="number-pad" maxLength={8} autoComplete="one-time-code" error={(submitted && local.code) || server.code} />
          <PasswordInput label="New Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters"
            error={(submitted && local.password) || server.newPassword} />
        </>
      )}
      <View>
        {!!error && (
          <AppText size={12} line={17} align="center" color={colors.danger} accessibilityRole="alert">{errorMessage(error)}</AppText>
        )}
        {step === 'code' && (
          <AppText size={12} align="center" color={colors.primary} style={styles.link} accessibilityRole="link"
            onPress={() => {
              reset.reset();
              setSubmitted(false);
              setCode('');
              setStep('email');
            }}>
            Request a new code
          </AppText>
        )}
      </View>
    </FormLayout>
  );
}

const styles = StyleSheet.create({
  link: { marginTop: s(10) },
});
