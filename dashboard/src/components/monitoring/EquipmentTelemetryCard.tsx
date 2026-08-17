import type { EquipmentItem, EquipmentStatus, EquipmentTelemetry } from '../../types/energy';
import { StatusPill, type PillTone } from '../common/StatusPill';
import styles from './EquipmentTelemetryCard.module.css';

interface EquipmentTelemetryCardProps {
  equipment: EquipmentItem;
  telemetry: EquipmentTelemetry;
}

const STATUS_LABEL: Record<EquipmentStatus, string> = {
  operational: 'Operational',
  warning: 'Attention',
  critical: 'Critical',
  offline: 'Offline',
};

const STATUS_TONE: Record<EquipmentStatus, PillTone> = {
  operational: 'good',
  warning: 'warning',
  critical: 'critical',
  offline: 'neutral',
};

export function EquipmentTelemetryCard({ equipment, telemetry }: EquipmentTelemetryCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <div className={styles.name}>{equipment.name}</div>
        <StatusPill tone={STATUS_TONE[equipment.status]} label={STATUS_LABEL[equipment.status]} />
      </div>
      <div className={styles.grid}>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Voltage</div>
          <div className={styles.statValue}>{telemetry.voltage.toFixed(1)} V</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Current</div>
          <div className={styles.statValue}>{telemetry.current.toFixed(1)} A</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Temperature</div>
          <div className={styles.statValue}>{telemetry.temperatureC.toFixed(1)}&deg;C</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Uptime</div>
          <div className={styles.statValue}>{telemetry.uptimeDays}d</div>
        </div>
      </div>
      <div className={styles.footer}>
        <span className={styles.footerLabel}>Health</span>
        <div className={styles.healthTrack}>
          <div className={styles.healthFill} style={{ width: `${equipment.health}%` }} />
        </div>
        <span className={styles.footerValue}>{equipment.health}%</span>
      </div>
    </div>
  );
}
