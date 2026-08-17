import type { DashboardData } from '../../types/energy';
import { EquipmentTelemetryCard } from './EquipmentTelemetryCard';
import styles from './MonitoringPage.module.css';

interface MonitoringPageProps {
  data: DashboardData;
}

export function MonitoringPage({ data }: MonitoringPageProps) {
  const telemetryByEquipmentId = new Map(data.telemetry.map((t) => [t.equipmentId, t]));

  return (
    <div>
      <header className={styles.header}>
        <h2>Energy Monitoring</h2>
        <p>Live per-device telemetry, updated every simulation tick</p>
      </header>
      <div className={styles.grid}>
        {data.equipment.map((eq) => {
          const telemetry = telemetryByEquipmentId.get(eq.id);
          if (!telemetry) return null;
          return <EquipmentTelemetryCard key={eq.id} equipment={eq} telemetry={telemetry} />;
        })}
      </div>
    </div>
  );
}
