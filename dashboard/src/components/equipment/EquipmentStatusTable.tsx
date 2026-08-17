import type { EquipmentItem, EquipmentStatus } from '../../types/energy';
import { StatusPill, type PillTone } from '../common/StatusPill';
import { PanelCard } from '../layout/PanelCard';
import styles from './EquipmentStatusTable.module.css';

interface EquipmentStatusTableProps {
  equipment: EquipmentItem[];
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

export function EquipmentStatusTable({ equipment }: EquipmentStatusTableProps) {
  return (
    <PanelCard title="Equipment Status" subtitle="Devices & health">
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Equipment</th>
              <th>Status</th>
              <th className={styles.num}>Power</th>
              <th>Health</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((eq) => (
              <tr key={eq.id}>
                <td className={styles.name}>{eq.name}</td>
                <td>
                  <StatusPill tone={STATUS_TONE[eq.status]} label={STATUS_LABEL[eq.status]} />
                </td>
                <td className={styles.num}>{eq.powerLabel}</td>
                <td>
                  <div className={styles.healthMini}>
                    <div className={styles.healthTrack}>
                      <div className={styles.healthFill} style={{ width: `${eq.health}%` }} />
                    </div>
                    <span>{eq.health}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PanelCard>
  );
}
