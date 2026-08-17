import styles from './StatusPill.module.css';

export type PillTone = 'good' | 'warning' | 'critical' | 'neutral';

interface StatusPillProps {
  tone: PillTone;
  label: string;
}

export function StatusPill({ tone, label }: StatusPillProps) {
  return (
    <span className={`${styles.pill} ${styles[tone]}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}
