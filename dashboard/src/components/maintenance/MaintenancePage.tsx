import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { MaintenanceTaskRow } from './MaintenanceTaskRow';
import styles from './MaintenancePage.module.css';

interface MaintenancePageProps {
  data: DashboardData;
}

export function MaintenancePage({ data }: MaintenancePageProps) {
  const tasks = [...data.maintenanceTasks].sort((a, b) => a.dueInDays - b.dueInDays);
  const overdueCount = tasks.filter((t) => t.status === 'overdue').length;

  return (
    <div>
      <header className={styles.header}>
        <h2>Maintenance</h2>
        <p>Upcoming service schedule across all site equipment</p>
      </header>

      <PanelCard
        title="Scheduled Tasks"
        subtitle={overdueCount > 0 ? `${overdueCount} task${overdueCount > 1 ? 's' : ''} overdue` : 'All tasks on schedule'}
      >
        <div className={styles.list}>
          {tasks.map((task) => (
            <MaintenanceTaskRow key={task.id} task={task} />
          ))}
        </div>
      </PanelCard>
    </div>
  );
}
