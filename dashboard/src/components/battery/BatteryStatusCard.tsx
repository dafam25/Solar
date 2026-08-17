import type { EnergyMetrics } from '../../types/energy';
import { RingGauge } from '../charts/RingGauge';
import { PanelCard } from '../layout/PanelCard';
import styles from './BatteryStatusCard.module.css';

interface BatteryStatusCardProps {
  metrics: EnergyMetrics;
}

export function BatteryStatusCard({ metrics }: BatteryStatusCardProps) {
  const gaugeColor = metrics.batterySoC <= 25 ? 'var(--critical)' : metrics.batterySoC <= 45 ? 'var(--warning)' : 'var(--good)';

  return (
    <PanelCard title="Battery Status" subtitle="Live state of charge">
      <div className={styles.grid}>
        <RingGauge value={metrics.batterySoC} max={100} color={gaugeColor} label="SoC" size={118} />
        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Voltage</div>
            <div className={styles.statValue}>{metrics.batteryVoltage.toFixed(1)} V</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Current</div>
            <div className={styles.statValue}>{metrics.batteryCurrent.toFixed(1)} A</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Health</div>
            <div className={styles.statValue}>{metrics.batteryHealth}%</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Cycles</div>
            <div className={styles.statValue}>{metrics.batteryCycles}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Temp</div>
            <div className={styles.statValue}>{metrics.batteryTemperatureC.toFixed(0)}°C</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Capacity</div>
            <div className={styles.statValue}>{metrics.batteryCapacityKWh} kWh</div>
          </div>
        </div>
      </div>
    </PanelCard>
  );
}
