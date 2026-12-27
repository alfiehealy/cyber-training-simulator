import { DownloadSimpleIcon, PrinterIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { Button, ButtonLink } from '../components/Button';
import { datedFilename, download } from '../components/download';
import { formatDate, formatPercent, plural } from '../components/format';
import { Meter } from '../components/Meter';
import { QualityLabel } from '../components/QualityLabel';
import { usePageTitle } from '../components/usePageTitle';
import { cues } from '../content/cues';
import { exercises } from '../content/exercises';
import { confidenceNames } from '../engine/grading';
import type { GradedAttempt, Insights, Tally } from '../engine/insights';
import { share, summarise } from '../engine/insights';
import { trainingRecordCsv } from '../engine/report';
import type { Confidence } from '../engine/session';
import { useTraining } from '../state/training';
import styles from './ProgressPage.module.css';

export function ProgressPage() {
  const { state, graded, demo, startDemo } = useTraining();
  usePageTitle('Progress');

  if (graded.length === 0) {
    return (
      <>
        <h1>Progress</h1>
        <div className={styles.empty}>
          <h2>Nothing to show yet</h2>
          <p>
            Finish an exercise and this page will show which warning signs you notice, how your
            confidence compares with your decisions, and a record that you can download.
          </p>
          <ButtonLink to="/exercises">Choose an exercise</ButtonLink>
          {!demo && (
            <Button variant="quiet" onClick={startDemo}>
              See an example with sample data
            </Button>
          )}
        </div>
      </>
    );
  }

  const insights = summarise(exercises, graded);
  const { name } = state.profile;
  const outdated = state.attempts.length - graded.length;

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>{name ? `Training record for ${name}` : 'Your training record'}</h1>
          <p className={styles.lede}>
            {plural(graded.length, 'completed attempt')}, from{' '}
            {formatDate(graded.at(-1)!.attempt.completedAt)} to{' '}
            {formatDate(graded[0]!.attempt.completedAt)}
            {outdated > 0 &&
              `. ${plural(outdated, 'older attempt')} cannot be shown, because the exercise has changed`}
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => window.print()}>
            <PrinterIcon size={18} aria-hidden="true" />
            Print
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              download(
                datedFilename(demo ? 'sample-training-record' : 'training-record', 'csv'),
                'text/csv',
                trainingRecordCsv(name, graded),
              )
            }
          >
            <DownloadSimpleIcon size={18} aria-hidden="true" />
            Download CSV
          </Button>
        </div>
      </div>

      <dl className={styles.figures}>
        <Figure label="Decisions that were sound" tally={insights.decisions} noun="decisions" />
        <Figure label="Warning signs noticed" tally={insights.warnings} noun="signs" />
        <Figure
          label="Genuine situations handled well"
          tally={insights.genuine}
          noun="situations with nothing wrong"
        />
      </dl>

      <div className={styles.columns}>
        <CueSection insights={insights} />
        <ConfidenceSection insights={insights} />
      </div>
      <History graded={graded} />
    </>
  );
}

function Figure({ label, tally, noun }: { label: string; tally: Tally; noun: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className={styles.value}>{tally.of === 0 ? 'None yet' : formatPercent(tally)}</dd>
      <dd className={styles.detail}>
        {tally.hit} of {tally.of} {noun}
      </dd>
    </div>
  );
}

function CueSection({ insights }: { insights: Insights }) {
  const weakest = insights.byCue[0];
  return (
    <section>
      <h2>What you notice</h2>
      <p className={styles.intro}>
        Warning signs you marked before deciding, grouped by the kind of evidence. The ones you miss
        most are at the top.
      </p>
      <table className={styles.bars}>
        <thead className="visually-hidden">
          <tr>
            <th scope="col">Kind of evidence</th>
            <th scope="col">Share noticed</th>
            <th scope="col">Noticed</th>
          </tr>
        </thead>
        <tbody>
          {insights.byCue.map(({ cue, tally }) => (
            <tr key={cue}>
              <th scope="row">{cues[cue].name}</th>
              <td>
                <Meter tally={tally} />
              </td>
              <td>
                {tally.hit} of {tally.of}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {weakest && share(weakest.tally) < 1 && (
        <p className={styles.advice}>
          <strong>{cues[weakest.cue].name}:</strong> {cues[weakest.cue].advice}
        </p>
      )}
    </section>
  );
}

function describeConfidence({ certain }: Insights['byConfidence']): string {
  if (certain.of === 0) {
    return 'You have not been certain about a decision yet. That is fine, as doubt is what makes people check.';
  }
  const wrong = certain.of - certain.hit;
  if (wrong === 0) {
    return 'Every time you were certain, your decision was sound. Your confidence is a good guide.';
  }
  return `You were certain ${plural(certain.of, 'time')}, and ${wrong === 1 ? 'one of those decisions was' : `${wrong} of those decisions were`} not sound. Those are the ones to look back at, because nothing would have prompted you to check.`;
}

function ConfidenceSection({ insights }: { insights: Insights }) {
  return (
    <section>
      <h2>How sure you were, and how often you were right</h2>
      <p className={styles.intro}>{describeConfidence(insights.byConfidence)}</p>
      <table className={styles.bars}>
        <thead className="visually-hidden">
          <tr>
            <th scope="col">Confidence</th>
            <th scope="col">Share that were sound</th>
            <th scope="col">Sound decisions</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(confidenceNames) as Confidence[]).map((confidence) => {
            const tally = insights.byConfidence[confidence];
            return (
              <tr key={confidence}>
                <th scope="row">{confidenceNames[confidence]}</th>
                <td>
                  <Meter tally={tally} />
                </td>
                <td>{tally.of === 0 ? 'None' : `${tally.hit} of ${tally.of}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function History({ graded }: { graded: GradedAttempt[] }) {
  return (
    <section className={styles.history}>
      <h2 id="history">Every attempt</h2>
      {/* Focusable so that keyboard users can scroll it sideways on a narrow screen. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className={styles.scroll} role="group" aria-labelledby="history" tabIndex={0}>
        <table className={styles.historyTable}>
          <thead>
            <tr>
              <th scope="col">Exercise</th>
              <th scope="col">Completed</th>
              <th scope="col">Result</th>
              <th scope="col">Sound decisions</th>
              <th scope="col">Signs noticed</th>
            </tr>
          </thead>
          <tbody>
            {graded.map(({ attempt, exercise, result }) => (
              <tr key={attempt.id}>
                <th scope="row">
                  <Link to={`/results/${attempt.id}`}>{exercise.title}</Link>
                </th>
                <td>{formatDate(attempt.completedAt)}</td>
                <td>
                  <QualityLabel quality={result.overall} scope="exercise" />
                </td>
                <td data-label="sound">
                  {result.sound} of {result.moments.length}
                </td>
                <td data-label="signs">
                  {result.noticed} of {result.warnings}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
