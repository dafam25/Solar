import type { EnergyMetrics } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { VillageIllustration } from './VillageIllustration';
import styles from './SystemOverviewPanel.module.css';

interface SystemOverviewPanelProps {
  metrics: EnergyMetrics;
}

export function SystemOverviewPanel({ metrics }: SystemOverviewPanelProps) {
  return (
    <PanelCard title="Solar Energy Overview" subtitle="Solar → inverter → battery → community load" glow>
      <div className={styles.hero}>
        <VillageIllustration />
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          {metrics.generatorActive ? 'Backup active' : 'Optimal'}
        </div>
        <div className={styles.pins}>
          <div className={styles.pin} style={{ left: '6%', top: '58%' }}>
            <div className={styles.pinLabel}>
              <span className={styles.pinDot} style={{ background: 'var(--accent)' }} />
              Solar Panels
            </div>
            <div className={styles.pinValue}>
              {metrics.solarKW.toFixed(0)} <small>kW</small>
            </div>
          </div>
          <div className={styles.pin} style={{ left: '35%', top: '50%' }}>
            <div className={styles.pinLabel}>
              <span className={styles.pinDot} style={{ background: 'var(--accent-2)' }} />
              Inverter
            </div>
            <div className={styles.pinValue}>
              {metrics.inverterKW.toFixed(0)} <small>kW</small>
            </div>
          </div>
          <div className={styles.pin} style={{ left: '35%', top: '75%' }}>
            <div className={styles.pinLabel}>
              <span className={styles.pinDot} style={{ background: 'var(--good)' }} />
              Battery Storage
            </div>
            <div className={styles.pinValue}>
              {metrics.batterySoC.toFixed(0)}% <small>&middot; {metrics.batteryKWh.toFixed(0)} kWh</small>
            </div>
          </div>
          <div className={styles.pin} style={{ left: '63%', top: '50%' }}>
            <div className={styles.pinLabel}>
              <span className={styles.pinDot} style={{ background: 'var(--warning)' }} />
              Community Load
            </div>
            <div className={styles.pinValue}>
              {metrics.loadKW.toFixed(0)} <small>kW</small>
            </div>
          </div>
          <div className={styles.pin} style={{ right: '3%', top: '22%' }}>
            <div className={styles.pinLabel}>
              <span className={styles.pinDot} style={{ background: metrics.generatorActive ? 'var(--warning)' : 'var(--text-muted)' }} />
              Backup Generator
            </div>
            <div className={styles.pinValue}>
              {metrics.generatorKW.toFixed(0)} <small>kW {metrics.generatorActive ? '· active' : '· standby'}</small>
            </div>
          </div>
        </div>
      </div>
    </PanelCard>
  );
}
