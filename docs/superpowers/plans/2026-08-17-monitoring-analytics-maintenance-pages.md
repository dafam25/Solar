# Monitoring / Analytics / Maintenance Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the dashboard's four already-visible nav entries (Overview/Monitoring/Analytics/Maintenance in the Topbar, plus their Sidebar counterparts) into four real, distinct pages inside the existing `dashboard/` React app.

**Architecture:** A single `ViewName` state in `App.tsx` (no router) picks which page renders; `Sidebar` and `Topbar` become controlled by that same state. `DashboardData` gains three new fields (`telemetry`, `trend`, `maintenanceTasks`), all produced by the existing `MockEnergyDataSource` — no second data source.

**Tech Stack:** React 19 + TypeScript + Vite (existing), Recharts (existing, via `AreaTrendChart`), CSS Modules (existing). No new dependencies.

## Global Constraints

- No routing library — view switching is local React state only.
- No second data source — all new data flows through the existing `EnergyDataSource` → `MockEnergyDataSource` → `useDashboardData` pipeline.
- Reuse `PanelCard`, `DashboardGrid`/`GridItem`/`GridStack`, `AreaTrendChart`, `StatTile` rather than building new equivalents.
- `Equipment Status`, `Alerts & Notifications`, `Reports & Export`, `System Settings` sidebar entries stay decorative — do not wire them to a view.
- `npm run lint`, `npx tsc -b`, and `npm run build` must pass with zero errors/warnings after every task.

---

### Task 1: Extract a shared `StatusPill` component

**Files:**
- Create: `dashboard/src/components/common/StatusPill.tsx`
- Create: `dashboard/src/components/common/StatusPill.module.css`
- Modify: `dashboard/src/components/equipment/EquipmentStatusTable.tsx`
- Modify: `dashboard/src/components/equipment/EquipmentStatusTable.module.css`

**Interfaces:**
- Produces: `StatusPill({ tone, label }: { tone: 'good' | 'warning' | 'critical' | 'neutral'; label: string })` — a small colored pill with a dot, used by this task's refactor and by Tasks 4 and 6 later (Monitoring telemetry cards, Maintenance task rows).

- [ ] **Step 1: Create the shared component**

```tsx
// dashboard/src/components/common/StatusPill.tsx
import styles from './StatusPill.module.css';

export type PillTone = 'good' | 'warning' | 'critical' | 'neutral';

interface StatusPillProps {
  tone: PillTone;
  label: string;
}

export function StatusPill({ tone, label }: StatusPillProps) {
  return (
    <span className={`${styles.pill} ${styles[tone]}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}
```

```css
/* dashboard/src/components/common/StatusPill.module.css */
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 9px;
  border-radius: 99px;
  white-space: nowrap;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}

.good {
  background: var(--good-soft);
  color: var(--good);
}

.warning {
  background: var(--warning-soft);
  color: var(--warning);
}

.critical {
  background: var(--critical-soft);
  color: var(--critical);
}

