import type { PropsWithChildren } from 'react';
import type { EnergyMetrics } from '../../types/energy';
import type { ViewName } from '../../types/navigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  metrics: EnergyMetrics;
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
}

export function DashboardLayout({ metrics, activeView, onNavigate, children }: PropsWithChildren<DashboardLayoutProps>) {
  return (
    <div className={styles.app}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <Sidebar activeView={activeView} onNavigate={onNavigate} />
      <main className={styles.main} id="main-content">
        <Topbar metrics={metrics} activeView={activeView} onNavigate={onNavigate} />
        {children}
      </main>
    </div>
  );
}
