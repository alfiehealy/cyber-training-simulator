import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { exercises } from '../content/exercises';
import { gradeAll } from '../engine/insights';
import { buildDemoState } from './demo';
import { reducer } from './reducer';
import { clearDemo, load, loadDemo, onExternalChange, save, saveDemo } from './storage';
import { TrainingContext } from './training';

export function TrainingProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    const own = load();
    const demoState = loadDemo();
    return { state: demoState ?? own.state, status: own.status, demo: demoState !== undefined };
  });
  const [state, dispatch] = useReducer(reducer, initial.state);
  const [demo, setDemo] = useState(initial.demo);
  const [storageStatus, setStorageStatus] = useState(initial.status);

  useEffect(() => {
    if (demo) saveDemo(state);
    // Whether a save worked can only be known once it has been tried.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else if (!save(state)) setStorageStatus('unavailable');
  }, [state, demo]);

  useEffect(() => {
    if (demo) return;
    return onExternalChange((changed) => dispatch({ type: 'replace', state: changed }));
  }, [demo]);

  const { theme, textSize } = state.preferences;
  useEffect(() => {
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

  const startDemo = useCallback(() => {
    setDemo(true);
    dispatch({ type: 'replace', state: buildDemoState(new Date()) });
  }, []);

  const endDemo = useCallback(() => {
    clearDemo();
    setDemo(false);
    dispatch({ type: 'replace', state: load().state });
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
    [state, demo, startDemo, endDemo, storageStatus],
  );

  return <TrainingContext value={training}>{children}</TrainingContext>;
}
