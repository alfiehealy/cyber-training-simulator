import { CaretRightIcon } from '@phosphor-icons/react';
import { useId, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ButtonLink } from '../components/Button';
import { Finding } from '../components/Finding';
import { formatDateTime, plural } from '../components/format';
import { QualityLabel } from '../components/QualityLabel';
import { usePageTitle } from '../components/usePageTitle';
import { config } from '../config';
import { exercises } from '../content/exercises';
import { segments } from '../content/segments';
import type { Check } from '../content/types';
import type { Moment } from '../engine/grading';
import { confidenceNames } from '../engine/grading';
import type { GradedAttempt } from '../engine/insights';
import { recommend } from '../engine/recommend';
import { useTraining } from '../state/training';
import type { Annotation, Marking } from '../surfaces/marking';
import { annotationNames } from '../surfaces/marking';
import markStyles from '../surfaces/Markable.module.css';
import { ReviewSurface } from '../surfaces/SurfaceView';
import styles from './DebriefPage.module.css';
import { NotFoundPage } from './ErrorPage';

export function DebriefPage() {
  const { attemptId } = useParams();
  const { graded } = useTraining();
  const entry = graded.find(({ attempt }) => attempt.id === attemptId);
  return entry ? <Debrief entry={entry} /> : <NotFoundPage />;
}

function Debrief({ entry }: { entry: GradedAttempt }) {
  const { attempt, exercise, result } = entry;
  const { graded, state } = useTraining();
  const [now] = useState(() => new Date());
  usePageTitle(`Looking back: ${exercise.title}`);

  const next = recommend(exercises, graded, state.profile.focus, now).find(
    (candidate) => candidate.exercise.id !== exercise.id,
  );
  const inbox = exercise.kind === 'inbox';

  return (
    <article>
      <header className={`${styles.header} ${styles[result.ending.tone]}`}>
        <div>
          <p className={styles.crumb}>
            <Link to={`/exercises/${exercise.id}`}>{exercise.title}</Link>, completed{' '}
            {formatDateTime(attempt.completedAt)}
          </p>
          <h1>{result.ending.title}</h1>
          <p className={styles.summary}>{result.ending.summary}</p>
        </div>
        <dl className={styles.figures}>
          <div>
            <dt>Sound decisions</dt>
            <dd>
              {result.sound} of {result.moments.length}
            </dd>
          </div>
          <div>
            <dt>Warning signs noticed</dt>
            <dd>
              {result.noticed} of {result.warnings}
            </dd>
          </div>
        </dl>
      </header>

      <p className={styles.key}>
        <span>
          <span className={markStyles.noticed}>Highlighted</span> a warning sign you marked
        </span>
        <span>
          <span className={markStyles.missed}>Underlined</span> a warning sign you missed
        </span>
        <span>
          <span className={markStyles.reassurance}>Shaded</span> a sign that it was genuine
        </span>
        {result.moments.some((moment) => moment.otherMarks.length > 0) && (
          <span>
            <span className={markStyles.markedOther}>Pale</span> something else you marked
          </span>
        )}
      </p>

      {result.moments.map((moment) =>
        inbox ? (
          <MessageReview key={moment.id} moment={moment} />
        ) : (
          <section key={moment.id} className={styles.moment}>
            <div className={styles.momentHead}>
              <h2>{exercise.steps[moment.id]?.at}</h2>
              <QualityLabel quality={moment.quality} />
            </div>
            <MomentReview moment={moment} name={`The screen at ${exercise.steps[moment.id]?.at}`} />
          </section>
        ),
      )}

      <div className={styles.after}>
        <section>
          <h2>To take back to work</h2>
          <ul className={styles.takeaways}>
            {exercise.takeaways.map((takeaway) => (
              <li key={takeaway}>{takeaway}</li>
            ))}
          </ul>
          <p className={styles.report}>
            If something like this happens for real, contact {config.reportingContact}. You do not
            need to be certain first.
          </p>
        </section>
        <section className={styles.next}>
          {next && (
            <>
              <h2>Next: {next.exercise.title}</h2>
              <p>{next.exercise.summary}</p>
              <p className={styles.crumb}>{next.reason}</p>
            </>
          )}
          <div className={styles.actions}>
            {next && <ButtonLink to={`/exercises/${next.exercise.id}`}>Continue</ButtonLink>}
            <ButtonLink variant="secondary" to={`/exercises/${exercise.id}/play`}>
              Repeat this one
            </ButtonLink>
          </div>
        </section>
      </div>
    </article>
  );
}

function MessageReview({ moment }: { moment: Moment }) {
  const [initiallyOpen] = useState(moment.quality !== 'sound');
  if (moment.surface.type !== 'email') return null;
  return (
    <details className={styles.message} open={initiallyOpen}>
      <summary>
        <CaretRightIcon className={styles.caret} size={18} aria-hidden="true" />
        <h2 className={styles.subject}>
          {moment.surface.subject.text}
          <span>{moment.surface.from.text}</span>
        </h2>
        <span className={styles.truth}>{moment.genuine ? 'Genuine' : 'Suspicious'}</span>
        <QualityLabel quality={moment.quality} />
      </summary>
      <div className={styles.messageBody}>
        <MomentReview moment={moment} name={moment.surface.subject.text} />
      </div>
    </details>
  );
}

