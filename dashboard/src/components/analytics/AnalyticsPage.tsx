import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface AnalyticsPageProps {
  data: DashboardData;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  return (
    <PanelCard title="Performance Analytics" subtitle="30-day trend">
      <p>{data.trend.length} days of history loaded.</p>
    </PanelCard>
  );
}