.neutral {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-muted);
}
```

- [ ] **Step 2: Refactor `EquipmentStatusTable` to use it**

In `dashboard/src/components/equipment/EquipmentStatusTable.tsx`, replace the whole file with:

```tsx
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
```

- [ ] **Step 3: Remove the now-duplicated pill CSS from the table's own stylesheet**

In `dashboard/src/components/equipment/EquipmentStatusTable.module.css`, delete these rules (now live in `StatusPill.module.css` instead): `.pill`, `.dot`, `.operational`, `.warning`, `.critical`, `.offline`. Leave `.scroll`, `.table`, `.table thead th`, `.table tbody td`, `.table tbody tr:last-child td`, `.name`, `.num`, `.healthMini`, `.healthTrack`, `.healthFill`, `.healthMini span` untouched.

- [ ] **Step 4: Verify nothing regressed**

Run `cd dashboard && npx tsc -b` — expect no errors. Run `npm run dev`, open the dashboard, confirm the Equipment Status table on the Overview page still shows colored pills exactly as before (green "Operational" pills).

- [ ] **Step 5: Commit**

```bash
cd dashboard
git add src/components/common/StatusPill.tsx src/components/common/StatusPill.module.css src/components/equipment/EquipmentStatusTable.tsx src/components/equipment/EquipmentStatusTable.module.css
git commit -m "Extract shared StatusPill component from EquipmentStatusTable"
```

---

### Task 2: Extend the data layer — telemetry, trend, maintenance tasks

**Files:**
- Modify: `dashboard/src/types/energy.ts`
- Modify: `dashboard/src/data/mockEnergyDataSource.ts`

**Interfaces:**
- Consumes: existing `EnergyMetrics`, `EquipmentItem`, `DashboardData` shapes (unchanged fields).
- Produces: `EquipmentTelemetry`, `TrendPoint`, `MaintenancePriority`, `MaintenanceStatus`, `MaintenanceTask` types; `DashboardData.telemetry: EquipmentTelemetry[]`, `DashboardData.trend: TrendPoint[]`, `DashboardData.maintenanceTasks: MaintenanceTask[]` — consumed by Tasks 4–6.

- [ ] **Step 1: Add the new types**

In `dashboard/src/types/energy.ts`, add after `EnergyHistoryPoint` and before `DashboardData`:

```ts
export interface EquipmentTelemetry {
  equipmentId: string;
  voltage: number;
  current: number;
  temperatureC: number;
  uptimeDays: number;
}

export interface TrendPoint {
  label: string;
  generationKWh: number;
  performanceRatio: number;
  systemEfficiency: number;
}

export type MaintenancePriority = 'low' | 'medium' | 'high';

export type MaintenanceStatus = 'scheduled' | 'overdue' | 'in-progress';

export interface MaintenanceTask {
  id: string;
  equipmentName: string;
  taskType: string;
  dueInDays: number;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
}
```

Then update `DashboardData`:

```ts
export interface DashboardData {
  metrics: EnergyMetrics;
  equipment: EquipmentItem[];
  alerts: AlertItem[];
  weather: WeatherDay[];
  generationHistory: EnergyHistoryPoint[];
  telemetry: EquipmentTelemetry[];
  trend: TrendPoint[];
  maintenanceTasks: MaintenanceTask[];
}
```

- [ ] **Step 2: Add telemetry, trend, and maintenance-task builders to the mock source**

In `dashboard/src/data/mockEnergyDataSource.ts`, update the type-only import at the top to include the three new types:

```ts
import type {
  AlertItem,
  DashboardData,
  EnergyHistoryPoint,
  EnergyMetrics,
  EquipmentItem,
  EquipmentTelemetry,
  MaintenanceTask,
  TrendPoint,
  WeatherDay,
} from '../types/energy';
```

Add this function after `buildEquipment` (which already exists just above `STATIC_WEATHER`):

```ts
function buildTelemetry(metrics: EnergyMetrics): EquipmentTelemetry[] {
  const ambient = metrics.ambientTemperatureC;
  const pvVoltage = 380 + (metrics.solarKW / metrics.totalCapacityKWp) * 40;
  const inverterVoltage = 228 + Math.random() * 4;
  const generatorVoltage = metrics.generatorActive ? 230 : 0;

  return [
    {
      equipmentId: 'pv',
      voltage: pvVoltage,
      current: metrics.solarKW > 0 ? (metrics.solarKW * 1000) / pvVoltage : 0,
      temperatureC: ambient + (metrics.solarKW / metrics.totalCapacityKWp) * 15,
      uptimeDays: 62,
    },
    {
      equipmentId: 'inverter',
      voltage: inverterVoltage,
      current: metrics.inverterKW > 0 ? (metrics.inverterKW * 1000) / inverterVoltage : 0,
      temperatureC: ambient + 8,
      uptimeDays: 62,
    },
    {
      equipmentId: 'battery',
      voltage: metrics.batteryVoltage,
      current: metrics.batteryCurrent,
      temperatureC: metrics.batteryTemperatureC,
      uptimeDays: 62,
    },
    {
      equipmentId: 'charge-controller',
      voltage: metrics.batteryVoltage,
      current: Math.abs(metrics.batteryCurrent) * 0.4,
      temperatureC: ambient + 5,
      uptimeDays: 62,
    },
    {
      equipmentId: 'monitoring',
      voltage: 12,
      current: 0.8,
      temperatureC: ambient + 3,
      uptimeDays: 128,
    },
    {
      equipmentId: 'generator',
      voltage: generatorVoltage,
      current: metrics.generatorActive ? (metrics.generatorKW * 1000) / generatorVoltage : 0,
      temperatureC: metrics.generatorActive ? ambient + 25 : ambient,
      uptimeDays: 4,
    },
  ];
}

