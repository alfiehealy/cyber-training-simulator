import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, ButtonLink } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDate, plural } from '../components/format';
import { levelNames } from '../content/labels';
import { Preview } from '../components/Preview';
import { QualityLabel } from '../components/QualityLabel';
import { usePageTitle } from '../components/usePageTitle';
import { findExercise } from '../content/exercises';
import { organisation } from '../content/organisation';
import { topics } from '../content/topics';
import type { Exercise } from '../content/types';
import { unfinishedSession } from '../engine/session';
import { useTraining } from '../state/training';
import { NotFoundPage } from './ErrorPage';
import styles from './ExercisePage.module.css';

export function ExercisePage() {
  const { exerciseId } = useParams();
  const exercise = findExercise(exerciseId);
  return exercise ? <Briefing exercise={exercise} /> : <NotFoundPage />;
}

function Briefing({ exercise }: { exercise: Exercise }) {
  const { state, graded, dispatch } = useTraining();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  usePageTitle(exercise.title);

  const session = unfinishedSession(exercise, state.sessions);
  const outdated = !session && exercise.id in state.sessions;
  const previous = graded.filter((entry) => entry.exercise.id === exercise.id);
  const { learner, name, description } = organisation;
  const play = `/exercises/${exercise.id}/play`;

  return (
    <div className={styles.layout}>
      <div>
        <p className={styles.topic}>{topics[exercise.topic].name}</p>
        <h1>{exercise.title}</h1>
        <div className={styles.briefing}>
          <p>
            You are {learner.name}, {learner.role} at {name}, {description}.
          </p>
          <p>{exercise.briefing}</p>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Takes about</dt>
            <dd>{exercise.minutes} minutes</dd>
          </div>
          <div>
            <dt>Level</dt>
            <dd>{levelNames[exercise.level]}</dd>
          </div>
          <div>
            <dt>You will handle</dt>
            <dd>
              {exercise.kind === 'inbox'
                ? plural(exercise.draw.genuine + exercise.draw.suspicious, 'message')
                : 'A situation that changes with your decisions'}
            </dd>
          </div>
        </dl>
        <div className={styles.actions}>
          <ButtonLink to={play}>
            {session ? 'Pick up where you left off' : previous.length > 0 ? 'Start again' : 'Start'}
          </ButtonLink>
          {session && (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Start from the beginning
            </Button>
          )}
        </div>
        {outdated && (
          <p className={styles.note}>
            This exercise has been revised since you began it, so it starts from the beginning.
          </p>
        )}
        <p className={styles.note}>
          The company, its people and every address are fictional. All web addresses here end in
          .example, so that ending is never a clue.
        </p>
        {previous.length > 0 && (
          <section className={styles.previous}>
            <h2>Your earlier attempts</h2>
            <ul>
              {previous.map(({ attempt, result }) => (
                <li key={attempt.id}>
                  <Link to={`/results/${attempt.id}`}>{formatDate(attempt.completedAt)}</Link>
                  <QualityLabel quality={result.overall} scope="exercise" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <Preview exercise={exercise} height="36rem" />
      {confirming && (
        <ConfirmDialog
          title="Start from the beginning?"
          confirmLabel="Discard and start again"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            dispatch({ type: 'discard', exerciseId: exercise.id });
            void navigate(play);
          }}
        >
          <p>The decisions you have made so far in this attempt will be discarded.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
