import styles from './ChartTooltip.module.css';

export interface TooltipRow {
  label: string;
  value: string;
  color: string;
}

interface ChartTooltipProps {
  title: string;
  rows: TooltipRow[];
}

export function ChartTooltip({ title, rows }: ChartTooltipProps) {
  return (
    <div className={styles.tooltip}>
      <div className={styles.title}>{title}</div>
      {rows.map((row) => (
        <div key={row.label} className={styles.row}>
          <span className={styles.swatch} style={{ background: row.color }} />
          <span className={styles.rowLabel}>{row.label}</span>
          <span className={styles.rowValue}>{row.value}</span>
        </div>
      ))}
    </div>
  );
}
