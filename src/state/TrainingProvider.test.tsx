import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TrainingState } from './schema';
import { initialState } from './schema';
import { load, save } from './storage';
import type { Training } from './training';
import { useTraining } from './training';
import { TrainingProvider } from './TrainingProvider';

const KEY = 'second-look:training';
let training: Training;

function Reader({ onRead }: { onRead: (training: Training) => void }) {
  const current = useTraining();
  useEffect(() => {
    onRead(current);
  });
  return <p>{current.state.profile.name}</p>;
}

const named = (name: string): TrainingState => ({
  ...initialState,
  profile: { ...initialState.profile, name },
});

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

const open = () =>
  render(
    <TrainingProvider>
      <Reader onRead={(current) => (training = current)} />
    </TrainingProvider>,
  );
const rename = (name: string) =>
  act(() => training.dispatch({ type: 'profile', profile: { name } }));

describe('the sample record', () => {
  it('cannot change the learner’s own, and keeps their display settings', () => {
    save({ ...named('Sam'), preferences: { theme: 'dark', textSize: 'large' } });
    open();
    act(() => training.startDemo());
    expect(training.state.preferences).toEqual({ theme: 'dark', textSize: 'large' });

    rename('Somebody else');
    act(() => training.dispatch({ type: 'reset-progress' }));
    expect(load().state.profile.name).toBe('Sam');

    act(() => training.endDemo());
    expect(screen.getByText('Sam')).toBeInTheDocument();
  });

  it('gives back progress that this browser was unable to store', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    open();
    expect(training.storageStatus).toBe('unavailable');
    rename('Sam');
    act(() => training.startDemo());
    act(() => training.endDemo());
    expect(screen.getByText('Sam')).toBeInTheDocument();
  });
});

it('follows a change made in another tab without saving it back', () => {
  open();
  const changed = named('From the other tab');
  const setItem = vi.spyOn(Storage.prototype, 'setItem');
  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', { key: KEY, newValue: JSON.stringify(changed) }),
    );
  });
  expect(screen.getByText('From the other tab')).toBeInTheDocument();
  expect(setItem).not.toHaveBeenCalled();

  rename('Changed here');
  expect(setItem).toHaveBeenCalledWith(KEY, expect.stringContaining('Changed here'));
});
