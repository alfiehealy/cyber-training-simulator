import type { Tally } from '../engine/insights';
import { share } from '../engine/insights';
import styles from './Meter.module.css';

/** Always shown beside the same figures in text, so it is hidden from assistive technology. */
export function Meter({ tally }: { tally: Tally }) {
  return (
    <span className={styles.track} aria-hidden="true">
      <span className={styles.fill} style={{ width: `${share(tally) * 100}%` }} />
    </span>
  );
}
