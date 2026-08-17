import { useMemo } from 'react';
import type { EnergyHistoryPoint } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { RangeChip } from '../layout/RangeChip';
import { AreaTrendChart } from './AreaTrendChart';

interface EnergyGenerationCardProps {
  history: EnergyHistoryPoint[];
}

export function EnergyGenerationCard({ history }: EnergyGenerationCardProps) {
  const data = useMemo(() => history.map((h) => ({ label: h.label, value: h.solarKW })), [history]);

  return (
    <PanelCard title="Energy Generation" subtitle="Today, solar output per hour" action={<RangeChip label="Today" />}>
      <AreaTrendChart data={data} color="var(--accent)" seriesLabel="Solar output" unit=" kW" />
    </PanelCard>
  );
}
