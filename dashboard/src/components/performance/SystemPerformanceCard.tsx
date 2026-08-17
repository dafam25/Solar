import type { EnergyMetrics } from '../../types/energy';
import { RingGauge } from '../charts/RingGauge';
import { PanelCard } from '../layout/PanelCard';
import styles from './SystemPerformanceCard.module.css';

interface SystemPerformanceCardProps {
  metrics: EnergyMetrics;
}

interface Meter {
  name: string;
  value: string;
  fillPct: number;
  color: string;
}

export function SystemPerformanceCard({ metrics }: SystemPerformanceCardProps) {
  const meters: Meter[] = [
    {
      name: 'Specific yield',
      value: `${metrics.specificYieldKWhPerKWp.toFixed(2)} kWh/kWp`,
      fillPct: Math.min(100, (metrics.specificYieldKWhPerKWp / 6) * 100),
      color: 'var(--accent-2)',
    },
    {
      name: 'System efficiency',
      value: `${metrics.systemEfficiency.toFixed(0)}%`,
      fillPct: metrics.systemEfficiency,
      color: 'var(--accent)',
    },
    {
      name: 'Capacity factor',
      value: `${metrics.capacityFactor.toFixed(1)}%`,
      fillPct: Math.min(100, metrics.capacityFactor),
      color: 'var(--good)',
    },
  ];

  return (
    <PanelCard title="System Performance" subtitle="Live">
      <div className={styles.top}>
        <RingGauge value={metrics.performanceRatio} max={100} color="var(--accent)" label="Perf. ratio" size={118} />
        <div className={styles.side}>
          <div className={styles.sideItem}>
            Performance ratio &middot; <b>{metrics.performanceRatio.toFixed(0)}%</b>
          </div>
          <div className={styles.sideItem}>
            Availability &middot; <b>{metrics.availability.toFixed(1)}%</b>
          </div>
          <div className={styles.sideItem}>
            Downtime &middot; <b>{metrics.downtime.toFixed(1)}%</b>
          </div>
        </div>
      </div>
      <div className={styles.meters}>
        {meters.map((m) => (
          <div key={m.name} className={styles.meter}>
            <div className={styles.meterTop}>
              <span className={styles.meterName}>{m.name}</span>
              <span className={styles.meterValue}>{m.value}</span>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${m.fillPct}%`, background: m.color }} />
            </div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
