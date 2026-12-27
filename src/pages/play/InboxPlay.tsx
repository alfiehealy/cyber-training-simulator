import {
  ArrowRightIcon,
  CheckIcon,
  FlagIcon,
  MagnifyingGlassIcon,
  PhoneIcon,
} from '@phosphor-icons/react';
import { useCallback, useEffect, useRef } from 'react';
import { Button } from '../../components/Button';
import type { Inbox, Triage } from '../../content/types';
import { triageLabels } from '../../engine/grading';
import {
  decide,
  isAnswered,
  isTriage,
  nextUnanswered,
  openMessage,
  reopen,
  toggleMark,
} from '../../engine/session';
import { ExamineSurface } from '../../surfaces/SurfaceView';
import { MarkTally } from './MarkTally';
import styles from './Play.module.css';
import type { PlayProps } from './PlayHeader';
import { PlayHeader } from './PlayHeader';

const triage = [
  { value: 'act', icon: CheckIcon, detail: 'Read it, reply or do what it asks' },
  { value: 'verify', icon: PhoneIcon, detail: 'Use a number, app or site you already trust' },
  { value: 'report', icon: FlagIcon, detail: 'Send it to the service desk' },
] as const satisfies { value: Triage; icon: unknown; detail: string }[];

export function InboxPlay({ exercise, session, onChange, onFinish }: PlayProps<Inbox>) {
  const drawn = session.route.flatMap(
    (id) => exercise.messages.find((message) => message.id === id) ?? [],
  );
  const message = drawn.find((candidate) => candidate.id === session.current);
  const marks = session.marks[session.current] ?? [];
  const answer = session.answers[session.current];
  const handled = Object.keys(session.answers).length;
  const next = nextUnanswered(session);
  const stage = useRef<HTMLDivElement>(null);
  const listed = useRef<HTMLButtonElement>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const { current } = session;
  const decided = answer !== undefined;
  const shown = useRef({ current, decided });

  // The buttons that were just pressed are gone, so focus moves to whatever replaced them.
  useEffect(() => {
    const before = shown.current;
    shown.current = { current, decided };
    if (before.current !== current) {
      listed.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      window.scrollTo(0, 0);
      stage.current?.focus({ preventScroll: true });
    } else if (before.decided !== decided) {
      verdict.current?.focus();
    }
  }, [current, decided]);

  const toggle = useCallback(
    (segment: string) => onChange(toggleMark(session, segment)),
    [onChange, session],
  );

  if (!message) return null;

  return (
    <div className={styles.shell}>
      <PlayHeader title={exercise.title}>
        <p className={styles.times} role="status">
          {handled} of {drawn.length} messages dealt with
        </p>
      </PlayHeader>
      <div className={`${styles.workspace} ${styles.inboxWorkspace}`}>
        <nav className={styles.messages} aria-label="Messages">
          <h2 className={styles.messagesTitle}>Inbox</h2>
          <ol>
            {drawn.map(({ id, surface }) => {
              const decision = session.answers[id]?.decision;
              const label = decision && isTriage(decision) ? triageLabels[decision] : undefined;
              return (
                <li key={id}>
                  <button
                    ref={id === current ? listed : undefined}
                    type="button"
                    className={`${styles.messageButton} ${label ? styles.handled : ''}`}
                    aria-current={id === session.current ? 'true' : undefined}
                    onClick={() => onChange(openMessage(session, id))}
                  >
                    <span className={styles.messageMeta}>
                      <span className={styles.messageFrom}>{surface.from.text}</span>
                      <span className={styles.messageTime}>
                        {surface.sentAt.text.replace('Monday ', '')}
                      </span>
                    </span>
                    <span className={styles.messageSubject}>{surface.subject.text}</span>
                    {label ? (
                      <span className={styles.messageState}>
                        <CheckIcon size={14} aria-hidden="true" />
                        {label}
                      </span>
                    ) : (
                      <span className={styles.messagePreview}>
                        {surface.body
                          .flat()
                          .map(({ text }) => text)
                          .join(' ')}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className={styles.stage}>
          <div
            key={message.id}
            ref={stage}
            role="group"
            aria-label={`From ${message.surface.from.text}: ${message.surface.subject.text}`}
            tabIndex={-1}
            className={styles.stageInner}
          >
            <ExamineSurface
              surface={message.surface}
              label="Open message"
              marks={marks}
              locked={answer !== undefined}
              onToggle={toggle}
            />
          </div>
        </div>
        <section className={styles.panel} aria-label="Your decision">
          <div ref={verdict} tabIndex={-1} className={styles.verdictHead}>
            <h2>{answer ? 'Dealt with' : 'What will you do with this one?'}</h2>
            <p className={styles.aside}>
              From {message.surface.from.text}: {message.surface.subject.text}
            </p>
          </div>
          {answer && isTriage(answer.decision) ? (
            <div className={styles.consequence}>
              <p className={styles.chosen}>
                <span>Your decision</span>
                {triageLabels[answer.decision]}
              </p>
              {next ? (
                <Button onClick={() => onChange(openMessage(session, next))}>
                  Next message
                  <ArrowRightIcon size={18} aria-hidden="true" />
                </Button>
              ) : (
                <p>That was the last one. You can still change your mind about any of them.</p>
              )}
              <Button variant="quiet" onClick={() => onChange(reopen(session))}>
                Change this decision
              </Button>
            </div>
          ) : (
            <>
              <MarkTally count={marks.length} />
              <div className={styles.verdicts}>
                {triage.map(({ value, icon: Glyph, detail }) => (
                  <button
                    key={value}
                    type="button"
                    className={styles.verdict}
                    onClick={() => onChange(decide(session, { decision: value }))}
                  >
                    <Glyph size={22} aria-hidden="true" />
                    <strong>{triageLabels[value]}</strong>
                    <span>{detail}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {isAnswered(session) && (
            <Button onClick={onFinish}>
              <MagnifyingGlassIcon size={18} aria-hidden="true" />
              Finish and look back
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
