import type { Dispatch, ReactNode } from 'react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { exercises } from '../content/exercises';
import { gradeAll } from '../engine/insights';
import { buildDemoState } from './demo';
import type { Action } from './reducer';
import { reducer } from './reducer';
import type { TrainingState } from './schema';
import { clearDemo, load, loadDemo, onExternalChange, save, saveDemo } from './storage';
import { TrainingContext } from './training';

export function TrainingProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(load);
  const [own, dispatchOwn] = useReducer(reducer, loaded.state);
  const [storageStatus, setStorageStatus] = useState(loaded.status);
  // The sample record is a separate state, so nothing done to it can reach the learner's own.
  const [sample, setSample] = useState(loadDemo);
  const demo = sample !== undefined;
  const state = sample ?? own;

  const fromAnotherTab = useRef<TrainingState>(undefined);
  useEffect(
    () =>
      onExternalChange((changed) => {
        fromAnotherTab.current = changed;
        dispatchOwn({ type: 'replace', state: changed });
      }),
    [],
  );
  useEffect(() => {
    // Saving what another tab has just saved could overwrite something newer.
    if (own === fromAnotherTab.current) return;
    // Whether a save worked can only be known once it has been tried.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!save(own)) setStorageStatus('unavailable');
  }, [own]);

  useEffect(() => {
    if (sample) saveDemo(sample);
  }, [sample]);

  const { theme, textSize } = state.preferences;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.text = textSize;

    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      root.dataset.theme = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme;
    };
    apply();
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [theme, textSize]);

  const dispatch = useMemo<Dispatch<Action>>(
    () =>
      demo ? (action) => setSample((current) => current && reducer(current, action)) : dispatchOwn,
    [demo],
  );

  const startDemo = useCallback(
    () => setSample({ ...buildDemoState(new Date()), preferences: own.preferences }),
    [own.preferences],
  );

  const endDemo = useCallback(() => {
    clearDemo();
    setSample(undefined);
  }, []);

  const training = useMemo(
    () => ({
      state,
      dispatch,
      graded: gradeAll(exercises, state.attempts),
      demo,
      startDemo,
      endDemo,
      storageStatus,
    }),
    [state, dispatch, demo, startDemo, endDemo, storageStatus],
  );

  return <TrainingContext value={training}>{children}</TrainingContext>;
}
