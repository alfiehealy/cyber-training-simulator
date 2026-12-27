import { useState } from 'react';
import { Link } from 'react-router';
import { Button, ButtonLink } from '../components/Button';
import { formatRelativeDay, plural } from '../components/format';
import { Meter } from '../components/Meter';
import { Preview } from '../components/Preview';
import { QualityLabel } from '../components/QualityLabel';
import { StatusLabel, StatusMark, statusNames } from '../components/StatusMark';
import { usePageTitle } from '../components/usePageTitle';
import { cues } from '../content/cues';
import { exercises } from '../content/exercises';
import { topicIds, topics } from '../content/topics';
import type { Exercise } from '../content/types';
import type { GradedAttempt, Insights } from '../engine/insights';
import { latestByExercise, share, summarise } from '../engine/insights';
import { recommend } from '../engine/recommend';
import type { ExerciseStatus } from '../engine/status';
import { statusOf } from '../engine/status';
import { useTraining } from '../state/training';
import styles from './HomePage.module.css';

function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

function describeProgress(done: number, due: number): string {
  if (done === 0) {
    return 'Each exercise puts you in an ordinary working situation and takes about four minutes.';
  }
  const finished =
    done === exercises.length
      ? `You have completed all ${exercises.length} exercises`
      : `You have completed ${done} of ${exercises.length} exercises`;
  return due === 0 ? `${finished}.` : `${finished}, with ${due} worth repeating now.`;
}

export function HomePage() {
  const { state, graded, demo, startDemo } = useTraining();
  const [now] = useState(() => new Date());
  usePageTitle('Home');

  const latest = latestByExercise(graded);
  const insights = summarise(exercises, graded);
  const statuses = new Map(
    exercises.map((exercise) => [exercise.id, statusOf(exercise, state.sessions, latest, now)]),
  );
  const due = [...latest.keys()].filter((id) => statuses.get(id) === 'due').length;
  const firstName = state.profile.name.split(' ')[0];

  const started = exercises.find((exercise) => statuses.get(exercise.id) === 'started');
  const [recommended] = recommend(exercises, graded, state.profile.focus, now);
  const next = started
    ? { exercise: started, reason: 'You left this part way through. Your decisions are saved.' }
    : recommended;

  return (
    <>
      <h1>
        {greeting(now)}
        {firstName && `, ${firstName}`}
      </h1>
      <p className={styles.lede}>{describeProgress(latest.size, due)}</p>

      {next ? (
        <UpNext exercise={next.exercise} reason={next.reason} started={started !== undefined} />
      ) : (
        <p className={styles.lede}>
          You are up to date. Exercises come back here when it is time to refresh them, and you can
          repeat any of them from the <Link to="/exercises">full list</Link>.
        </p>
      )}

      <div className={styles.columns}>
        <TopicTable insights={insights} statuses={statuses} />
        <div className={styles.side}>
          {graded.length > 0 ? (
            <>
              <Habit insights={insights} />
              <Recent graded={graded} now={now} />
            </>
          ) : (
            <section>
              <h2>Your results</h2>
              <div className={styles.empty}>
                <p>
                  Once you have finished an exercise, you will see which warning signs you tend to
                  notice, which you miss, and how well your confidence matches your decisions.
                </p>
                {!demo && (
                  <Button variant="quiet" onClick={startDemo}>
                    See an example with sample data
                  </Button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

interface UpNextProps {
  exercise: Exercise;
  reason: string;
  started: boolean;
}

function UpNext({ exercise, reason, started }: UpNextProps) {
  return (
    <section className={styles.next} aria-labelledby="up-next">
      <div className={styles.nextText}>
        <p className={styles.kicker}>{started ? 'Carry on with' : 'Up next'}</p>
        <h2 id="up-next">{exercise.title}</h2>
        <p className={styles.nextSummary}>{exercise.summary}</p>
        <p className={styles.reason}>{reason}</p>
        <div className={styles.nextAction}>
          <ButtonLink to={started ? `/exercises/${exercise.id}/play` : `/exercises/${exercise.id}`}>
            {started ? 'Carry on' : 'Open exercise'}
          </ButtonLink>
          <span>About {exercise.minutes} minutes</span>
        </div>
      </div>
      <Preview exercise={exercise} height="23rem" />
    </section>
  );
}

interface TopicTableProps {
  insights: Insights;
  statuses: Map<string, ExerciseStatus>;
}

function TopicTable({ insights, statuses }: TopicTableProps) {
  return (
    <section>
      <h2>Your topics</h2>
      <table className={styles.topics}>
        <thead>
          <tr>
            <th scope="col">Topic</th>
            <th scope="col">Exercises</th>
            <th scope="col">Sound decisions</th>
          </tr>
        </thead>
        <tbody>
          {topicIds.map((topic) => {
            const { completed, decisions } = insights.byTopic[topic];
            const inTopic = exercises.filter((exercise) => exercise.topic === topic);
            const count = (status: ExerciseStatus) =>
              inTopic.filter((exercise) => statuses.get(exercise.id) === status).length;
            return (
              <tr key={topic}>
                <th scope="row">
                  <Link to={`/exercises?topic=${topic}`}>{topics[topic].name}</Link>
                </th>
                <td>
                  <span className="visually-hidden">
                    {completed.hit} of {completed.of} completed
                    {count('due') > 0 && `, ${count('due')} due again`}
                    {count('started') > 0 && `, ${count('started')} in progress`}
                  </span>
                  <span className={styles.marks}>
                    {inTopic.map((exercise) => {
                      const status = statuses.get(exercise.id) ?? 'new';
                      return (
                        <span
                          key={exercise.id}
                          title={`${exercise.title}: ${statusNames[status].toLowerCase()}`}
                        >
                          <StatusMark status={status} />
                        </span>
                      );
                    })}
                  </span>
                </td>
                <td>
                  {decisions.of > 0 ? (
                    <span className={styles.measure}>
                      {decisions.hit} of {decisions.of}
                      <Meter tally={decisions} />
                    </span>
                  ) : (
                    <span className={styles.none}>No decisions yet</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className={styles.legend} aria-hidden="true">
        <StatusLabel status="done" />
        <StatusLabel status="due" />
        <StatusLabel status="started" />
        <StatusLabel status="new" />
      </div>
    </section>
  );
}

function Habit({ insights }: { insights: Insights }) {
  const weakest = insights.byCue.find(({ tally }) => tally.of > 1 && share(tally) < 1);
  if (!weakest) return null;
  const { name, advice } = cues[weakest.cue];
  return (
    <section>
      <h2>What you tend to miss</h2>
      <div className={styles.habit}>
        <strong>{name}</strong>
        <p>
          You noticed {weakest.tally.hit} of {weakest.tally.of} signs like this. {advice}
        </p>
      </div>
    </section>
  );
}

function Recent({ graded, now }: { graded: GradedAttempt[]; now: Date }) {
  return (
    <section>
      <div className={styles.sectionHead}>
        <h2>Recently completed</h2>
        <Link to="/progress">All {plural(graded.length, 'attempt')}</Link>
      </div>
      <ul className={styles.recent}>
        {graded.slice(0, 4).map(({ attempt, exercise, result }) => (
          <li key={attempt.id}>
            <Link to={`/results/${attempt.id}`}>{exercise.title}</Link>
            <QualityLabel quality={result.overall} scope="exercise" />
            <span>{formatRelativeDay(attempt.completedAt, now)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
