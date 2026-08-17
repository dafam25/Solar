# Monitoring / Analytics / Maintenance Pages — Design Spec

Date: 2026-08-17

## Background

The React dashboard (`dashboard/`) has a Topbar with four tabs — Overview, Monitoring, Analytics, Maintenance — and a Sidebar with matching nav entries (Energy Monitoring, Performance Analytics, Maintenance). Only Overview is functional; the other three tabs and their sidebar counterparts are decorative (styled but inert). This spec makes them real, distinct pages within the existing single-page app.

## Purpose

Give the dashboard the multi-page structure its own navigation already implies, without adding a routing library or a second data source. Each new page has a clear, non-overlapping focus so it earns its place next to Overview rather than duplicating it.

## Architecture

- **No router added.** A single `type ViewName = 'overview' | 'monitoring' | 'analytics' | 'maintenance'` piece of state lives in `App.tsx` (`useState<ViewName>('overview')`), passed down as `activeView` + `onNavigate: (view: ViewName) => void` to `Topbar` and `Sidebar`. `App.tsx` renders the matching page component based on `activeView`. This mirrors the state-based view switching already proven in this project's earlier vanilla-HTML build — no new dependency, no URL routing.
- **One data source, extended.** `DashboardData` (in `src/types/energy.ts`) gains three new fields, all populated by the existing `MockEnergyDataSource` — no second data source, no new hook. Components consume them the same way they consume `metrics`/`equipment`/`alerts` today: via `useDashboardData(energyDataSource)` in `App.tsx`, passed down as props.
- **Navigation wiring.** `Sidebar`'s `Dashboard`, `Energy Monitoring`, `Performance Analytics`, and `Maintenance` nav items become clickable and map to `overview`, `monitoring`, `analytics`, `maintenance` respectively (the same four views the Topbar tabs open). `Equipment Status`, `Alerts & Notifications`, `Reports & Export`, `System Settings` stay decorative — unchanged from today.

## Data Layer Extension

Three additions to `DashboardData`, all derived from state the simulation already tracks — nothing fabricated from nothing:

```ts
interface EquipmentTelemetry {
  equipmentId: string;   // matches EquipmentItem.id
  voltage: number;       // V
  current: number;       // A
  temperatureC: number;
  uptimeDays: number;
}

interface TrendPoint {
  label: string;           // "Day 1" … "Day 30"
  generationKWh: number;
  performanceRatio: number;  // %
  systemEfficiency: number;  // %
}

interface MaintenanceTask {
  id: string;
  equipmentName: string;
  taskType: string;      // "Inspection" | "Cleaning" | "Firmware Update" | "Filter Replacement" | "Calibration"
  dueInDays: number;      // negative = overdue
  priority: 'low' | 'medium' | 'high';
  status: 'scheduled' | 'overdue' | 'in-progress';
}

interface DashboardData {
  metrics: EnergyMetrics;
  equipment: EquipmentItem[];
  alerts: AlertItem[];
  weather: WeatherDay[];
  generationHistory: EnergyHistoryPoint[];
  telemetry: EquipmentTelemetry[];   // new
  trend: TrendPoint[];               // new
  maintenanceTasks: MaintenanceTask[]; // new
}
```

