import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface MaintenancePageProps {
  data: DashboardData;
}

export function MaintenancePage({ data }: MaintenancePageProps) {
  return (
    <PanelCard title="Maintenance" subtitle="Upcoming service schedule">
      <p>{data.maintenanceTasks.length} tasks scheduled.</p>
    </PanelCard>
  );
}
