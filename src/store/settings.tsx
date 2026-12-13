import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Settings = { haptics: boolean; showCompleted: boolean };

const STORAGE_KEY = "taskflow.settings";
const DEFAULTS: Settings = { haptics: true, showCompleted: true };

const SettingsContext = createContext({
  settings: DEFAULTS,
  updateSettings: (_changes: Partial<Settings>) => {},
});

/** Preferences kept on this device. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(
        (saved) => saved && setSettings({ ...DEFAULTS, ...JSON.parse(saved) }),
      )
      .catch((error) => console.warn("Could not restore settings", error));
  }, []);

  const updateSettings = (changes: Partial<Settings>) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
      console.warn("Could not save settings", error),
    );
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
