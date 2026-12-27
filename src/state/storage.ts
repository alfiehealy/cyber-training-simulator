import type { TrainingState } from './schema';
import { initialState, trainingStateSchema } from './schema';

const KEY = 'second-look:training';
const RECOVERY_KEY = `${KEY}:unreadable`;
const DEMO_KEY = 'second-look:demo';

export type StorageStatus = 'ok' | 'recovered' | 'unavailable';

export function parseTrainingState(text: string): TrainingState | undefined {
  try {
    const result = trainingStateSchema.safeParse(JSON.parse(text));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

export function readRecord(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearRecord(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is out of reach, so there is nothing saved to clear.
  }
  clearDemo();
}

export function load(): { state: TrainingState; status: StorageStatus } {
  let stored: string | null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    return { state: initialState, status: 'unavailable' };
  }
  if (stored === null) return { state: initialState, status: 'ok' };

  const state = parseTrainingState(stored);
  if (state) return { state, status: 'ok' };

  // Keep what could not be read rather than overwriting it on the next save.
  try {
    localStorage.setItem(RECOVERY_KEY, stored);
  } catch {
    return { state: initialState, status: 'unavailable' };
  }
  return { state: initialState, status: 'recovered' };
}

export function save(state: TrainingState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function onExternalChange(listener: (state: TrainingState) => void): () => void {
  const handle = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    const state = event.newValue === null ? initialState : parseTrainingState(event.newValue);
    if (state) listener(state);
  };
  window.addEventListener('storage', handle);
  return () => window.removeEventListener('storage', handle);
}

/** Sample data is kept for the browser tab only, well away from the learner's own record. */
export function loadDemo(): TrainingState | undefined {
  try {
    const stored = sessionStorage.getItem(DEMO_KEY);
    return stored === null ? undefined : parseTrainingState(stored);
  } catch {
    return undefined;
  }
}

export function saveDemo(state: TrainingState): void {
  try {
    sessionStorage.setItem(DEMO_KEY, JSON.stringify(state));
  } catch {
    // The demo still works without storage, but will not survive a refresh.
  }
}

export function clearDemo(): void {
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    // Nothing was stored, so there is nothing to clear.
  }
}