function buildTrend(): TrendPoint[] {
  const points: TrendPoint[] = [];
  let pr = 90;
  let eff = 96;
  let gen = 1250;
  for (let day = 1; day <= 30; day++) {
    pr = clamp(pr + (Math.random() * 6 - 3), 78, 97);
    eff = clamp(eff + (Math.random() * 2 - 1), 92, 98);
    gen = clamp(gen + (Math.random() * 160 - 80), 900, 1500);
    points.push({ label: `Day ${day}`, generationKWh: gen, performanceRatio: pr, systemEfficiency: eff });
  }
  return points;
}

const MAINTENANCE_TASKS: MaintenanceTask[] = [
  { id: 'm1', equipmentName: 'Solar Panels (PV)', taskType: 'Panel Cleaning', dueInDays: 3, priority: 'medium', status: 'scheduled' },
  { id: 'm2', equipmentName: 'Inverter', taskType: 'Firmware Update', dueInDays: 7, priority: 'low', status: 'scheduled' },
  { id: 'm3', equipmentName: 'Battery Storage', taskType: 'Cell Inspection', dueInDays: -2, priority: 'high', status: 'overdue' },
  { id: 'm4', equipmentName: 'Charge Controller', taskType: 'Calibration', dueInDays: 14, priority: 'low', status: 'scheduled' },
  { id: 'm5', equipmentName: 'Backup Generator', taskType: 'Filter Replacement', dueInDays: 1, priority: 'high', status: 'in-progress' },
  { id: 'm6', equipmentName: 'Monitoring System', taskType: 'System Inspection', dueInDays: 21, priority: 'low', status: 'scheduled' },
];
```

- [ ] **Step 3: Store the trend once and expose all three fields**

In the `MockEnergyDataSource` class, add a field next to the other private fields (near `private alerts: AlertItem[] = INITIAL_ALERTS;`):

```ts
  private trend: TrendPoint[] = buildTrend();
```

In `buildData()`, update the `return` statement to:

```ts
    return {
      metrics,
      equipment: buildEquipment(metrics),
      alerts: this.alerts,
      weather: STATIC_WEATHER,
      generationHistory: buildGenerationHistory(this.virtualMinutes),
      telemetry: buildTelemetry(metrics),
      trend: this.trend,
      maintenanceTasks: MAINTENANCE_TASKS,
    };
```

- [ ] **Step 4: Verify**

Run `cd dashboard && npx tsc -b` — expect no errors (this confirms every new field is fully typed and nothing consuming `DashboardData` broke, since no existing component destructures these new fields yet). Run `npm run dev`, confirm the Overview page still renders exactly as before (these fields aren't consumed yet, so this is a no-visible-change check).

- [ ] **Step 5: Commit**

```bash
git add src/types/energy.ts src/data/mockEnergyDataSource.ts
git commit -m "Add telemetry, 30-day trend, and maintenance-task data to MockEnergyDataSource"
```

---

### Task 3: Wire view switching with stub pages

**Files:**
- Create: `dashboard/src/types/navigation.ts`
- Create: `dashboard/src/components/monitoring/MonitoringPage.tsx`
- Create: `dashboard/src/components/analytics/AnalyticsPage.tsx`
- Create: `dashboard/src/components/maintenance/MaintenancePage.tsx`
- Modify: `dashboard/src/components/layout/Sidebar.tsx`
- Modify: `dashboard/src/components/layout/Sidebar.module.css`
- Modify: `dashboard/src/components/layout/Topbar.tsx`
- Modify: `dashboard/src/components/layout/Topbar.module.css`
- Modify: `dashboard/src/components/layout/DashboardLayout.tsx`
- Modify: `dashboard/src/App.tsx`

**Interfaces:**
- Produces: `ViewName = 'overview' | 'monitoring' | 'analytics' | 'maintenance'`; `Sidebar({ activeView, onNavigate }: { activeView: ViewName; onNavigate: (view: ViewName) => void })`; `Topbar({ metrics, activeView, onNavigate }: { metrics: EnergyMetrics; activeView: ViewName; onNavigate: (view: ViewName) => void })`; `DashboardLayout({ metrics, activeView, onNavigate, children })`.
- Consumes (from Task 2): `DashboardData.telemetry`, `.trend`, `.maintenanceTasks` (only threaded through as props here; not rendered yet — that's Tasks 4–6).

- [ ] **Step 1: Define the view-name type**

```ts
// dashboard/src/types/navigation.ts
export type ViewName = 'overview' | 'monitoring' | 'analytics' | 'maintenance';
```

- [ ] **Step 2: Create three minimal stub pages**

```tsx
// dashboard/src/components/monitoring/MonitoringPage.tsx
import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface MonitoringPageProps {
  data: DashboardData;
}

