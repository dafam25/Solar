import type { MaintenancePriority, MaintenanceStatus, MaintenanceTask } from '../../types/energy';
import { StatusPill, type PillTone } from '../common/StatusPill';
import styles from './MaintenanceTaskRow.module.css';

interface MaintenanceTaskRowProps {
  task: MaintenanceTask;
}

const PRIORITY_TONE: Record<MaintenancePriority, PillTone> = {
  low: 'neutral',
  medium: 'warning',
  high: 'critical',
};

const PRIORITY_LABEL: Record<MaintenancePriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const STATUS_TONE: Record<MaintenanceStatus, PillTone> = {
  scheduled: 'neutral',
  overdue: 'critical',
  'in-progress': 'good',
};

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  scheduled: 'Scheduled',
  overdue: 'Overdue',
  'in-progress': 'In Progress',
};

function dueLabel(dueInDays: number): string {
  if (dueInDays < 0) return `Overdue by ${Math.abs(dueInDays)}d`;
  if (dueInDays === 0) return 'Due today';
  return `Due in ${dueInDays}d`;
}

export function MaintenanceTaskRow({ task }: MaintenanceTaskRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.main}>
        <div className={styles.equipment}>{task.equipmentName}</div>
        <div className={styles.taskType}>{task.taskType}</div>
      </div>
      <div className={styles.due}>{dueLabel(task.dueInDays)}</div>
      <StatusPill tone={PRIORITY_TONE[task.priority]} label={PRIORITY_LABEL[task.priority]} />
      <StatusPill tone={STATUS_TONE[task.status]} label={STATUS_LABEL[task.status]} />
    </div>
  );
}
