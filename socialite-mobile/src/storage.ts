import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from './types';
import { DEFAULT_SERVICES } from './services';

const STORE_KEY = 'socialite.state.v1';

const DEFAULT_STATE: AppState = {
  services: DEFAULT_SERVICES,
  activeId: null,
  theme: 'dark',
};

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    if (!raw) return DEFAULT_STATE;

    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      services:
        Array.isArray(parsed.services) && parsed.services.length
          ? parsed.services
          : DEFAULT_SERVICES,
      activeId: parsed.activeId ?? null,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export async function saveState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* best-effort persistence */
  }
}
