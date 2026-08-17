import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import styles from './DonutChart.module.css';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
  size?: number;
  unit?: string;
}

export function DonutChart({ segments, centerValue, centerLabel, size = 130, unit = '' }: DonutChartProps) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);

  return (
    <div className={styles.wrap} style={{ width: size, height: size }}>
      <PieChart width={size} height={size}>
        <Pie
          data={segments}
          dataKey="value"
          nameKey="label"
          innerRadius={size * 0.32}
          outerRadius={size * 0.48}
          paddingAngle={segments.length > 1 ? 2 : 0}
          stroke="none"
          isAnimationActive={false}
        >
          {segments.map((seg) => (
            <Cell key={seg.label} fill={seg.color} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const seg = payload[0].payload as DonutSegment;
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <ChartTooltip
                title={seg.label}
                rows={[{ label: `${pct}% of total`, value: `${seg.value.toFixed(0)}${unit}`, color: seg.color }]}
              />
            );
          }}
        />
      </PieChart>
      <div className={styles.center}>
        <div className={styles.centerValue}>{centerValue}</div>
        <div className={styles.centerLabel}>{centerLabel}</div>
      </div>
    </div>
  );
}