export function MonitoringPage({ data }: MonitoringPageProps) {
  return (
    <PanelCard title="Energy Monitoring" subtitle="Live per-device telemetry">
      <p>{data.telemetry.length} devices reporting.</p>
    </PanelCard>
  );
}
```

```tsx
// dashboard/src/components/analytics/AnalyticsPage.tsx
import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface AnalyticsPageProps {
  data: DashboardData;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  return (
    <PanelCard title="Performance Analytics" subtitle="30-day trend">
      <p>{data.trend.length} days of history loaded.</p>
    </PanelCard>
  );
}
```

```tsx
// dashboard/src/components/maintenance/MaintenancePage.tsx
import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';

interface MaintenancePageProps {
  data: DashboardData;
}

export function MaintenancePage({ data }: MaintenancePageProps) {
  return (
    <PanelCard title="Maintenance" subtitle="Upcoming service schedule">
      <p>{data.maintenanceTasks.length} tasks scheduled.</p>
    </PanelCard>
  );
}
```

(These three components' JSX bodies get fully replaced in Tasks 4, 5, and 6 respectively — this task only needs them to exist and compile so navigation has somewhere to go.)

- [ ] **Step 3: Make the sidebar nav items controllable**

Replace `dashboard/src/components/layout/Sidebar.tsx` in full with:

```tsx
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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7ee0ff" strokeWidth={2}>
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
```

- [ ] **Step 4: Make `.navItem` behave correctly as a `<button>`**

In `dashboard/src/components/layout/Sidebar.module.css`, find the existing `.navItem` rule and add three declarations to it (`background: none;`, `width: 100%;`, `text-align: left;`) so it stops inheriting native `<button>` chrome:

```css
.navItem {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 11px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  border: 1px solid transparent;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}
```

(This replaces the existing `.navItem` rule's declaration list — selector and every other existing declaration stay the same, these three plus `cursor: pointer` are additions.) Also find `.disabled` and add `cursor: default;` to it so the four still-inert rows (Equipment Status, Alerts & Notifications, Reports & Export, System Settings) don't show a pointer cursor:

```css
.disabled {
  opacity: 0.45;
  cursor: default;
}
```

- [ ] **Step 5: Make the topbar tabs controllable**

Replace `dashboard/src/components/layout/Topbar.tsx` in full with:

```tsx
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
```

- [ ] **Step 6: Make `.tab` behave correctly as a `<button>`**

In `dashboard/src/components/layout/Topbar.module.css`, find the existing `.tab` rule and add `background: none;`, `border: none;`, `cursor: pointer;`, `font: inherit;`:

```css
.tab {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 6px 14px;
  border-radius: 8px;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}
```

(Selector and the five original declarations stay; the four new ones are additions.)

- [ ] **Step 7: Thread `activeView`/`onNavigate` through the layout**

Replace `dashboard/src/components/layout/DashboardLayout.tsx` in full with:

```tsx
import type { PropsWithChildren } from 'react';
import type { EnergyMetrics } from '../../types/energy';
import type { ViewName } from '../../types/navigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  metrics: EnergyMetrics;
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
}

