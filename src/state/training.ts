import type { Dispatch } from 'react';
import { createContext, useContext } from 'react';
import type { GradedAttempt } from '../engine/insights';
import type { Action } from './reducer';
import type { TrainingState } from './schema';
import type { StorageStatus } from './storage';

export interface Training {
  state: TrainingState;
  dispatch: Dispatch<Action>;
  /** Completed attempts joined to the current content, newest first. */
  graded: GradedAttempt[];
  demo: boolean;
  startDemo: () => void;
  endDemo: () => void;
  storageStatus: StorageStatus;
}

export const TrainingContext = createContext<Training | undefined>(undefined);

export function useTraining(): Training {
  const training = useContext(TrainingContext);
  if (!training) throw new Error('useTraining needs a TrainingProvider above it');
  return training;
}
