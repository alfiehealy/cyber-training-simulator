import { ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import type { SubmitEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { Finding } from '../../components/Finding';
import type { Check, Decision, Scenario, Step } from '../../content/types';
import { confidenceNames } from '../../engine/grading';
import type { Confidence } from '../../engine/session';
import {
  advance,
  chosenDecision,
  currentStep,
  decide,
  orderedDecisions,
  runCheck,
  toggleMark,
} from '../../engine/session';
import { ExamineSurface } from '../../surfaces/SurfaceView';
import { MarkTally } from './MarkTally';
import styles from './Play.module.css';
import type { PlayProps } from './PlayHeader';
import { PlayHeader } from './PlayHeader';

const sureness = (['unsure', 'fairly', 'certain'] as const).map((value) => ({
  value,
  label: confidenceNames[value],
}));

export function ScenarioPlay({ exercise, session, onChange, onFinish }: PlayProps<Scenario>) {
  const step = currentStep(exercise, session);
  const marks = session.marks[session.current] ?? [];
  const decision = chosenDecision(step, session.answers[session.current]);
  const situation = useRef<HTMLDivElement>(null);
  const { current } = session;
  const shown = useRef(current);

  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    window.scrollTo(0, 0);
    situation.current?.focus({ preventScroll: true });
  }, [current]);

  const toggle = useCallback(
    (segment: string) => onChange(toggleMark(session, segment)),
    [onChange, session],
  );

  const moveOn = () => {
    const next = advance(exercise, session);
    if (next) onChange(next);
    else onFinish();
  };

  return (
    <div className={styles.shell}>
      <PlayHeader title={exercise.title}>
        <ol className={styles.times} aria-label="Moments so far">
          {session.route.map((id) => (
            <li key={id} aria-current={id === session.current ? 'step' : undefined}>
              {exercise.steps[id]?.at}
            </li>
          ))}
        </ol>
      </PlayHeader>
      <div className={`${styles.workspace} ${styles.scenarioWorkspace}`}>
        <div ref={situation} tabIndex={-1} className={styles.story}>
          <h2 className={styles.when}>{step.at}</h2>
          <p>{step.situation}</p>
        </div>
        <div className={styles.stage}>
          <div key={session.current} className={`${styles.stageInner} ${styles.arriving}`}>
            <ExamineSurface
              surface={step.surface}
              label="Simulated screen"
              marks={marks}
              locked={decision !== undefined}
              onToggle={toggle}
            />
          </div>
        </div>
        <section className={styles.panel} aria-label="Your decision">
          {decision ? (
            <Consequence decision={decision} onContinue={moveOn} />
          ) : (
            <>
              <MarkTally count={marks.length} />
              {step.checks && (
                <Checks
                  checks={step.checks}
                  made={session.checks[session.current] ?? []}
                  onCheck={(check) => onChange(runCheck(session, check))}
                />
              )}
              <DecisionForm
                key={session.current}
                step={step}
                decisions={orderedDecisions(step, session)}
                onDecide={(id, confidence) =>
                  onChange(decide(session, { decision: id, confidence }))
                }
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

interface ChecksProps {
  checks: Check[];
  made: string[];
  onCheck: (check: string) => void;
}

const takeFocus = (node: HTMLElement | null) => node?.focus();

function Checks({ checks, made, onCheck }: ChecksProps) {
  const [latest, setLatest] = useState<string>();
  return (
    <div>
      <h3>Before you decide, you could</h3>
      <ul className={styles.checks}>
        {checks.map((check) => (
          <li key={check.id}>
            {made.includes(check.id) ? (
              <div
                ref={check.id === latest ? takeFocus : undefined}
                tabIndex={-1}
                className={styles.finding}
              >
                <p>{check.label}</p>
                <p>
                  <Finding>{check.finding}</Finding>
                </p>
              </div>
            ) : (
              <button
                type="button"
                className={styles.check}
                onClick={() => {
                  setLatest(check.id);
                  onCheck(check.id);
                }}
              >
                <MagnifyingGlassIcon size={18} aria-hidden="true" />
                {check.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface DecisionFormProps {
  step: Step;
  decisions: Decision[];
  onDecide: (decision: string, confidence: Confidence) => void;
}

function DecisionForm({ step, decisions, onDecide }: DecisionFormProps) {
  const [selected, setSelected] = useState<string>();
  const [confidence, setConfidence] = useState<Confidence>();
  const [incomplete, setIncomplete] = useState(false);
  const ready = selected !== undefined && confidence !== undefined;

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (ready) onDecide(selected, confidence);
    else setIncomplete(true);
  };

  return (
    <form className={styles.decision} onSubmit={submit}>
      <fieldset className={styles.options}>
        <legend>{step.question}</legend>
        {decisions.map((decision) => (
          <label key={decision.id} className={styles.option}>
            <input
              type="radio"
              name="decision"
              checked={selected === decision.id}
              onChange={() => setSelected(decision.id)}
            />
            <span>{decision.label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.commit}>
        <Choice
          legend="How sure are you?"
          options={sureness}
          value={confidence}
          onChange={setConfidence}
        />
        {incomplete && !ready && (
          <p role="alert" className={styles.problem}>
            {selected ? 'Say how sure you are first.' : 'Choose what you would do first.'}
          </p>
        )}
        <Button type="submit">Confirm decision</Button>
      </div>
    </form>
  );
}

function Consequence({ decision, onContinue }: { decision: Decision; onContinue: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView?.({ block: 'nearest' });
  }, []);

  const last = 'ending' in decision.next;
  return (
    <div className={styles.consequence}>
      <p className={styles.chosen}>
        <span>You decided to</span>
        {decision.label}
      </p>
      <h2 ref={heading} tabIndex={-1}>
        What happened
      </h2>
      <p className={styles.outcome}>{decision.outcome}</p>
      <Button onClick={onContinue}>
        {last ? 'Look back at your decisions' : 'Continue'}
        <ArrowRightIcon size={18} aria-hidden="true" />
      </Button>
    </div>
  );
}