export function DashboardLayout({ metrics, activeView, onNavigate, children }: PropsWithChildren<DashboardLayoutProps>) {
  return (
    <div className={styles.app}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <Sidebar activeView={activeView} onNavigate={onNavigate} />
      <main className={styles.main} id="main-content">
        <Topbar metrics={metrics} activeView={activeView} onNavigate={onNavigate} />
        {children}
      </main>
    </div>
  );
}
```

- [ ] **Step 8: Own the state and switch pages in `App.tsx`**

Replace `dashboard/src/App.tsx` in full with:

```tsx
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
```

- [ ] **Step 9: Verify end-to-end navigation works**

Run `cd dashboard && npx tsc -b` — expect no errors. Run `npm run dev`, open the dashboard, and click each of the 4 topbar tabs: confirm the main content swaps to the corresponding stub `PanelCard` and the clicked tab gets the active (cyan) styling. Click the sidebar's "Energy Monitoring", "Performance Analytics", and "Maintenance" rows: confirm they navigate to the same three pages and show the matching active sidebar highlight. Click "Dashboard" in the sidebar: confirm it returns to the full Overview page. Confirm the four still-decorative sidebar rows (Equipment Status, Alerts & Notifications, Reports & Export, System Settings) show no pointer cursor and do nothing when clicked.

- [ ] **Step 10: Commit**

```bash
git add src/types/navigation.ts src/components/monitoring/MonitoringPage.tsx src/components/analytics/AnalyticsPage.tsx src/components/maintenance/MaintenancePage.tsx src/components/layout/Sidebar.tsx src/components/layout/Sidebar.module.css src/components/layout/Topbar.tsx src/components/layout/Topbar.module.css src/components/layout/DashboardLayout.tsx src/App.tsx
git commit -m "Wire Topbar tabs and matching Sidebar entries to real page switching"
```

---

### Task 4: Build the Monitoring page

**Files:**
- Create: `dashboard/src/components/monitoring/EquipmentTelemetryCard.tsx`
- Create: `dashboard/src/components/monitoring/EquipmentTelemetryCard.module.css`
- Modify: `dashboard/src/components/monitoring/MonitoringPage.tsx`
- Create: `dashboard/src/components/monitoring/MonitoringPage.module.css`

**Interfaces:**
- Consumes: `EquipmentItem` and `EquipmentTelemetry` (from Task 2), `StatusPill`/`PillTone` (from Task 1).
- Produces: `EquipmentTelemetryCard({ equipment, telemetry }: { equipment: EquipmentItem; telemetry: EquipmentTelemetry })`.

- [ ] **Step 1: Build the telemetry card**

```tsx
// dashboard/src/components/monitoring/EquipmentTelemetryCard.tsx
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
```

```css
/* dashboard/src/components/monitoring/EquipmentTelemetryCard.module.css */
.card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px 16px 14px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.name {
  font-weight: 700;
  font-size: 13.5px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 14px;
  margin-bottom: 14px;
}

