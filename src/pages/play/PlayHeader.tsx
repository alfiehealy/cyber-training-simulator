import { SignOutIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '../../components/Logo';
import { config } from '../../config';
import type { Exercise } from '../../content/types';
import type { Session } from '../../engine/session';
import styles from './Play.module.css';

export interface PlayProps<T extends Exercise> {
  exercise: T;
  session: Session;
  onChange: (session: Session) => void;
  onFinish: () => void;
}

export function PlayHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <Logo size={22} />
        <h1 className={styles.title}>
          <span className="visually-hidden">{config.productName}: </span>
          {title}
        </h1>
      </div>
      {children}
      <Link to="/" className={styles.leave} aria-label="Save and leave">
        <SignOutIcon size={18} aria-hidden="true" />
        <span className={styles.leaveText}>Save and leave</span>
      </Link>
    </header>
  );
}
