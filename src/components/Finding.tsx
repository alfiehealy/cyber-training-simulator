import styles from './Finding.module.css';

/** Sets email addresses in the monospaced face, where one swapped letter is easiest to see. */
export function Finding({ children }: { children: string }) {
  return children.split(/(\S+@\S+\.example)/).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className={styles.address}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
