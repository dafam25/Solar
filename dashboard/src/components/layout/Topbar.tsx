import type { EnergyMetrics } from '../../types/energy';
import styles from './Topbar.module.css';

interface TopbarProps {
  metrics: EnergyMetrics;
}

const TABS = ['Overview', 'Monitoring', 'Analytics', 'Maintenance'];

export function Topbar({ metrics }: TopbarProps) {
  return (
    <div className={styles.topbar}>
      <div className={styles.titleBlock}>
        <div className={styles.titleRow}>
          <h1>Energy Monitoring Dashboard</h1>
          <span className={styles.statusPill}>
            <span className={styles.statusDot} />
            Operational
          </span>
        </div>
        <p className={styles.sub}>
          Maluku Solar Village &middot; Off-grid hybrid &middot; Solar + Battery + Backup Generator
        </p>
        <nav className={styles.tabs} aria-label="Dashboard sections">
          {TABS.map((tab, i) => (
            <span key={tab} className={i === 0 ? `${styles.tab} ${styles.tabActive}` : styles.tab}>
              {tab}
            </span>
          ))}
        </nav>
      </div>

      <div className={styles.right}>
        <div className={styles.chip}>
          <svg className={styles.chipIcon} viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="5" fill="#f5b83d" />
            <g stroke="#f5b83d" strokeWidth={1.8} strokeLinecap="round">
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
            </g>
          </svg>
          <div>
            <div className={styles.chipMain}>{metrics.ambientTemperatureC.toFixed(0)}&deg;C</div>
            <div className={styles.chipSub}>Sunny</div>
          </div>
        </div>

        <div className={styles.clock}>
          <div className={styles.chipMain}>{metrics.clockLabel}</div>
          <div className={styles.chipSub}>Simulated day</div>
        </div>

        <button className={styles.iconBtn} type="button" aria-label="Notifications">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 3a6 6 0 0 0-6 6v4l-2 4h16l-2-4V9a6 6 0 0 0-6-6Z" />
            <path d="M9.5 20a2.5 2.5 0 0 0 5 0" />
          </svg>
          <span className={styles.ping}>3</span>
        </button>

        <div className={styles.avatar}>AD</div>
      </div>
    </div>
  );
}
