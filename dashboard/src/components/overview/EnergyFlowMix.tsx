import type { EnergyMetrics } from '../../types/energy';
import { DonutChart } from '../charts/DonutChart';
import { DonutLegend } from '../charts/DonutLegend';
import { PanelCard } from '../layout/PanelCard';
import styles from './EnergyFlowMix.module.css';

interface EnergyFlowMixProps {
  metrics: EnergyMetrics;
}

export function EnergyFlowMix({ metrics }: EnergyFlowMixProps) {
  const batteryShareKW = Math.max(0, -metrics.batteryCurrent) * (metrics.batteryVoltage / 1000);

  const segments = [
    { label: 'Solar', value: metrics.inverterKW, color: 'var(--accent)' },
    { label: 'Battery', value: batteryShareKW, color: 'var(--good)' },
    { label: 'Generator', value: metrics.generatorKW, color: 'var(--warning)' },
    { label: 'Grid', value: 0.001, color: 'rgba(255,255,255,0.14)' },
  ];

  return (
    <PanelCard title="Real-Time Energy Flow" subtitle="Share of current community load">
      <div className={styles.row}>
        <DonutChart segments={segments} centerValue={metrics.loadKW.toFixed(0)} centerLabel="kW load" unit=" kW" />
        <DonutLegend segments={segments} formatValue={(v) => `${v.toFixed(0)} kW`} />
      </div>
    </PanelCard>
  );
}
