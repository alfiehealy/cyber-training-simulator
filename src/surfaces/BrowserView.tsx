import { BrowserIcon, KeyIcon, LockSimpleIcon } from '@phosphor-icons/react';
import type { BrowserSurface } from '../content/types';
import styles from './BrowserView.module.css';
import { Markable } from './Markable';
import { Paragraphs } from './Paragraphs';
import { Window } from './Window';

/** Fields are drawn rather than real, so nothing can be typed into a simulated sign-in page. */
export function BrowserView({ surface }: { surface: BrowserSurface }) {
  return (
    <Window icon={BrowserIcon} app="Browser" detail={surface.tab}>
      <div className={styles.bar}>
        <p className={styles.address}>
          <LockSimpleIcon size={14} aria-hidden="true" />
          <Markable segment={surface.address} />
        </p>
      </div>
      {surface.passwordManager && (
        <p className={styles.manager}>
          <KeyIcon size={16} aria-hidden="true" />
          <Markable segment={surface.passwordManager} />
        </p>
      )}
      <div className={styles.page}>
        <div className={styles.panel}>
          <p className={styles.brand}>{surface.brand}</p>
          <p className={styles.heading}>
            <Markable segment={surface.heading} />
          </p>
          <div className={styles.body}>
            <Paragraphs body={surface.body} />
          </div>
          {surface.fields && (
            <ul className={styles.fields} aria-label="The page asks for">
              {surface.fields.map((field) => (
                <li key={field.id}>
                  <Markable segment={field} />
                  <span className={styles.box} />
                </li>
              ))}
            </ul>
          )}
          {surface.action && (
            <p className={styles.action}>
              <Markable segment={surface.action} />
            </p>
          )}
          {surface.footnote && (
            <p className={styles.footnote}>
              <Markable segment={surface.footnote} />
            </p>
          )}
        </div>
      </div>
    </Window>
  );
}
