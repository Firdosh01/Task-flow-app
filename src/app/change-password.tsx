import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { errorMessage, fieldErrors, toApiError } from '../api/errors';
import { PasswordInput } from '../components/forms';
import { FormLayout } from '../components/layout';
import { AppText } from '../components/ui';
import { useChangePassword } from '../query/useActions';
import { showToast } from '../store/toast';
import { colors } from '../theme';
import { useSubmitLock } from '../utils/hooks';
import { newPasswordError } from '../utils/validate';

export default function ChangePassword() {
  const router = useRouter();
  const change = useChangePassword();
  const once = useSubmitLock();
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNext] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const server = fieldErrors(change.error);
  const incorrect = change.error && toApiError(change.error).code === 'INCORRECT_PASSWORD';
  const local = {
    current: currentPassword ? undefined : 'Enter your current password',
    next: newPasswordError(newPassword),
  };

  const submit = () => {
    setSubmitted(true);
    if (local.current || local.next) return;
    once(async () => {
      try {
        const { message } = await change.mutateAsync({ currentPassword, newPassword });
        showToast(message, 'success');
        router.back();
      } catch {
        // Shown from the mutation state.
      }
    });
  };

  return (
    <FormLayout title="Change Password" submitLabel="Update Password" submitting={change.isPending} onSubmit={submit}>
      <PasswordInput label="Current Password" value={currentPassword} onChangeText={setCurrent}
        error={(submitted && local.current) || (incorrect ? errorMessage(change.error) : server.currentPassword)} />
      <PasswordInput label="New Password" value={newPassword} onChangeText={setNext} placeholder="At least 8 characters"
        error={(submitted && local.next) || server.newPassword} />
      <View>
        {!!change.error && !incorrect && (
          <AppText size={12} line={17} align="center" color={colors.danger} accessibilityRole="alert">{errorMessage(change.error)}</AppText>
        )}
      </View>
    </FormLayout>
  );
}
