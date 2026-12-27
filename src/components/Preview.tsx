import type { Exercise } from '../content/types';
import { ReviewSurface } from '../surfaces/SurfaceView';
import styles from './Preview.module.css';

/** The opening screen of an exercise, shown as an illustration. */
export function Preview({ exercise, height }: { exercise: Exercise; height?: string }) {
  const surface =
    exercise.kind === 'inbox'
      ? exercise.messages[0]?.surface
      : exercise.steps[exercise.start]?.surface;
  if (!surface) return null;
  return (
    <div className={styles.preview} style={{ '--preview-height': height }} aria-hidden="true" inert>
      <ReviewSurface surface={surface} label="Preview" marking={{ mode: 'read' }} />
    </div>
  );
}
