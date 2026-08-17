import type { DonutSegment } from './DonutChart';
import styles from './DonutLegend.module.css';

interface DonutLegendProps {
  segments: DonutSegment[];
  formatValue?: (value: number) => string;
}

export function DonutLegend({ segments, formatValue }: DonutLegendProps) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);

  return (
    <div className={styles.legend}>
      {segments.map((seg) => (
        <div key={seg.label} className={styles.item}>
          <span className={styles.swatch} style={{ background: seg.color }} />
          <span className={styles.name}>{seg.label}</span>
          <span className={styles.value}>
            {formatValue ? formatValue(seg.value) : `${total > 0 ? Math.round((seg.value / total) * 100) : 0}%`}
          </span>
        </div>
      ))}
    </div>
  );
}
