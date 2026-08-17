import { PolarAngleAxis, RadialBar, RadialBarChart } from 'recharts';
import styles from './RingGauge.module.css';

interface RingGaugeProps {
  value: number;
  max: number;
  color: string;
  label: string;
  valueLabel?: string;
  size?: number;
}

export function RingGauge({ value, max, color, label, valueLabel, size = 120 }: RingGaugeProps) {
  const clamped = Math.max(0, Math.min(max, value));
  const data = [{ name: label, value: clamped }];

  return (
    <div className={styles.wrap} style={{ width: size, height: size }}>
      <RadialBarChart
        width={size}
        height={size}
        cx="50%"
        cy="50%"
        innerRadius="74%"
        outerRadius="100%"
        barSize={Math.max(8, size * 0.13)}
        data={data}
        startAngle={90}
        endAngle={-270}
      >
        <PolarAngleAxis type="number" domain={[0, max]} tick={false} />
        <RadialBar
          background={{ fill: 'rgba(255,255,255,0.06)' }}
          dataKey="value"
          cornerRadius={999}
          fill={color}
          isAnimationActive={false}
        />
      </RadialBarChart>
      <div className={styles.center}>
        <div className={styles.centerValue} style={{ color }}>
          {valueLabel ?? `${Math.round(clamped)}%`}
        </div>
        <div className={styles.centerLabel}>{label}</div>
      </div>
    </div>
  );
}
