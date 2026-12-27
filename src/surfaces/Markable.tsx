import type { KeyboardEvent } from 'react';
import { useId, useRef } from 'react';
import type { Segment } from '../content/types';
import styles from './Markable.module.css';
import type { Annotation } from './marking';
import { annotationNames, useMarking } from './marking';

const annotationStyles: Record<Annotation['kind'], string | undefined> = {
  noticed: styles.noticed,
  missed: styles.missed,
  reassurance: styles.reassurance,
  marked: styles.markedOther,
};

const holdTime = 400;

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

export function Markable({ segment, className }: { segment: Segment; className?: string }) {
  const marking = useMarking();
  const revealId = useId();
  const pressedAt = useRef(0);
  const appearance = join(
    styles.segment,
    segment.style === 'link' && styles.link,
    segment.style === 'strong' && styles.strong,
    className,
  );

  if (marking.mode === 'read') return <span className={appearance}>{segment.text}</span>;

  if (marking.mode === 'review') {
    const annotation = marking.annotations.get(segment.id);
    if (!annotation) return <span className={appearance}>{segment.text}</span>;
    const { note } = annotation;
    const active = marking.active === segment.id;
    return (
      <span
        onPointerEnter={() => marking.onActivate(segment.id)}
        onPointerLeave={() => marking.onActivate(undefined)}
      >
        <mark
          className={join(appearance, annotationStyles[annotation.kind], active && styles.active)}
        >
          {segment.text}
        </mark>
        {note && (
          <>
            {'\u2060'}
            <button
              type="button"
              className={styles.pin}
              aria-label={`Note ${note.number}: ${annotationNames[annotation.kind]}`}
              onClick={() => document.getElementById(note.id)?.focus()}
            >
              {note.number}
            </button>
          </>
        )}
      </span>
    );
  }

  const marked = marking.marks.includes(segment.id);
  const toggle = () => {
    if (!marking.locked) marking.onToggle(segment.id);
  };
  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggle();
  };

  // A real button cannot wrap across lines with the text around it, so the role is applied here.
  return (
    <>
      <span
        role="button"
        tabIndex={0}
        aria-pressed={marked}
        aria-disabled={marking.locked || undefined}
        aria-describedby={segment.reveals ? revealId : undefined}
        className={join(
          appearance,
          styles.examine,
          marked && styles.marked,
          marking.locked && styles.locked,
        )}
        onClick={(event) => {
          const held = pressedAt.current > 0 && event.timeStamp - pressedAt.current > holdTime;
          pressedAt.current = 0;
          if (!held) toggle();
        }}
        onKeyDown={handleKey}
        onPointerDown={(event) => {
          // On a touchscreen, press and hold is how you look behind a link without choosing it.
          pressedAt.current = event.pointerType === 'touch' ? event.timeStamp : 0;
        }}
        onContextMenu={(event) => pressedAt.current && event.preventDefault()}
        onPointerEnter={() => marking.onLook(segment.reveals)}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') marking.onLook(undefined);
        }}
        onFocus={() => marking.onLook(segment.reveals)}
        onBlur={() => marking.onLook(undefined)}
      >
        {segment.text}
      </span>
      {segment.reveals && (
        <span id={revealId} hidden>
          {segment.reveals}
        </span>
      )}
    </>
  );
}
