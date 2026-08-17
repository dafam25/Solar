import { Dashboard } from './components/Dashboard';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { energyDataSource } from './data/dataSource';
import { useDashboardData } from './hooks/useDashboardData';

function App() {
  const data = useDashboardData(energyDataSource);

  return (
    <DashboardLayout metrics={data.metrics}>
      <Dashboard data={data} />
    </DashboardLayout>
  );
}

export default App;
