import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface MonitoringPageProps {
  data: DashboardData;
}

export function MonitoringPage({ data }: MonitoringPageProps) {
  return (
    <PanelCard title="Energy Monitoring" subtitle="Live per-device telemetry">
      <p>{data.telemetry.length} devices reporting.</p>
    </PanelCard>
  );
}
