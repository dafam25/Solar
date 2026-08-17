import { useCallback, useEffect, useState } from 'react';
import type { ViewName } from '../../types/navigation';
import type { EnergyMetrics } from '../../types/energy';
import styles from './Topbar.module.css';

interface TopbarProps {
  metrics: EnergyMetrics;
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
}

const TABS: Array<{ id: ViewName; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'maintenance', label: 'Maintenance' },
];

function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen();
    }
  }, []);

  return { isFullscreen, toggle };
}

export function Topbar({ metrics, activeView, onNavigate }: TopbarProps) {
  const { isFullscreen, toggle } = useFullscreen();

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
        <p className={styles.sub}>Real-time monitoring &amp; intelligent management system</p>
        <nav className={styles.tabs} aria-label="Dashboard sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={tab.id === activeView ? `${styles.tab} ${styles.tabActive}` : styles.tab}
              onClick={() => onNavigate(tab.id)}
            >
              {tab.label}
            </button>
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

        <div className={styles.iconGroup}>
          <button className={styles.iconBtn} type="button" aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggle}>
            {isFullscreen ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M9 3v4a2 2 0 0 1-2 2H3M21 9h-4a2 2 0 0 1-2-2V3M3 15h4a2 2 0 0 1 2 2v4M15 21v-4a2 2 0 0 1 2-2h4" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M3 9V5a2 2 0 0 1 2-2h4M21 9V5a2 2 0 0 0-2-2h-4M3 15v4a2 2 0 0 0 2 2h4M21 15v4a2 2 0 0 1-2 2h-4" />
              </svg>
            )}
          </button>

          <button className={styles.iconBtn} type="button" aria-label="Notifications">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 3a6 6 0 0 0-6 6v4l-2 4h16l-2-4V9a6 6 0 0 0-6-6Z" />
              <path d="M9.5 20a2.5 2.5 0 0 0 5 0" />
            </svg>
            <span className={styles.ping}>3</span>
          </button>

          <button className={styles.iconBtn} type="button" aria-label="Settings">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1Z" />
            </svg>
          </button>
        </div>

        <div className={styles.profile}>
          <div className={styles.profileText}>
            <div className={styles.profileName}>Admin</div>
            <div className={styles.profileRole}>Super Admin</div>
          </div>
          <div className={styles.avatar}>AD</div>
        </div>
      </div>
    </div>
  );
}
