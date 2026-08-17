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
        caption="DC installed"
        tone="accent"
      />
      <KpiCard
        label="Current Power"
        value={metrics.inverterKW.toFixed(0)}
        unit="kW"
        caption="AC output · live"
        tone="accent"
      />
      <KpiCard
        label="Energy Today"
        value={Math.round(metrics.todayEnergyKWh).toLocaleString('en-US')}
        unit="kWh"
        caption="Since midnight"
        tone="good"
      />
      <KpiCard
        label="Battery SoC"
        value={metrics.batterySoC.toFixed(0)}
        unit="%"
        caption={metrics.generatorActive ? 'Generator active' : `${metrics.batteryKWh.toFixed(0)} kWh stored`}
        tone={metrics.batterySoC <= 25 ? 'critical' : metrics.batterySoC <= 45 ? 'warning' : 'good'}
      />
      <KpiCard
        label="Ambient Temp"
        value={metrics.ambientTemperatureC.toFixed(1)}
        unit="°C"
        caption="Site sensor"
        tone="neutral"
      />
      <KpiCard
        label="System Status"
        value={metrics.generatorActive ? 'Backup' : 'Operational'}
        caption={`${metrics.downtime.toFixed(1)}% downtime MTD`}
        tone={metrics.generatorActive ? 'warning' : 'good'}
      />
    </section>
  );
}
