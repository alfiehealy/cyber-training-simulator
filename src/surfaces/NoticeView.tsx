import { MapPinIcon } from '@phosphor-icons/react';
import type { NoticeSurface } from '../content/types';
import { inertCode } from './inertCode';
import { Markable } from './Markable';
import styles from './NoticeView.module.css';
import { Window } from './Window';

export function NoticeView({ surface }: { surface: NoticeSurface }) {
  return (
    <Window icon={MapPinIcon} app={surface.place}>
      <div className={styles.place}>
        <div className={styles.sign}>
          <p className={styles.operator}>
            <Markable segment={surface.operator} />
          </p>
          <div>
            <p className={styles.heading}>
              <Markable segment={surface.heading} />
            </p>
            <ul className={styles.details}>
              {surface.details.map((detail) => (
                <li key={detail.id}>
                  <Markable segment={detail} />
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.sticker}>
            <svg viewBox={`0 0 ${inertCode.size} ${inertCode.size}`} aria-hidden="true">
              <path d={inertCode.path} fill="currentColor" shapeRendering="crispEdges" />
            </svg>
            <p>
              <Markable segment={surface.sticker} />
            </p>
          </div>
        </div>
        <p className={styles.condition}>
          <Markable segment={surface.condition} />
        </p>
      </div>
    </Window>
  );
}
