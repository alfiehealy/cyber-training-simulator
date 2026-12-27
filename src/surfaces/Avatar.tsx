import styles from './Avatar.module.css';

const colours = ['#40587c', '#6b4a6e', '#2f6464', '#7a4b33', '#4d5f34'];

export function Avatar({ name }: { name: string }) {
  const words = name
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .filter(Boolean);
  const initials = [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map((word) => word?.[0]?.toUpperCase())
    .join('');
  const index = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return (
    <span
      className={styles.avatar}
      style={{ background: colours[index % colours.length] }}
      aria-hidden="true"
    >
      {initials || '#'}
    </span>
  );
}
