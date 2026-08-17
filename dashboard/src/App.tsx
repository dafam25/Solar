import { useState } from 'react';
import { AnalyticsPage } from './components/analytics/AnalyticsPage';
import { Dashboard } from './components/Dashboard';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { MaintenancePage } from './components/maintenance/MaintenancePage';
import { MonitoringPage } from './components/monitoring/MonitoringPage';
import { energyDataSource } from './data/dataSource';
import { useDashboardData } from './hooks/useDashboardData';
import type { ViewName } from './types/navigation';

function App() {
  const data = useDashboardData(energyDataSource);
  const [activeView, setActiveView] = useState<ViewName>('overview');

  return (
    <DashboardLayout metrics={data.metrics} activeView={activeView} onNavigate={setActiveView}>
      {activeView === 'overview' && <Dashboard data={data} />}
      {activeView === 'monitoring' && <MonitoringPage data={data} />}
      {activeView === 'analytics' && <AnalyticsPage data={data} />}
      {activeView === 'maintenance' && <MaintenancePage data={data} />}
    </DashboardLayout>
  );
}

export default App;
