import type { ReactNode } from 'react';
import styles from './KpiCard.module.css';

export type KpiTone = 'accent' | 'good' | 'warning' | 'critical' | 'neutral';

interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  caption?: string;
  tone?: KpiTone;
  icon?: ReactNode;
}

export function KpiCard({ label, value, unit, caption, tone = 'neutral', icon }: KpiCardProps) {
  return (
    <div className={`${styles.card} ${styles[tone]}`}>
      <div className={styles.label}>
        {icon ? <span className={styles.icon}>{icon}</span> : null}
        {label}
      </div>
      <div className={styles.value}>
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      {caption ? <div className={styles.caption}>{caption}</div> : null}
    </div>
  );
}
