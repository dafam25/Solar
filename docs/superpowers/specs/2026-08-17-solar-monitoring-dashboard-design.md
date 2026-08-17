# Solar Monitoring Dashboard — Design Spec

Date: 2026-08-17

## Background

Three mockup images (`e7177ea8-705a-4381-8219-fed2d037edd8.jpg`, `WhatsApp Image 2026-08-17 at 9.49.13 AM.jpeg`, `WhatsApp Image 2026-08-17 at 9.49.13 AM (1).jpeg`) show a "Solar Energy Pilot Project" monitoring UI for **Maluku Solar Village, Ambon** — an off-grid hybrid system (solar + battery + backup generator, 250 kWp / 200 kW inverter / 500 kWh battery / 100 kW generator / 180 kW community load). The three mockups are three views of the same product:

1. **Dashboard Overview** — top-level summary, system schematic, alerts, weather.
2. **Energy Monitoring** — real-time power flow, generation/consumption, battery detail.
3. **Performance Monitoring** — performance ratio, yield, efficiency, loss breakdown, string ranking.

An earlier file, `dashboard.html`, already exists in this folder and condenses all three mockups into a single overview page. This project **redesigns from scratch** as a full 3-page prototype rather than extending that file.

## Purpose

Visual/demo prototype (not a production monitoring app, no real backend/sensor integration). Priority is a convincing, polished, interactive demo — realistic simulated live data, smooth navigation, faithful to the mockups' layout and dark-navy/green-blue visual language.

## Architecture

- Single self-contained file: `solar-dashboard.html` (HTML + CSS + JS inline, no external libraries/CDNs, no build step). Self-contained so it can be opened directly in a browser or published as a Claude Artifact.
- One `.app` shell with a persistent **sidebar** and a **main content** area containing three `<section class="view">` blocks (Overview / Energy Monitoring / Performance Monitoring), toggled via an `active` class (`display:none` otherwise) — no page reloads.
- Topbar (title, subtitle, weather chip, clock, notification bell, avatar) is shared structurally; title/subtitle text swap per active view.
- All charts are hand-built inline SVG (area chart, multi-line chart, donut/ring gauge) with hover tooltips — no charting library.

## Shared Shell

**Sidebar** (present on all 3 views):
- Brand mark + "Solar Energy Pilot Project"
- Nav menu: **Dashboard Overview, Energy Monitoring, Performance Monitoring** — clickable, switch the active view.
- **Equipment Status, Alerts & Notifications, Reports & Export, System Settings/Maintenance** — rendered for visual completeness but inert (no click behavior, no content pages). This is a deliberate scope cut: these menu items have no corresponding mockup.
- Project card: "Maluku Solar Village · Ambon, Maluku"
- System Health card (e.g. "99% · Excellent")

**Central state store**: a single `state` JS object holds all live values (solar kW, inverter kW, battery %, load kW, generator kW, derived performance metrics, virtual clock position). All three views read from this same store, so switching views mid-simulation shows consistent numbers rather than resetting. A `tick()` function advances the virtual clock and re-renders only the currently active view for efficiency.

## Pages

### 1. Dashboard Overview
- KPI strip: Total Capacity, Energy Today, Energy This Month, CO₂ Saved, System Status, weather, clock.
- System Overview panel: schematic diagram (Solar → Inverter → Battery → Community Load / Backup Generator). **Not a photographic hero image** — replaced with an original SVG illustration (village silhouette, panel rooftops, battery containers, coastline) evoking the mockup's setting without reproducing the AI-generated photo asset, which we don't have rights to.
- Energy Generation (daily area chart), Energy Flow (live donut + flow boxes), System Performance (ring gauge + meter list).
- Equipment Status table, Total Energy Summary tiles, Environmental Impact tiles, Recent Alerts list, Weather Forecast row.

### 2. Energy Monitoring
- KPI strip: Total Capacity, Current Power, Today's Energy, This Month, CO₂ Saved, System Status.
- Same schematic hero, annotated with live kW labels.
- Real-Time Energy Flow ring (solar/battery/generator/grid share) + Power Flow node diagram.
- Energy Generation & Energy Consumption charts side by side, Battery Status (ring SoC + voltage/current/health/cycles/temperature), System Performance meter list.
- Equipment table, Energy Summary tiles, Recent Alerts, Weather.

### 3. Performance Monitoring
- KPI strip: Performance Ratio, Specific Yield, System Efficiency, Availability, Capacity Factor, Downtime.
- Performance Overview mini-panel (Installed Capacity / Current Load / Status: Optimal).
- PR trend chart (vs ≥80% target line), Performance Distribution donut (Excellent/Good/Fair/Poor bands), Loss Breakdown donut (Irradiance/Temperature/Soiling/System/Other).
- Energy Performance chart (Actual vs Expected vs Irradiance, 3 series), Specific Yield chart, Capacity Factor gauge, Performance Trend monthly chart (PR% vs Yield%, dual line).
- Performance Metrics Summary tiles, Top Performing Strings (ranked bar list), Recent Performance Alerts, System Health card.

## Live Simulation Model

- **Virtual clock**: one simulated 24h day cycles roughly every 2 minutes of real time. All "today" charts progressively reveal data up to the virtual "now" marker rather than showing a static full day immediately.
- **Solar kW**: bell curve centered on virtual midday, zero at virtual night, small random noise, mild weather-driven attenuation.
- **Inverter kW**: solar × efficiency (~97–99%), capped at 200 kW.
- **Load (community) kW**: baseline + diurnal pattern (morning/evening peaks, night trough) + small random walk.
- **Battery SoC**: increases when solar > load (charging), decreases when load > solar (discharging), clamped 20–100%; voltage/current derived from SoC and charge/discharge direction.
- **Generator**: standby (0 kW) by default; auto-starts briefly if battery SoC drops below a low threshold, demonstrating the off-grid hybrid backup behavior.
- **Performance metrics** (PR%, specific yield, efficiency, capacity factor): derived arithmetically from the same solar/load values, not simulated independently — keeps the three pages numerically consistent with each other.
- **Weather & Recent Alerts**: static, matching mockup content, except one alert may auto-appear when battery SoC crosses the low threshold, as a demonstration of the system reacting live.

All derived values come from one source of truth (`state.solarKW`, `state.loadKW`, etc.) so the three views never contradict each other.

## Testing / Verification

Manual browser verification (no backend, so no automated test suite):
- All three views reachable from the sidebar with no page reload; state stays consistent across switches.
- Charts render correctly at desktop and tablet widths (mockups are desktop-oriented; maintain a reasonable minimum breakpoint).
- Hover tooltips work on every chart type.
- Simulation runs smoothly with no console errors, no memory leaks (interval cleanup), no visible jank.

## Deliverable

1. `solar-dashboard.html` in the project root.
2. Published as a Claude Artifact (private, shareable link) for easy preview.

## Out of Scope

- Real backend, sensor/API integration, authentication.
- Functional pages for Equipment Status, Alerts & Notifications, Reports & Export, System Settings/Maintenance (sidebar entries only).
- Mobile-phone-width responsive layout (desktop/tablet only, matching the mockups).
