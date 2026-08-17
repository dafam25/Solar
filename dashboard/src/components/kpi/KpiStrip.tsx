import type { EnergyMetrics } from '../../types/energy';
import { KpiCard } from './KpiCard';
import styles from './KpiStrip.module.css';

interface KpiStripProps {
  metrics: EnergyMetrics;
}

export function KpiStrip({ metrics }: KpiStripProps) {
  return (
    <section className={styles.strip} aria-label="Key performance indicators">
      <KpiCard
        label="Total Capacity"
        value={metrics.totalCapacityKWp.toFixed(0)}
        unit="kWp"
        caption="DC Capacity"
        tone="accent"
      />
      <KpiCard
        label="Current Power"
        value={metrics.inverterKW.toFixed(0)}
        unit="kW"
        caption="AC Power Output"
        tone="accent"
      />
      <KpiCard
        label="Today's Energy"
        value={Math.round(metrics.todayEnergyKWh).toLocaleString('en-US')}
        unit="kWh"
        caption="Energy Generated"
        tone="good"
      />
      <KpiCard
        label="This Month"
        value={metrics.monthEnergyKWh.toLocaleString('en-US')}
        unit="kWh"
        caption="Total Generated"
        tone="good"
      />
      <KpiCard
        label="CO₂ Saved"
        value={metrics.co2SavedTon.toFixed(1)}
        unit="Ton"
        caption="CO₂ Emission Saved"
        tone="good"
      />
      <KpiCard
        label="System Status"
        value={metrics.generatorActive ? 'Backup' : 'Operational'}
        caption={metrics.generatorActive ? 'Running on generator' : 'All Systems Normal'}
        tone={metrics.generatorActive ? 'warning' : 'good'}
      />
    </section>
  );
}
