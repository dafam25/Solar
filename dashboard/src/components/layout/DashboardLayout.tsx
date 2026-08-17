import type { PropsWithChildren } from 'react';
import type { EnergyMetrics } from '../../types/energy';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  metrics: EnergyMetrics;
}

export function DashboardLayout({ metrics, children }: PropsWithChildren<DashboardLayoutProps>) {
  return (
    <div className={styles.app}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <Sidebar />
      <main className={styles.main} id="main-content">
        <Topbar metrics={metrics} />
        {children}
      </main>
    </div>
  );
}
