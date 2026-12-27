import type { Attempt, Session } from '../engine/session';
import type { Preferences, Profile, TrainingState } from './schema';
import { initialState } from './schema';

export type Action =
  | { type: 'profile'; profile: Partial<Profile> }
  | { type: 'preferences'; preferences: Partial<Preferences> }
  | { type: 'session'; session: Session }
  | { type: 'discard'; exerciseId: string }
  | { type: 'complete'; attempt: Attempt }
  | { type: 'replace'; state: TrainingState }
  | { type: 'reset-progress' };

function without(sessions: TrainingState['sessions'], exerciseId: string) {
  return Object.fromEntries(Object.entries(sessions).filter(([id]) => id !== exerciseId));
}

export function reducer(state: TrainingState, action: Action): TrainingState {
  switch (action.type) {
    case 'profile':
      return { ...state, profile: { ...state.profile, ...action.profile } };
    case 'preferences':
      return { ...state, preferences: { ...state.preferences, ...action.preferences } };
    case 'session':
      return {
        ...state,
        sessions: { ...state.sessions, [action.session.exerciseId]: action.session },
      };
    case 'discard':
      return { ...state, sessions: without(state.sessions, action.exerciseId) };
    case 'complete':
      if (state.attempts.some((attempt) => attempt.id === action.attempt.id)) return state;
      return {
        ...state,
        sessions: without(state.sessions, action.attempt.exerciseId),
        attempts: [...state.attempts, action.attempt],
      };
    case 'replace':
      return action.state;
    case 'reset-progress':
      return { ...initialState, profile: state.profile, preferences: state.preferences };
  }
}
