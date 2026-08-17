import { useMemo } from 'react';
import type { DashboardData } from '../../types/energy';
import { AreaTrendChart } from '../charts/AreaTrendChart';
import { PanelCard } from '../layout/PanelCard';
import { StatTile } from '../summary/StatTile';
import styles from './AnalyticsPage.module.css';

interface AnalyticsPageProps {
  data: DashboardData;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  const { trend } = data;

  const generationData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.generationKWh })), [trend]);
  const prData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.performanceRatio })), [trend]);
  const effData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.systemEfficiency })), [trend]);

  const avgPR = trend.reduce((sum, t) => sum + t.performanceRatio, 0) / trend.length;
  const avgYield = trend.reduce((sum, t) => sum + t.generationKWh, 0) / trend.length;
  const bestDay = trend.reduce((best, t) => (t.generationKWh > best.generationKWh ? t : best), trend[0]);
  const worstDay = trend.reduce((worst, t) => (t.generationKWh < worst.generationKWh ? t : worst), trend[0]);

  return (
    <div>
      <header className={styles.header}>
        <h2>Performance Analytics</h2>
        <p>Trailing 30-day generation and efficiency trend</p>
      </header>

      <div className={styles.summaryRow}>
        <StatTile label="Avg. performance ratio" value={avgPR.toFixed(1)} unit="%" />
        <StatTile label="Avg. daily generation" value={Math.round(avgYield).toLocaleString('en-US')} unit="kWh" />
        <StatTile label="Best day" value={bestDay.label} caption={`${Math.round(bestDay.generationKWh).toLocaleString('en-US')} kWh`} />
        <StatTile label="Lowest day" value={worstDay.label} caption={`${Math.round(worstDay.generationKWh).toLocaleString('en-US')} kWh`} />
      </div>

      <div className={styles.charts}>
        <PanelCard title="Generation" subtitle="Daily total, last 30 days">
          <AreaTrendChart data={generationData} color="var(--accent)" seriesLabel="Generation" unit=" kWh" xTickInterval={4} />
        </PanelCard>
        <PanelCard title="Performance Ratio" subtitle="Daily average, last 30 days">
          <AreaTrendChart data={prData} color="var(--good)" seriesLabel="Performance ratio" unit="%" xTickInterval={4} />
        </PanelCard>
        <PanelCard title="System Efficiency" subtitle="Daily average, last 30 days">
          <AreaTrendChart data={effData} color="var(--accent-2)" seriesLabel="System efficiency" unit="%" xTickInterval={4} />
        </PanelCard>
      </div>
    </div>
  );
}