.statLabel {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.statValue {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 14px;
  margin-top: 3px;
  font-variant-numeric: tabular-nums;
}

.footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.footerLabel {
  font-size: 10.5px;
  color: var(--text-muted);
}

.healthTrack {
  flex: 1;
  height: 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.healthFill {
  height: 100%;
  border-radius: 4px;
  background: var(--accent);
}

.footerValue {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 2: Assemble the page**

Replace `dashboard/src/components/monitoring/MonitoringPage.tsx` in full with:

```tsx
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
```

```css
/* dashboard/src/components/monitoring/MonitoringPage.module.css */
.header {
  margin-bottom: 18px;
}

.header h2 {
  font-size: 19px;
  font-weight: 700;
}

.header p {
  color: var(--text-secondary);
  font-size: 12.5px;
  margin-top: 4px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

@media (max-width: 1180px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Verify**

Run `npx tsc -b` — expect no errors. In the running dev server, click "Monitoring" in the topbar (or "Energy Monitoring" in the sidebar) and confirm 6 telemetry cards render (Solar Panels, Inverter, Battery Storage, Charge Controller, Monitoring System, Backup Generator), each showing voltage/current/temperature/uptime and a status pill, and that the numbers visibly change over a few seconds (the page is still subscribed to the same live `data`).

- [ ] **Step 4: Commit**

```bash
git add src/components/monitoring/
git commit -m "Build Monitoring page with per-equipment live telemetry cards"
```

---

### Task 5: Build the Analytics page

**Files:**
- Modify: `dashboard/src/components/analytics/AnalyticsPage.tsx`
- Create: `dashboard/src/components/analytics/AnalyticsPage.module.css`

**Interfaces:**
- Consumes: `TrendPoint[]` (from Task 2), `AreaTrendChart`/`ChartPoint` (existing, from `../charts/AreaTrendChart`), `StatTile` (existing, from `../summary/StatTile`), `PanelCard` (existing).

- [ ] **Step 1: Assemble the page**

Replace `dashboard/src/components/analytics/AnalyticsPage.tsx` in full with:

```tsx
import { useMemo } from 'react';
import type { DashboardData } from '../../types/energy';
import { AreaTrendChart } from '../charts/AreaTrendChart';
import { PanelCard } from '../layout/PanelCard';
import { StatTile } from '../summary/StatTile';
import styles from './AnalyticsPage.module.css';

interface AnalyticsPageProps {
  data: DashboardData;
}

export function AnalyticsPage({ data }: AnalyticsPageProps) {
  const { trend } = data;

  const generationData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.generationKWh })), [trend]);
  const prData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.performanceRatio })), [trend]);
  const effData = useMemo(() => trend.map((t) => ({ label: t.label, value: t.systemEfficiency })), [trend]);

  const avgPR = trend.reduce((sum, t) => sum + t.performanceRatio, 0) / trend.length;
  const avgYield = trend.reduce((sum, t) => sum + t.generationKWh, 0) / trend.length;
  const bestDay = trend.reduce((best, t) => (t.generationKWh > best.generationKWh ? t : best), trend[0]);
  const worstDay = trend.reduce((worst, t) => (t.generationKWh < worst.generationKWh ? t : worst), trend[0]);

  return (
    <div>
      <header className={styles.header}>
        <h2>Performance Analytics</h2>
        <p>Trailing 30-day generation and efficiency trend</p>
      </header>

      <div className={styles.summaryRow}>
        <StatTile label="Avg. performance ratio" value={avgPR.toFixed(1)} unit="%" />
        <StatTile label="Avg. daily generation" value={Math.round(avgYield).toLocaleString('en-US')} unit="kWh" />
        <StatTile label="Best day" value={bestDay.label} caption={`${Math.round(bestDay.generationKWh).toLocaleString('en-US')} kWh`} />
        <StatTile label="Lowest day" value={worstDay.label} caption={`${Math.round(worstDay.generationKWh).toLocaleString('en-US')} kWh`} />
      </div>

      <div className={styles.charts}>
        <PanelCard title="Generation" subtitle="Daily total, last 30 days">
          <AreaTrendChart data={generationData} color="var(--accent)" seriesLabel="Generation" unit=" kWh" xTickInterval={4} />
        </PanelCard>
        <PanelCard title="Performance Ratio" subtitle="Daily average, last 30 days">
          <AreaTrendChart data={prData} color="var(--good)" seriesLabel="Performance ratio" unit="%" xTickInterval={4} />
        </PanelCard>
        <PanelCard title="System Efficiency" subtitle="Daily average, last 30 days">
          <AreaTrendChart data={effData} color="#7ee0ff" seriesLabel="System efficiency" unit="%" xTickInterval={4} />
        </PanelCard>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Style the page**

```css
/* dashboard/src/components/analytics/AnalyticsPage.module.css */
.header {
  margin-bottom: 18px;
}

.header h2 {
  font-size: 19px;
  font-weight: 700;
}

.header p {
  color: var(--text-secondary);
  font-size: 12.5px;
  margin-top: 4px;
}

.summaryRow {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}

.charts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

@media (max-width: 1180px) {
  .summaryRow {
    grid-template-columns: repeat(2, 1fr);
  }

  .charts {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .summaryRow {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Verify**

Run `npx tsc -b` — expect no errors. Click "Analytics" (topbar) or "Performance Analytics" (sidebar): confirm 4 summary tiles and 3 charts render with 30 data points each ("Day 1" … "Day 30" on the x-axis), tooltips work on hover, and — critically — reload/re-visit the page a few times within the same session and confirm the trend values **do not change** between visits (same session = same `this.trend` array from Task 2), while the Monitoring/Overview pages' live numbers keep moving.

- [ ] **Step 4: Commit**

```bash
git add src/components/analytics/
git commit -m "Build Analytics page with 30-day trend charts and summary tiles"
```

---

### Task 6: Build the Maintenance page

**Files:**
- Create: `dashboard/src/components/maintenance/MaintenanceTaskRow.tsx`
- Create: `dashboard/src/components/maintenance/MaintenanceTaskRow.module.css`
- Modify: `dashboard/src/components/maintenance/MaintenancePage.tsx`
- Create: `dashboard/src/components/maintenance/MaintenancePage.module.css`

**Interfaces:**
- Consumes: `MaintenanceTask` (from Task 2), `StatusPill`/`PillTone` (from Task 1), `PanelCard` (existing).

- [ ] **Step 1: Build the task row**

```tsx
// dashboard/src/components/maintenance/MaintenanceTaskRow.tsx
import type { MaintenancePriority, MaintenanceStatus, MaintenanceTask } from '../../types/energy';
import { StatusPill, type PillTone } from '../common/StatusPill';
import styles from './MaintenanceTaskRow.module.css';

interface MaintenanceTaskRowProps {
  task: MaintenanceTask;
}

const PRIORITY_TONE: Record<MaintenancePriority, PillTone> = {
  low: 'neutral',
  medium: 'warning',
  high: 'critical',
};

const PRIORITY_LABEL: Record<MaintenancePriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const STATUS_TONE: Record<MaintenanceStatus, PillTone> = {
  scheduled: 'neutral',
  overdue: 'critical',
  'in-progress': 'good',
};

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  scheduled: 'Scheduled',
  overdue: 'Overdue',
  'in-progress': 'In Progress',
};

