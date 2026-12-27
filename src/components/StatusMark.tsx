import type { ExerciseStatus } from '../engine/status';
import styles from './StatusMark.module.css';

export const statusNames: Record<ExerciseStatus, string> = {
  new: 'Not started',
  started: 'In progress',
  due: 'Worth repeating',
  done: 'Completed',
};

export function StatusMark({ status }: { status: ExerciseStatus }) {
  return <span className={`${styles.mark} ${styles[status]}`} aria-hidden="true" />;
}

export function StatusLabel({ status }: { status: ExerciseStatus }) {
  return (
    <span className={styles.label}>
      <StatusMark status={status} />
      {statusNames[status]}
    </span>
  );
}
