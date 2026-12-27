import { MapPinIcon } from '@phosphor-icons/react';
import type { SceneSurface } from '../content/types';
import { Markable } from './Markable';
import { plans } from './plans';
import styles from './SceneView.module.css';
import { Window } from './Window';

export function SceneView({ surface }: { surface: SceneSurface }) {
  return (
    <Window icon={MapPinIcon} app={surface.place}>
      <svg className={styles.plan} viewBox="0 0 660 220" aria-hidden="true">
        {plans[surface.plan]}
      </svg>
      <div className={styles.observations}>
        <p className={styles.lead}>What you know</p>
        <ul>
          {surface.observations.map((observation) => (
            <li key={observation.id}>
              <Markable segment={observation} />
            </li>
          ))}
        </ul>
      </div>
    </Window>
  );
}
