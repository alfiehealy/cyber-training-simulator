import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '../components/Button';
import { plural } from '../components/format';
import { levelNames } from '../content/labels';
import { StatusLabel, statusNames } from '../components/StatusMark';
import { usePageTitle } from '../components/usePageTitle';
import { exercises } from '../content/exercises';
import { topicIds, topics } from '../content/topics';
import { latestByExercise } from '../engine/insights';
import { statusOf } from '../engine/status';
import { useTraining } from '../state/training';
import styles from './LibraryPage.module.css';

const filters = [
  {
    key: 'topic',
    label: 'Topic',
    all: 'All topics',
    options: Object.entries(topics).map(([value, { name }]) => [value, name] as const),
  },
  { key: 'level', label: 'Level', all: 'All levels', options: Object.entries(levelNames) },
  { key: 'status', label: 'Status', all: 'Any status', options: Object.entries(statusNames) },
];

export function LibraryPage() {
  const { state, graded } = useTraining();
  const [now] = useState(() => new Date());
  const [params, setParams] = useSearchParams();
  usePageTitle('Exercises');

  const latest = latestByExercise(graded);
  const listed = exercises
    .map((exercise) => ({ exercise, status: statusOf(exercise, state.sessions, latest, now) }))
    .filter(({ exercise, status }) =>
      Object.entries({ topic: exercise.topic, level: exercise.level, status }).every(
        ([key, value]) => !params.get(key) || params.get(key) === value,
      ),
    );

  const setFilter = (key: string, value: string) =>
    setParams(
      (current) => {
        if (value) current.set(key, value);
        else current.delete(key);
        return current;
      },
      { replace: true },
    );

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Exercises</h1>
          <p className={styles.lede}>
            Some of these situations are exactly what they seem. Others are not. The titles will not
            tell you which.
          </p>
        </div>
        <div className={styles.filters}>
          {filters.map(({ key, label, all, options }) => (
            <label key={key}>
              {label}
              <select
                value={params.get(key) ?? ''}
                onChange={(event) => setFilter(key, event.target.value)}
              >
                <option value="">{all}</option>
                {options.map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>
      <p className="visually-hidden" role="status">
        {plural(listed.length, 'exercise')} shown
      </p>

      {topicIds.map((topic) => {
        const rows = listed.filter(({ exercise }) => exercise.topic === topic);
        if (rows.length === 0) return null;
        return (
          <section key={topic} className={styles.topic}>
            <div>
              <h2>{topics[topic].name}</h2>
              <p>{topics[topic].blurb}</p>
            </div>
            <ul>
              {rows.map(({ exercise, status }) => (
                <li key={exercise.id} className={styles.row}>
                  <div>
                    <Link to={`/exercises/${exercise.id}`}>{exercise.title}</Link>
                    <p>{exercise.summary}</p>
                  </div>
                  <span className={styles.meta}>{levelNames[exercise.level]}</span>
                  <span className={styles.meta}>{exercise.minutes} min</span>
                  <StatusLabel status={status} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {listed.length === 0 && (
        <div className={styles.empty}>
          <h2>No exercises match those filters</h2>
          <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
            Show all exercises
          </Button>
        </div>
      )}
    </>
  );
}