- **`telemetry`** is recomputed every tick (like `equipment`), one entry per equipment item, derived from the same live numbers already driving the rest of the dashboard: battery telemetry from `batteryVoltage`/`batteryCurrent`/`batteryTemperatureC`; solar/inverter telemetry scaled from `solarKW`/`inverterKW` into plausible DC/AC voltage-current pairs; ambient-linked temperature for the rest. `uptimeDays` is a fixed per-equipment demo constant (equipment doesn't "restart" in this simulation).
- **`trend`** is generated **once**, in the `MockEnergyDataSource` constructor, as a 30-point pseudo-random walk seeded around today's live performance ratio / efficiency — then held constant for the session. Historical data that visibly jumped around every 450ms would read as broken, not live.
- **`maintenanceTasks`** is a fixed list of 6 representative tasks built once in the constructor from the existing equipment names (so it stays consistent with the Equipment Status table), with plausible due dates/priorities. Not tied to the live tick loop — a maintenance schedule is a planning artifact, not a sensor reading.

## Pages

### Monitoring (`src/components/monitoring/MonitoringPage.tsx`)
- Page header (title + one-line description).
- A responsive grid of **equipment telemetry cards** (`EquipmentTelemetryCard`), one per item in `telemetry` joined with its `equipment` entry for name/status/health: shows voltage, current, temperature, uptime, and the existing status pill.
- Below that, the existing `EnergyGenerationCard`/`EnergyConsumptionCard`-style charts are **not** duplicated here — Monitoring's job is per-device granularity that Overview doesn't show, not a re-hash of Overview's system-level charts.

### Analytics (`src/components/analytics/AnalyticsPage.tsx`)
- Page header.
- Three `AreaTrendChart` panels driven by `trend`: Generation (kWh/day), Performance Ratio (%), System Efficiency (%) — reusing the existing chart component and its tooltip, just with 30 daily points instead of 24 hourly ones.
- A small summary tile row above the charts (avg PR over the 30 days, avg yield, best/worst day) computed client-side from `trend` — no new data fields needed for this, it's a `reduce` over what's already there.

### Maintenance (`src/components/maintenance/MaintenancePage.tsx`)
- Page header.
- A **task list** (`MaintenanceTaskList` / `MaintenanceTaskRow`) sorted by `dueInDays` ascending, each row showing equipment name, task type, a due-date label ("Overdue by 3 days" / "Due in 12 days"), a priority pill (low/medium/high — reusing the existing semantic color tokens: good/warning/critical), and a status pill (reusing the equipment status pill styling).
- No separate "equipment health" panel — `equipment[].health` already exists and is visible on Overview/Monitoring; Maintenance's own job (per the approved scope) is the upcoming-service list, not a duplicate health view.

## Navigation Changes

- `Topbar.tsx`: the four tab `<span>`s become buttons; `activeView`/`onNavigate` props added; the currently-active tab gets the existing `.tabActive` styling based on `activeView` instead of being hardcoded to index 0. Title/subtitle above the tabs stay as "Energy Monitoring Dashboard" / "Real-time monitoring & intelligent management system" on every page (matches the existing mockup-derived header; only the tab row and the page body change) — **decision, not left ambiguous:** the per-page components below the header get their own smaller titles instead of an app-wide title swap, keeping the Topbar simple.
- `Sidebar.tsx`: `NAV_ITEMS` entries gain an optional `view: ViewName` field; `Dashboard`/`Energy Monitoring`/`Performance Analytics`/`Maintenance` get one each and become clickable (`onClick={() => onNavigate(item.view)}`), matching the existing `.active` styling logic already used for the (currently hardcoded) Dashboard item.
- `App.tsx`: owns `activeView` state; renders `<Dashboard>` (existing Overview content, unchanged) or one of the three new page components based on `activeView`; passes `activeView`/`onNavigate` to both `Sidebar` and `Topbar`.

## Testing / Verification

Same approach as the rest of this project — no backend, so verification is manual/scripted browser checks, not a unit test suite:
- Click every one of the 4 topbar tabs and every matching sidebar item; confirm the correct page renders and the correct nav element shows the active state.
- Confirm `npm run lint`, `tsc -b`, and `vite build` all pass.
- Headless-Chromium check at the same breakpoints used in prior QA passes (1920×1080, 1440×900, 1366×768, 768×1024, 390×844): zero console errors, zero horizontal overflow, no clipped elements on any of the 3 new pages.
- Confirm the 30-day trend data stays stable across ticks (doesn't visibly jump) while telemetry values do update live.

## Out of Scope

- No routing library, no bookmarkable URLs per page.
- No new charts beyond reusing `AreaTrendChart`/existing status-pill patterns.
- Equipment Status, Alerts & Notifications, Reports & Export, System Settings sidebar entries stay decorative (unchanged from current behavior).
- No backend/API — `telemetry`, `trend`, and `maintenanceTasks` are simulated the same way the rest of `MockEnergyDataSource` is.
