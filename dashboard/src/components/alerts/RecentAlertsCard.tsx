import type { AlertItem, AlertLevel } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import styles from './RecentAlertsCard.module.css';

interface RecentAlertsCardProps {
  alerts: AlertItem[];
}

const ICON_PATH: Record<AlertLevel, string> = {
  critical: 'M12 9v4m0 4h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L14 3.9a2 2 0 0 0-3.4 0Z',
  warning: 'M12 9v4m0 4h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L14 3.9a2 2 0 0 0-3.4 0Z',
  info: 'M12 8v4l3 2M12 3a9 9 0 1 0 9 9',
  good: 'M20 6 9 17l-5-5',
};

export function RecentAlertsCard({ alerts }: RecentAlertsCardProps) {
  return (
    <PanelCard title="Recent Alerts" subtitle="Live event feed">
      <div className={styles.list}>
        {alerts.slice(0, 4).map((alert) => (
          <div key={alert.id} className={`${styles.alert} ${styles[alert.level]}`}>
            <div className={styles.icon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d={ICON_PATH[alert.level]} />
              </svg>
            </div>
            <div className={styles.textBlock}>
              <div className={styles.title}>{alert.title}</div>
              <div className={styles.detail}>{alert.detail}</div>
            </div>
            <div className={styles.time}>{alert.time}</div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
