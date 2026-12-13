import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type Session = { accessToken: string; refreshToken: string };

const KEY = 'taskflow.session';

// SecureStore (Keychain / Keystore) does not exist on web, which falls back to local storage.
const store =
  Platform.OS === 'web'
    ? { get: AsyncStorage.getItem, set: AsyncStorage.setItem, remove: AsyncStorage.removeItem }
    : { get: SecureStore.getItemAsync, set: SecureStore.setItemAsync, remove: SecureStore.deleteItemAsync };

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await store.get(KEY);
    const session = raw ? (JSON.parse(raw) as Session) : null;
    return session?.accessToken && session.refreshToken ? session : null;
  } catch (error) {
    console.warn('Could not restore the session', error);
    return null;
  }
}

export async function saveSession(session: Session | null) {
  try {
    if (session) await store.set(KEY, JSON.stringify(session));
    else await store.remove(KEY);
  } catch (error) {
    console.warn('Could not store the session', error);
  }
}