function dueLabel(dueInDays: number): string {
  if (dueInDays < 0) return `Overdue by ${Math.abs(dueInDays)}d`;
  if (dueInDays === 0) return 'Due today';
  return `Due in ${dueInDays}d`;
}

export function MaintenanceTaskRow({ task }: MaintenanceTaskRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.main}>
        <div className={styles.equipment}>{task.equipmentName}</div>
        <div className={styles.taskType}>{task.taskType}</div>
      </div>
      <div className={styles.due}>{dueLabel(task.dueInDays)}</div>
      <StatusPill tone={PRIORITY_TONE[task.priority]} label={PRIORITY_LABEL[task.priority]} />
      <StatusPill tone={STATUS_TONE[task.status]} label={STATUS_LABEL[task.status]} />
    </div>
  );
}
```

```css
/* dashboard/src/components/maintenance/MaintenanceTaskRow.module.css */
.row {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  align-items: center;
  gap: 16px;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
}

.row:last-child {
  border-bottom: none;
  padding-bottom: 2px;
}

.equipment {
  font-weight: 600;
  font-size: 13px;
}

.taskType {
  color: var(--text-secondary);
  font-size: 11.5px;
  margin-top: 2px;
}

.due {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

@media (max-width: 720px) {
  .row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .due {
    order: 2;
  }
}
```

- [ ] **Step 2: Assemble the page**

Replace `dashboard/src/components/maintenance/MaintenancePage.tsx` in full with:

```tsx
import type { DashboardData } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import { MaintenanceTaskRow } from './MaintenanceTaskRow';
import styles from './MaintenancePage.module.css';

interface MaintenancePageProps {
  data: DashboardData;
}

export function MaintenancePage({ data }: MaintenancePageProps) {
  const tasks = [...data.maintenanceTasks].sort((a, b) => a.dueInDays - b.dueInDays);
  const overdueCount = tasks.filter((t) => t.status === 'overdue').length;

  return (
    <div>
      <header className={styles.header}>
        <h2>Maintenance</h2>
        <p>Upcoming service schedule across all site equipment</p>
      </header>

      <PanelCard
        title="Scheduled Tasks"
        subtitle={overdueCount > 0 ? `${overdueCount} task${overdueCount > 1 ? 's' : ''} overdue` : 'All tasks on schedule'}
      >
        <div className={styles.list}>
          {tasks.map((task) => (
            <MaintenanceTaskRow key={task.id} task={task} />
          ))}
        </div>
      </PanelCard>
    </div>
  );
}
```

```css
/* dashboard/src/components/maintenance/MaintenancePage.module.css */
.header {
  margin-bottom: 18px;
}

.header h2 {
  font-size: 19px;
  font-weight: 700;
}

.header p {
  color: var(--text-secondary);
  font-size: 12.5px;
  margin-top: 4px;
}

.list {
  display: flex;
  flex-direction: column;
}
```

- [ ] **Step 3: Verify**

Run `npx tsc -b` — expect no errors. Click "Maintenance" (topbar or sidebar): confirm 6 task rows render sorted by due date (the overdue Battery Storage task first, since `dueInDays: -2` is the smallest), each showing equipment name, task type, a due-date label, a priority pill, and a status pill, and that the panel subtitle reads "1 task overdue".

- [ ] **Step 4: Commit**

```bash
git add src/components/maintenance/
git commit -m "Build Maintenance page with sorted upcoming-service task list"
```

---

### Task 7: Full verification pass

**Files:** none (verification only).

- [ ] **Step 1: Run the full local gate**

```bash
cd dashboard
npm run lint
npx tsc -b
npm run build
```

All three must exit cleanly with no errors or warnings.

- [ ] **Step 2: Cross-breakpoint visual/functional check**

Start `npm run dev`, then drive it with headless Chromium (Playwright, as used in prior QA passes on this project) at 1920×1080, 1440×900, 1366×768, 768×1024, and 390×844. At each size:
- Click through all 4 topbar tabs and all 4 matching sidebar entries.
- Confirm zero console errors, zero page errors, zero horizontal overflow (`document.body.scrollWidth` vs `document.documentElement.clientWidth`).
- Confirm no element is visually clipped on the new Monitoring, Analytics, and Maintenance pages specifically (the telemetry card grid, the 3-chart Analytics row, and the Maintenance task rows are the new surfaces most likely to break at narrow widths).

- [ ] **Step 3: Fix anything found, then commit**

If Step 2 finds a real bug, fix it and commit with a message describing the fix (matching the style of this project's prior QA-fix commits). If nothing is found, skip the commit — there's nothing to record.

---

## Self-Review Notes

- **Spec coverage:** state-based view switching (Task 3) ✓, `DashboardData` extension with `telemetry`/`trend`/`maintenanceTasks` (Task 2) ✓, Monitoring page — per-device telemetry (Task 4) ✓, Analytics page — 30-day trend + summary tiles (Task 5) ✓, Maintenance page — sorted upcoming-service list (Task 6) ✓, sidebar items mapped to the same 4 views with the other 4 staying decorative (Task 3) ✓, Topbar title/subtitle unchanged across pages (Task 3, `App.tsx` swaps only the body) ✓, verification across the 5 breakpoints (Task 7) ✓.
- **Consistency:** `EquipmentTelemetry.equipmentId` values (`'pv' | 'inverter' | 'battery' | 'charge-controller' | 'monitoring' | 'generator'`) match `EquipmentItem.id` values already produced by `buildEquipment` — Task 4's `Map` lookup by id relies on this and will silently skip any mismatch, so the ids were copied verbatim from the existing `buildEquipment` function rather than retyped. `StatusPill`'s `tone`/`label` props are used identically by `EquipmentStatusTable` (Task 1), `EquipmentTelemetryCard` (Task 4), and `MaintenanceTaskRow` (Task 6).
- **No placeholders:** every step ships complete, runnable code; the Task 3 stub pages are explicitly temporary and each is fully replaced by name in Tasks 4–6, not left as a dangling TODO.
