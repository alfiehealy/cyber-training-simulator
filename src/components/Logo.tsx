/** Two overlapping looks. Where they meet, in highlighter yellow, is the eye. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size * 1.5} height={size} viewBox="0 0 42 28" fill="none" aria-hidden="true">
      <path d="M21 5.05a11.5 11.5 0 0 1 0 17.9 11.5 11.5 0 0 1 0-17.9Z" fill="var(--marker)" />
      <circle cx="14" cy="14" r="11.5" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="28" cy="14" r="11.5" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}