interface Note {
  segment: string;
  kind: Annotation['kind'];
  title: string;
  why: string;
  /** The address or number that was there to be looked at. */
  reveals?: string;
}

/** Numbered in the order the learner would come across them on the screen. */
function notesFor(moment: Moment): Note[] {
  const onScreen = segments(moment.surface);
  const position = (note: Note) => onScreen.findIndex(({ id }) => id === note.segment);
  const { noticed, missed, reassurances, otherMarks } = moment;
  const marked = new Set(otherMarks.map(({ segment }) => segment));
  const notes: Note[] = [
    ...missed.map((signal) => ({ ...signal, kind: 'missed' as const })),
    ...noticed.map((signal) => ({ ...signal, kind: 'noticed' as const })),
    ...reassurances
      .filter((signal) => !marked.has(signal.segment))
      .map((signal) => ({ ...signal, kind: 'reassurance' as const })),
    ...otherMarks.flatMap(({ signal }) => (signal ? [{ ...signal, kind: 'marked' as const }] : [])),
  ];
  return notes
    .map((note) => ({ ...note, reveals: onScreen[position(note)]?.reveals }))
    .sort((a, b) => position(a) - position(b));
}

function CheckNotes({ title, checks }: { title: string; checks: Check[] }) {
  if (checks.length === 0) return null;
  return (
    <section className={styles.checked}>
      <h3>{title}</h3>
      <dl>
        {checks.map((check) => (
          <div key={check.id}>
            <dt>{check.label}</dt>
            <dd>
              <Finding>{check.finding}</Finding>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function MomentReview({ moment, name }: { moment: Moment; name: string }) {
  const prefix = useId();
  const [active, setActive] = useState<string>();
  const notes = useMemo(() => notesFor(moment), [moment]);
  const ordinary = useMemo(
    () => moment.otherMarks.flatMap(({ segment, signal }) => (signal ? [] : [segment])),
    [moment],
  );

  const marking = useMemo<Marking>(
    () => ({
      mode: 'review',
      active,
      onActivate: setActive,
      annotations: new Map<string, Annotation>([
        ...ordinary.map((segment) => [segment, { kind: 'marked' }] as const),
        ...notes.map(
          ({ segment, kind }, index) =>
            [segment, { kind, note: { number: index + 1, id: `${prefix}-${segment}` } }] as const,
        ),
      ]),
    }),
    [notes, ordinary, active, prefix],
  );

  return (
    <div className={styles.columns}>
      <div className={styles.surface}>
        <ReviewSurface surface={moment.surface} label={`${name}, with notes`} marking={marking} />
      </div>
      <div>
        <div className={styles.verdict}>
          <p className={styles.chose}>
            <span>
              Your decision
              {moment.confidence &&
                `. You were ${confidenceNames[moment.confidence].toLowerCase()}.`}
            </span>
            {moment.chosen}
          </p>
          <p>{moment.feedback}</p>
          {moment.better && (
            <p className={styles.better}>
              <span>A sounder choice</span>
              {moment.better}
            </p>
          )}
        </div>
        {notes.length > 0 && (
          <section className={styles.notes}>
            <h3>{moment.genuine ? 'What was on the screen' : 'What was there to notice'}</h3>
            <ol>
              {notes.map(({ segment, kind, title, why, reveals }, index) => (
                <li
                  key={segment}
                  id={`${prefix}-${segment}`}
                  tabIndex={-1}
                  className={`${styles.note} ${active === segment ? styles.noteActive : ''}`}
                  onPointerEnter={() => setActive(segment)}
                  onPointerLeave={() => setActive(undefined)}
                  onFocus={() => setActive(segment)}
                  onBlur={() => setActive(undefined)}
                >
                  <span className={styles.number} aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h4>
                      {title}
                      <span
                        className={`${styles.state} ${kind === 'missed' ? styles.stateMissed : ''} ${kind === 'noticed' ? styles.stateNoticed : ''}`}
                      >
                        {annotationNames[kind]}
                      </span>
                    </h4>
                    {reveals && <p className={styles.revealed}>{reveals}</p>}
                    <p>{why}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        {ordinary.length > 0 && (
          <p className={styles.ordinary}>
            You also marked {plural(ordinary.length, 'other part')} of the screen. There was nothing
            wrong there, and it did not count against you.
          </p>
        )}
        <CheckNotes title="What you checked first" checks={moment.checksMade} />
        <CheckNotes
          title="A check that would have settled it"
          checks={moment.decisiveCheckMissed ? [moment.decisiveCheckMissed] : []}
        />
      </div>
    </div>
  );
}
