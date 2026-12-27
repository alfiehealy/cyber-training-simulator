import { DeviceMobileIcon } from '@phosphor-icons/react';
import type { PhoneSurface } from '../content/types';
import { Markable } from './Markable';
import styles from './PhoneView.module.css';
import { Window } from './Window';

export function PhoneView({ surface }: { surface: PhoneSurface }) {
  return (
    <Window icon={DeviceMobileIcon} app="Your phone">
      <div className={styles.desk}>
        <div className={styles.phone}>
          <p className={styles.clock}>{surface.time}</p>
          <p className={styles.date}>{surface.date}</p>
          <ol className={styles.list} aria-label="Notifications, newest first">
            {surface.notifications.map((item) => (
              <li key={item.title.id} className={styles.item}>
                <p className={styles.meta}>
                  <span>{item.app}</span>
                  <span>{item.at}</span>
                </p>
                <p className={styles.title}>
                  <Markable segment={item.title} />
                </p>
                {item.body.map((segment) => (
                  <p key={segment.id}>
                    <Markable segment={segment} />
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Window>
  );
}
