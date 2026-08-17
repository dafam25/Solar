import type { EnergyMetrics } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { StatTile } from './StatTile';
import styles from './EnvironmentalImpactCard.module.css';

interface EnvironmentalImpactCardProps {
  metrics: EnergyMetrics;
}

export function EnvironmentalImpactCard({ metrics }: EnvironmentalImpactCardProps) {
  return (
    <PanelCard title="Environmental Impact" subtitle="Offset since commissioning">
      <div className={styles.grid}>
        <StatTile label="CO₂ saved" value={metrics.co2SavedTon.toFixed(1)} unit="Ton" />
        <StatTile label="Trees equivalent" value="213" />
        <StatTile label="Homes powered" value="85" />
        <StatTile label="Fossil fuel saved" value="7,890" unit="L" />
      </div>
    </PanelCard>
  );
}
