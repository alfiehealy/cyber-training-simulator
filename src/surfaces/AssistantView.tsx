import { SparkleIcon } from '@phosphor-icons/react';
import type { AssistantSurface } from '../content/types';
import styles from './AssistantView.module.css';
import { Markable } from './Markable';
import { Paragraphs } from './Paragraphs';
import { Window } from './Window';

export function AssistantView({ surface }: { surface: AssistantSurface }) {
  return (
    <Window icon={SparkleIcon} app="AI assistant">
      <p className={styles.product}>
        <Markable segment={surface.product} />
      </p>
      {surface.notice && (
        <p className={styles.notice}>
          <Markable segment={surface.notice} />
        </p>
      )}
      <ol className={styles.exchange}>
        {surface.exchange.map((turn) => (
          <li key={turn.label} className={`${styles.turn} ${styles[turn.speaker]}`}>
            <p className={styles.label}>{turn.label}</p>
            <div className={styles.body}>
              <Paragraphs body={turn.body} />
            </div>
          </li>
        ))}
      </ol>
    </Window>
  );
}
