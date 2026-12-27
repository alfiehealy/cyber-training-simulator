import { useEffect, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { usePageTitle } from '../../components/usePageTitle';
import { findExercise } from '../../content/exercises';
import type { Exercise } from '../../content/types';
import type { Session } from '../../engine/session';
import { startSession, unfinishedSession } from '../../engine/session';
import { useTraining } from '../../state/training';
import { InboxPlay } from './InboxPlay';
import { ScenarioPlay } from './ScenarioPlay';

export function PlayPage() {
  const { exerciseId } = useParams();
  const exercise = findExercise(exerciseId);
  if (!exercise) return <Navigate to={`/exercises/${exerciseId}`} replace />;
  return <Play key={exercise.id} exercise={exercise} />;
}

function Play({ exercise }: { exercise: Exercise }) {
  const { state, dispatch } = useTraining();
  const navigate = useNavigate();
  const session = unfinishedSession(exercise, state.sessions);
  const seen = useRef(false);
  const finished = useRef(false);
  usePageTitle(exercise.title);

  useEffect(() => {
    if (session) {
      seen.current = true;
    } else if (!seen.current) {
      dispatch({
        type: 'session',
        session: startSession(exercise, crypto.randomUUID(), new Date().toISOString()),
      });
    } else if (!finished.current) {
      // It was finished or reset in another tab, or belonged to a demonstration that has ended.
      void navigate('/', { replace: true });
    }
  }, [session, exercise, dispatch, navigate]);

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
