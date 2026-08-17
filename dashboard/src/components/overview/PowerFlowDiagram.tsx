import type { EnergyMetrics } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import styles from './PowerFlowDiagram.module.css';

interface PowerFlowDiagramProps {
  metrics: EnergyMetrics;
}

function ArrowIcon({ dim }: { dim?: boolean }) {
  return (
    <svg className={dim ? `${styles.arrow} ${styles.arrowDim}` : styles.arrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

export function PowerFlowDiagram({ metrics }: PowerFlowDiagramProps) {
  return (
    <PanelCard title="Power Flow Diagram" subtitle="Live routing across the microgrid">
      <div className={styles.flow}>
        <div className={styles.row}>
          <div className={styles.node}>
            <div className={styles.nodeIcon} style={{ background: 'var(--accent-soft)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2}>
                <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>Solar Array</div>
              <div className={styles.nodeValue} style={{ color: 'var(--accent)' }}>
                {metrics.solarKW.toFixed(0)} kW
              </div>
            </div>
          </div>
          <ArrowIcon />
          <div className={styles.node}>
            <div className={styles.nodeIcon} style={{ background: 'rgba(255,255,255,0.06)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth={2}>
                <rect x={6} y={3} width={12} height={18} rx={2} />
                <path d="M10 8h4M10 12h4M10 16h2" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>Inverter</div>
              <div className={styles.nodeValue}>{metrics.inverterKW.toFixed(0)} kW</div>
            </div>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.node}>
            <div className={styles.nodeIcon} style={{ background: 'var(--good-soft)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--good)" strokeWidth={2}>
                <rect x={4} y={7} width={15} height={11} rx={2} />
                <path d="M19 10h2v5h-2" fill="var(--good)" stroke="none" />
                <path d="M8 12h4" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>Battery ({metrics.batterySoC.toFixed(0)}%)</div>
              <div className={styles.nodeValue} style={{ color: 'var(--good)' }}>
                {metrics.batteryKWh.toFixed(0)} kWh
              </div>
            </div>
          </div>
          <ArrowIcon />
          <div className={`${styles.node} ${styles.nodeCenter}`}>
            <div className={styles.nodeIcon} style={{ background: 'var(--warning-soft)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth={2}>
                <path d="M3 11 12 4l9 7" />
                <path d="M5 10v10h14V10" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>Community Load</div>
              <div className={styles.nodeValue}>{metrics.loadKW.toFixed(0)} kW</div>
            </div>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.node}>
            <div className={styles.nodeIcon} style={{ background: metrics.generatorActive ? 'var(--warning-soft)' : 'rgba(255,255,255,0.06)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={metrics.generatorActive ? 'var(--warning)' : 'var(--text-muted)'} strokeWidth={2}>
                <rect x={3} y={6} width={18} height={12} rx={2} />
                <path d="M7 10v4M11 10l2 4M17 10v4" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>Backup Generator</div>
              <div className={styles.nodeValue} style={{ color: metrics.generatorActive ? 'var(--warning)' : 'var(--text-muted)' }}>
                {metrics.generatorKW.toFixed(0)} kW &middot; {metrics.generatorActive ? 'active' : 'standby'}
              </div>
            </div>
          </div>
          <ArrowIcon dim={!metrics.generatorActive} />
          <div className={styles.node}>
            <div className={styles.nodeIcon} style={{ background: 'rgba(255,255,255,0.06)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth={2}>
                <path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6" />
              </svg>
            </div>
            <div>
              <div className={styles.nodeLabel}>{metrics.generatorCapacityKW} kW capacity</div>
              <div className={styles.nodeValueMuted}>{metrics.generatorActive ? 'Supplying load' : 'Idle'}</div>
            </div>
          </div>
        </div>
      </div>
    </PanelCard>
  );
}
