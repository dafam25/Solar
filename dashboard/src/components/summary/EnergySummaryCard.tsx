import type { EnergyMetrics } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { StatTile } from './StatTile';
import styles from './EnergySummaryCard.module.css';

interface EnergySummaryCardProps {
  metrics: EnergyMetrics;
}

export function EnergySummaryCard({ metrics }: EnergySummaryCardProps) {
  return (
    <PanelCard title="Energy Summary" subtitle="Generation totals">
      <div className={styles.grid}>
        <StatTile label="Today" value={Math.round(metrics.todayEnergyKWh).toLocaleString('en-US')} unit="kWh" caption="Since midnight" />
        <StatTile label="This week" value="8,923" unit="kWh" caption="↑ 12% vs last week" />
        <StatTile label="This month" value={metrics.monthEnergyKWh.toLocaleString('en-US')} unit="kWh" caption="↑ 18% vs last month" />
        <StatTile label="Since commissioning" value="32.56" unit="MWh" />
      </div>
    </PanelCard>
  );
}
