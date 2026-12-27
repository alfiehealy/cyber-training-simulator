import { PhoneCallIcon, PhoneIncomingIcon, PhoneOutgoingIcon } from '@phosphor-icons/react';
import type { CallSurface } from '../content/types';
import styles from './CallView.module.css';
import { Markable } from './Markable';
import { Window } from './Window';

export function CallView({ surface }: { surface: CallSurface }) {
  const Direction = surface.direction === 'incoming' ? PhoneIncomingIcon : PhoneOutgoingIcon;
  return (
    <Window
      icon={PhoneCallIcon}
      app="Phone"
      detail={surface.direction === 'incoming' ? 'Incoming call' : 'You rang them'}
    >
      <div className={styles.call}>
        <div className={styles.caller}>
          <span className={styles.handset}>
            <Direction size={30} aria-hidden="true" />
          </span>
          <p className={styles.name}>
            <Markable segment={surface.caller} />
          </p>
          <p className={styles.number}>
            <Markable segment={surface.number} />
          </p>
        </div>
        <ol className={styles.transcript} aria-label="What is said">
          {surface.lines.map(({ speaker, said }) => (
            <li key={said.id} className={`${styles.line} ${speaker === 'me' ? styles.mine : ''}`}>
              <span className={styles.speaker}>{speaker === 'me' ? 'You' : 'Them'}</span>
              <p>
                <Markable segment={said} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Window>
  );
}
