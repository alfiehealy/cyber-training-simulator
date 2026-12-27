import {
  CalendarBlankIcon,
  EnvelopeSimpleIcon,
  InfoIcon,
  PaperclipIcon,
} from '@phosphor-icons/react';
import type { EmailSurface } from '../content/types';
import { Avatar } from './Avatar';
import styles from './EmailView.module.css';
import { Markable } from './Markable';
import { Paragraphs } from './Paragraphs';
import { Window } from './Window';

export function EmailView({ surface }: { surface: EmailSurface }) {
  const { from, to, cc, sentAt, subject, banner, event, body, attachments, quoted } = surface;
  return (
    <Window
      icon={event ? CalendarBlankIcon : EnvelopeSimpleIcon}
      app="Postroom"
      detail={surface.draft ? 'Draft, not sent' : undefined}
    >
      <article className={styles.message}>
        <p className={styles.subject}>
          <Markable segment={subject} />
        </p>
        <div className={styles.header}>
          <Avatar name={from.text} />
          <div className={styles.people}>
            <p className={styles.from}>
              <Markable segment={from} />
            </p>
            <p className={styles.to}>
              To <Markable segment={to} />
              {cc && (
                <>
                  , copied to <Markable segment={cc} />
                </>
              )}
            </p>
          </div>
          <p className={styles.time}>
            <Markable segment={sentAt} />
          </p>
        </div>
        {banner && (
          <p className={styles.banner}>
            <InfoIcon size={18} aria-hidden="true" />
            <Markable segment={banner} />
          </p>
        )}
        {event && (
          <dl className={styles.event}>
            <div>
              <dt>When</dt>
              <dd>
                <Markable segment={event.when} />
              </dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>
                <Markable segment={event.where} />
              </dd>
            </div>
          </dl>
        )}
        <div className={styles.body}>
          <Paragraphs body={body} />
        </div>
        {attachments && (
          <ul className={styles.attachments} aria-label="Attachments">
            {attachments.map((file) => (
              <li key={file.id}>
                <PaperclipIcon size={16} aria-hidden="true" />
                <Markable segment={file} />
              </li>
            ))}
          </ul>
        )}
        {quoted && (
          <blockquote className={styles.quoted}>
            <p>{quoted.header}</p>
            <Paragraphs body={quoted.body} />
          </blockquote>
        )}
      </article>
    </Window>
  );
}
