import { useMemo } from 'react';
import type { EnergyHistoryPoint } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { RangeChip } from '../layout/RangeChip';
import { AreaTrendChart } from './AreaTrendChart';

interface EnergyConsumptionCardProps {
  history: EnergyHistoryPoint[];
}

export function EnergyConsumptionCard({ history }: EnergyConsumptionCardProps) {
  const data = useMemo(() => history.map((h) => ({ label: h.label, value: h.loadKW })), [history]);

  return (
    <PanelCard title="Energy Consumption" subtitle="Today, community load per hour" action={<RangeChip label="Today" />}>
      <AreaTrendChart data={data} color="var(--accent-2)" seriesLabel="Community load" unit=" kW" />
    </PanelCard>
  );
}
