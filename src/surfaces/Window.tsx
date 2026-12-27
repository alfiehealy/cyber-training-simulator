import type { Icon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import styles from './Window.module.css';

interface Props {
  icon: Icon;
  app: string;
  detail?: ReactNode;
  children: ReactNode;
}

export function Window({ icon: Glyph, app, detail, children }: Props) {
  return (
    <>
      <div className={styles.title}>
        <Glyph size={16} aria-hidden="true" />
        <span className={styles.app}>{app}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </div>
      <div className={styles.content}>{children}</div>
    </>
  );
}
