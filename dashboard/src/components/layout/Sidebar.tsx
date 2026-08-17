import type { ReactElement } from 'react';
import type { ViewName } from '../../types/navigation';
import styles from './Sidebar.module.css';

interface NavItem {
  label: string;
  hint: string;
  icon: ReactElement;
  view?: ViewName;
  badge?: number;
}

function LayoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M12 3a6 6 0 0 0-6 6v4l-2 4h16l-2-4V9a6 6 0 0 0-6-6Z" />
      <path d="M9.5 20a2.5 2.5 0 0 0 5 0" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M6 2h9l5 5v15H6Z" />
      <path d="M15 2v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9M4.6 9a1.7 1.7 0 0 0-.3-1.9M12 3v2M12 19v2" />
    </svg>
  );
}

function GaugeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 13 15.5 9.5M9 13a3 3 0 0 1 3-3" />
      <path d="M5 4.5 6.5 6M19 4.5 17.5 6" />
    </svg>
  );
}

function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7Z" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', hint: 'Overview', icon: <LayoutIcon />, view: 'overview' },
  { label: 'Energy Monitoring', hint: 'Real-time data', icon: <BoltIcon />, view: 'monitoring' },
  { label: 'Performance Analytics', hint: 'Charts & reports', icon: <ClockIcon />, view: 'analytics' },
  { label: 'Equipment Status', hint: 'Devices & health', icon: <GaugeIcon /> },
];

const MANAGE_ITEMS: NavItem[] = [
  { label: 'Alerts & Notifications', hint: 'Active alerts', icon: <BellIcon />, badge: 3 },
  { label: 'Reports & Export', hint: 'Data reports', icon: <ReportIcon /> },
  { label: 'System Settings', hint: 'Configuration', icon: <GearIcon /> },
  { label: 'Maintenance', hint: 'Schedule & logs', icon: <WrenchIcon />, view: 'maintenance' },
];

interface NavRowProps {
  item: NavItem;
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
}

function NavRow({ item, activeView, onNavigate }: NavRowProps) {
  const isActive = item.view !== undefined && item.view === activeView;
  const className = isActive
    ? `${styles.navItem} ${styles.active}`
    : item.view
      ? styles.navItem
      : `${styles.navItem} ${styles.disabled}`;

  const content = (
    <>
      <span className={styles.icon}>{item.icon}</span>
      <span className={styles.label}>
        {item.label}
        <small>{item.hint}</small>
      </span>
      {item.badge ? <span className={styles.badge}>{item.badge}</span> : null}
    </>
  );

  if (!item.view) {
    return <div className={className}>{content}</div>;
  }

  return (
    <button type="button" className={className} onClick={() => onNavigate(item.view!)}>
      {content}
    </button>
  );
}

interface SidebarProps {
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
}

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <aside className={styles.sidebar} aria-label="Primary navigation">
      <div className={styles.brand}>
        <svg className={styles.mark} viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="16" r="8" fill="#f5b83d" />
          <g stroke="#f5b83d" strokeWidth={2} strokeLinecap="round">
            <path d="M20 2v3M20 27v3M6 16h3M31 16h3M9.5 5.5l2 2M28.5 5.5l-2 2" />
          </g>
          <rect x="4" y="26" width="14" height="9" rx="1.5" fill="#38bdf8" />
          <rect x="20" y="26" width="14" height="9" rx="1.5" fill="#2270b0" />
        </svg>
        <div className={styles.wordmark}>
          Solar Energy
          <span>Pilot Project</span>
        </div>
      </div>

      <nav className={styles.menu}>
        <div className={styles.menuLabel}>Monitoring</div>
        {NAV_ITEMS.map((item) => (
          <NavRow key={item.label} item={item} activeView={activeView} onNavigate={onNavigate} />
        ))}
        <div className={styles.menuLabel}>Manage</div>
        {MANAGE_ITEMS.map((item) => (
          <NavRow key={item.label} item={item} activeView={activeView} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className={`${styles.card} ${styles.selector}`}>
        <div className={styles.cardEyebrow}>Pilot Project</div>
        <div className={styles.project}>
          <div className={styles.projectThumb}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2}>
              <path d="M3 11 12 4l9 7" />
              <path d="M5 10v10h14V10" />
            </svg>
          </div>
          <div className={styles.projectText}>
            <div className={styles.projectName}>Maluku Solar Village</div>
            <div className={styles.projectLoc}>Ambon, Maluku</div>
          </div>
          <svg className={styles.chevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <div className={`${styles.card} ${styles.healthCard}`}>
        <div className={styles.cardEyebrow}>
          <span className={styles.dot} />
          System Health
        </div>
        <div className={styles.healthValue}>99%</div>
        <p>All systems running within normal parameters.</p>
      </div>
    </aside>
  );
}
