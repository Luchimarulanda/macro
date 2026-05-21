import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@step_sessions';

export interface StepSession {
  id: number;
  date: string;
  time: string;
  steps: number;
  calories: number;
  distance_km: number;
  active_minutes: number;
}

export async function loadStepHistory(): Promise<StepSession[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveStepSession(session: StepSession): Promise<void> {
  const existing = await loadStepHistory();
  await AsyncStorage.setItem(KEY, JSON.stringify([session, ...existing]));
}

export async function deleteStepSession(id: number): Promise<void> {
  const existing = await loadStepHistory();
  await AsyncStorage.setItem(KEY, JSON.stringify(existing.filter(s => s.id !== id)));
}

export async function clearStepHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
