import styles from './RangeChip.module.css';

export function RangeChip({ label }: { label: string }) {
  return (
    <span className={styles.chip}>
      {label}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}
