import { SignOutIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { Logo } from '../../components/Logo';
import { usePageTitle } from '../../components/usePageTitle';
import { config } from '../../config';
import { findExercise } from '../../content/exercises';
import type { Exercise } from '../../content/types';
import type { Session } from '../../engine/session';
import { canResume, startSession } from '../../engine/session';
import { useTraining } from '../../state/training';
import { InboxPlay } from './InboxPlay';
import styles from './Play.module.css';
import { ScenarioPlay } from './ScenarioPlay';

export interface PlayProps<T extends Exercise> {
  exercise: T;
  session: Session;
  onChange: (session: Session) => void;
  onFinish: () => void;
}

export function PlayPage() {
  const { exerciseId } = useParams();
  const exercise = findExercise(exerciseId);
  if (!exercise) return <Navigate to="/exercises" replace />;
  return <Play key={exercise.id} exercise={exercise} />;
}

function Play({ exercise }: { exercise: Exercise }) {
  const { state, dispatch } = useTraining();
  const navigate = useNavigate();
  const saved = state.sessions[exercise.id];
  const session = saved && canResume(exercise, saved) ? saved : undefined;
  const finished = useRef(false);
  usePageTitle(exercise.title);

  useEffect(() => {
    // Finishing removes the session a moment before the results page replaces this one.
    if (session || finished.current) return;
    dispatch({
      type: 'session',
      session: startSession(exercise, crypto.randomUUID(), new Date().toISOString()),
    });
  }, [session, exercise, dispatch]);

  if (!session) return null;

  const onChange = (next: Session) => dispatch({ type: 'session', session: next });
  const onFinish = () => {
    finished.current = true;
    dispatch({
      type: 'complete',
      attempt: { ...session, completedAt: new Date().toISOString() },
    });
    void navigate(`/results/${session.id}`, { replace: true });
  };

  return exercise.kind === 'inbox' ? (
    <InboxPlay exercise={exercise} session={session} onChange={onChange} onFinish={onFinish} />
  ) : (
    <ScenarioPlay exercise={exercise} session={session} onChange={onChange} onFinish={onFinish} />
  );
}

export function PlayHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <Logo size={22} />
        <h1 className={styles.title}>
          <span className="visually-hidden">{config.productName}: </span>
          {title}
        </h1>
      </div>
      {children}
      <Link to="/" className={styles.leave} aria-label="Save and leave">
        <SignOutIcon size={18} aria-hidden="true" />
        <span className={styles.leaveText}>Save and leave</span>
      </Link>
    </header>
  );
}
