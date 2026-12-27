import { HighlighterIcon } from '@phosphor-icons/react';
import { plural } from '../../components/format';
import styles from './Play.module.css';

export function MarkTally({ count }: { count: number }) {
  return (
    <p className={`${styles.tally} ${count === 0 ? styles.tallyPrompt : ''}`}>
      <HighlighterIcon size={18} aria-hidden="true" />
      <span aria-live="polite">
        {count === 0 ? (
          'Select anything on the screen that makes you suspicious. If nothing does, leave it unmarked.'
        ) : (
          <>
            <strong>{plural(count, 'thing')}</strong> marked. Select {count === 1 ? 'it' : 'one'}{' '}
            again to remove the mark.
          </>
        )}
      </span>
    </p>
  );
}
