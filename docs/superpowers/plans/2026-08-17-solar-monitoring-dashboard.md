# Solar Monitoring Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `solar-dashboard.html`, a single self-contained file implementing a 3-page (Overview / Energy Monitoring / Performance Monitoring) solar-plant demo dashboard with a shared live-simulation data store, per `docs/superpowers/specs/2026-08-17-solar-monitoring-dashboard-design.md`.

**Architecture:** One HTML file, no build step, no external libraries. A persistent sidebar + topbar shell wraps three `<section class="view">` blocks toggled via JS (no reload). A central `state` object plus a `tick()` loop driven by a virtual 24h clock (~2 real minutes/cycle) feeds every chart/number on all three views through per-view `render*()` functions. All charts are hand-built inline SVG.

**Tech Stack:** Vanilla HTML5, CSS3 (custom properties), vanilla JS (ES5-compatible style, IIFE module pattern, no frameworks).

## Global Constraints

- Single file: `solar-dashboard.html`, no external network requests, no CDNs, no build tooling.
- No charting library — all charts are SVG built by hand-written JS functions.
- Dark navy theme with green (`--accent`) / blue (`--accent-2`) accents, matching the three mockups.
- Desktop/tablet layout only (no phone-width breakpoint required).
- Equipment Status, Alerts & Notifications, Reports & Export, System Settings/Maintenance sidebar entries are inert (no click handler, no content).
- Verification throughout is manual: open the file in a browser and visually/console check — there is no automated test runner for this project.
- Every numeric value shown anywhere in the UI must be traceable to the single `state` object — no page computes its own independent copy of a physical quantity (solar kW, load kW, battery %, etc.).

---

### Task 1: Document scaffold, design tokens, shell, and view switching

**Files:**
- Create: `solar-dashboard.html`

**Interfaces:**
- Produces: CSS custom properties on `:root` (`--bg`, `--bg-2`, `--panel`, `--panel-2`, `--border`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-soft`, `--accent-2`, `--accent-2-soft`, `--good`, `--good-soft`, `--warning`, `--warning-soft`, `--critical`, `--critical-soft`, `--grid-line`, `--font-ui`, `--font-mono`).
- Produces: `.app`, `.sidebar`, `.menu-item[data-view]`, `.main`, `.topbar`, `.view` (with `.view.active`), `.content-grid`, `.panel` + `.span-{1..12}` grid classes.
- Produces: global JS function `switchView(viewName)` that sets `.active` on the matching `.view` and `.menu-item[data-view]`, and updates `#topbarTitle` / `#topbarSubtitle` text from a small `VIEW_META` lookup (`{overview: {title, subtitle}, energy: {...}, performance: {...}}`).

- [ ] **Step 1: Write the HTML skeleton and CSS tokens**

Create `solar-dashboard.html` with `<!DOCTYPE html>`, `<meta charset>`, `<meta viewport>`, `<title>Maluku Solar Village — Solar Energy Pilot Project</title>`, and a `<style>` block defining the `:root` custom properties listed above (copy the palette from the existing `dashboard.html:8-40` in this same folder — it already matches the mockups' dark navy/green look — as literal starting values, e.g. `--bg:#060f1d; --accent:#22d3a5; --accent-2:#38bdf8; --good:#2ecc71; --warning:#f5b83d; --critical:#ef5252;`).

Add base rules: `*{box-sizing:border-box}`, `body{background:var(--bg); color:var(--text-primary); font-family:var(--font-ui); font-size:14px}`, `.app{display:grid; grid-template-columns:264px 1fr; min-height:100vh}`.

- [ ] **Step 2: Build the sidebar markup**

Inside `<body><div class="app">`, add `<aside class="sidebar">` containing:
- `.brand` block: small inline SVG mark + text "SOLAR ENERGY" / "Pilot Project".
- `<nav class="menu">` with 7 `.menu-item` rows. The first three get `data-view="overview"`, `data-view="energy"`, `data-view="performance"` respectively and a `tabindex="0"` + `role="button"`; label text "Dashboard Overview", "Energy Monitoring", "Performance Monitoring". The remaining four (`Equipment Status`, `Alerts & Notifications` with a small badge showing `3`, `Reports & Export`, `System Settings`) get no `data-view` attribute and a `.disabled` class (styled at ~50% opacity, `cursor:default`, no hover state).
- `.sidebar-card.project-card`: "Maluku Solar Village" / "Ambon, Maluku".
- `.sidebar-card.health-card`: "System Health" eyebrow, big `99%` value, "Excellent" caption text "All systems running within normal parameters."

- [ ] **Step 3: Build the topbar and three empty view containers**

Inside `<div class="app">`, add `<main class="main">` containing:
- `.topbar` with `<h1 id="topbarTitle">` and `<p id="topbarSubtitle">`, plus a right-hand cluster: weather chip (`<span id="weatherTemp">`, `<span id="weatherCond">`), clock chip (`<span id="clockTime">`, `<span id="clockDate">`), a notification bell button with a badge, and an avatar circle with initials "AD".
- Three `<section class="view" id="view-overview" data-view="overview">`, `id="view-energy" data-view="energy"`, `id="view-performance" data-view="performance"`, each currently just containing an `<h2>` placeholder text (`"Overview view"`, etc. — these get replaced with real content in Tasks 4-6). Only `view-overview` starts with the `active` class.

- [ ] **Step 4: Write `switchView()` and wire up nav clicks**

In a `<script>` block before `</body>`, write:

```js
(function () {
  "use strict";

  var VIEW_META = {
    overview: { title: "Real-Time Monitoring Dashboard", subtitle: "Maluku Solar Village · Off-grid hybrid · Solar + Battery + Backup Generator" },
    energy: { title: "Energy Monitoring Dashboard", subtitle: "Real-time monitoring & intelligent management system" },
    performance: { title: "Performance Monitoring Dashboard", subtitle: "Real-time performance analysis & optimization" }
  };

  function switchView(viewName) {
    var views = document.querySelectorAll(".view");
    for (var i = 0; i < views.length; i++) {
      views[i].classList.toggle("active", views[i].dataset.view === viewName);
    }
    var items = document.querySelectorAll(".menu-item[data-view]");
    for (var j = 0; j < items.length; j++) {
      items[j].classList.toggle("active", items[j].dataset.view === viewName);
    }
    document.getElementById("topbarTitle").textContent = VIEW_META[viewName].title;
    document.getElementById("topbarSubtitle").textContent = VIEW_META[viewName].subtitle;
  }

  document.querySelectorAll(".menu-item[data-view]").forEach(function (item) {
    item.addEventListener("click", function () { switchView(item.dataset.view); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); switchView(item.dataset.view); }
    });
  });

  window.__dashboard = window.__dashboard || {};
  window.__dashboard.switchView = switchView;
})();
```

- [ ] **Step 5: Verify in browser**

Open `solar-dashboard.html` directly in a browser (double-click or drag into a browser window). Confirm: sidebar renders with 7 items, first 3 look clickable and the other 4 look visually disabled; clicking each of the first 3 swaps the visible `<section>` and updates the topbar title/subtitle text; no console errors.

- [ ] **Step 6: Commit**

```bash
git add solar-dashboard.html
git commit -m "Add dashboard shell, design tokens, and view switching"
```

---

### Task 2: Central state store and virtual-clock simulation engine

**Files:**
- Modify: `solar-dashboard.html` (extend the `<script>` block from Task 1)

**Interfaces:**
- Consumes: nothing new from Task 1 beyond the existing IIFE structure.
- Produces: `window.__dashboard.state` object with shape:
  ```js
  {
    virtualMinutes: Number,       // 0-1439, minutes since virtual midnight
    solarKW: Number,              // 0-250
    inverterKW: Number,           // 0-200
    loadKW: Number,               // community load, ~120-220
    batterySoC: Number,           // 20-100 (%)
    batteryKWh: Number,           // derived: batterySoC/100 * 500
    batteryVoltage: Number,
    batteryCurrent: Number,       // negative = charging, positive = discharging
    generatorKW: Number,          // 0 or ~100 when active
    generatorActive: Boolean,
    performanceRatio: Number,     // 0-100 (%)
    specificYield: Number,        // kWh/kWp so far today
    systemEfficiency: Number,     // 0-100 (%)
    capacityFactor: Number,       // 0-100 (%)
    todayEnergyKWh: Number,       // running integral of inverterKW over the virtual day
    alerts: Array                 // starts as the 3 static mockup alerts; low-battery event unshifts a 4th
  }
  ```
- Produces: `window.__dashboard.subscribe(viewName, renderFn)` — registers a render function to be called on every tick when `viewName` is the active view.
- Produces: `window.__dashboard.startSimulation()` — begins the `setInterval` loop (call once at the bottom of the script).

- [ ] **Step 1: Write the state object and pure formula functions**

Add to the IIFE, after the view-switching code:

```js
var state = {
  virtualMinutes: 9 * 60,
  solarKW: 0, inverterKW: 0, loadKW: 150,
  batterySoC: 72, batteryKWh: 360, batteryVoltage: 51.2, batteryCurrent: 0,
  generatorKW: 0, generatorActive: false,
  performanceRatio: 90, specificYield: 0, systemEfficiency: 96, capacityFactor: 18,
  todayEnergyKWh: 0,
  alerts: [
    { time: "10:25", level: "critical", title: "High Battery Temperature", detail: "Battery Room" },
    { time: "09:15", level: "info", title: "Load Increased", detail: "Community Zone 2" },
    { time: "08:30", level: "info", title: "System Check Reminder", detail: "Maintenance" }
  ]
};

var CAPACITY_KWP = 250, INVERTER_MAX_KW = 200, BATTERY_MAX_KWH = 500, LOW_SOC_THRESHOLD = 25;

function solarCurve(minutes) {
  var hours = minutes / 60;
  if (hours < 6 || hours > 18.5) return 0;
  var t = (hours - 6) / (18.5 - 6); // 0..1 across daylight
  var bell = Math.sin(t * Math.PI);
  return Math.max(0, CAPACITY_KWP * Math.pow(bell, 1.4) * (0.94 + Math.random() * 0.08));
}

function loadCurve(minutes) {
  var hours = minutes / 60;
  var morning = 40 * Math.exp(-Math.pow(hours - 7, 2) / 4);
  var evening = 60 * Math.exp(-Math.pow(hours - 19, 2) / 6);
  var base = 130;
  return base + morning + evening + (Math.random() * 10 - 5);
}

function advanceVirtualClock(realMsElapsed) {
  var VIRTUAL_DAY_MS = 2 * 60 * 1000; // one simulated day per 2 real minutes
  var minutesPerMs = 1440 / VIRTUAL_DAY_MS;
  state.virtualMinutes = (state.virtualMinutes + realMsElapsed * minutesPerMs) % 1440;
}

function tick(realMsElapsed) {
  advanceVirtualClock(realMsElapsed);
  state.solarKW = solarCurve(state.virtualMinutes);
  state.inverterKW = Math.min(INVERTER_MAX_KW, state.solarKW * 0.97);
  state.loadKW = loadCurve(state.virtualMinutes);

  var netKW = state.inverterKW - state.loadKW;
  var socDeltaPerTick = (netKW / BATTERY_MAX_KWH) * 100 * 0.05;
  state.batterySoC = Math.max(20, Math.min(100, state.batterySoC + socDeltaPerTick));
  state.batteryKWh = (state.batterySoC / 100) * BATTERY_MAX_KWH;
  state.batteryVoltage = 48 + (state.batterySoC / 100) * 6;
  state.batteryCurrent = -(netKW / state.batteryVoltage) * 10;

  state.generatorActive = state.batterySoC <= LOW_SOC_THRESHOLD;
  state.generatorKW = state.generatorActive ? 100 : 0;
  if (state.generatorActive && !state._generatorAlertFired) {
    state.alerts.unshift({ time: currentClockLabel(), level: "warning", title: "Backup Generator Started", detail: "Battery SoC below 25%" });
    state._generatorAlertFired = true;
  }
  if (!state.generatorActive) state._generatorAlertFired = false;

  state.performanceRatio = state.solarKW > 5
    ? Math.max(60, Math.min(98, 92 + (Math.random() * 6 - 3)))
    : state.performanceRatio;
  state.specificYield = (state.todayEnergyKWh) / CAPACITY_KWP;
  state.systemEfficiency = Math.round((state.inverterKW / Math.max(state.solarKW, 0.001)) * 100 * 10) / 10 || 96;
  state.capacityFactor = (state.inverterKW / CAPACITY_KWP) * 100;
  state.todayEnergyKWh += state.inverterKW * (realMsElapsed / 3600000);
}

function currentClockLabel() {
  var h = Math.floor(state.virtualMinutes / 60), m = Math.floor(state.virtualMinutes % 60);
  var period = h < 12 ? "AM" : "PM";
  var h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ":" + (m < 10 ? "0" : "") + m + " " + period;
}
```

- [ ] **Step 2: Write the subscribe/render dispatch and start the loop**

```js
var subscribers = {}; // viewName -> [renderFn, ...]
function subscribe(viewName, renderFn) {
  subscribers[viewName] = subscribers[viewName] || [];
  subscribers[viewName].push(renderFn);
}
function activeViewName() {
  var el = document.querySelector(".view.active");
  return el ? el.dataset.view : "overview";
}
function renderActiveView() {
  var name = activeViewName();
  (subscribers[name] || []).forEach(function (fn) { fn(state); });
  document.getElementById("clockTime").textContent = currentClockLabel();
}

var lastTickTime = null;
function loop(ts) {
  if (lastTickTime === null) lastTickTime = ts;
  var elapsed = ts - lastTickTime;
  lastTickTime = ts;
  tick(elapsed);
  renderActiveView();
  requestAnimationFrame(loop);
}
function startSimulation() { requestAnimationFrame(loop); }

window.__dashboard.state = state;
window.__dashboard.subscribe = subscribe;
window.__dashboard.startSimulation = startSimulation;

// Re-render immediately (not just on tick) whenever the user switches views,
// so the newly active view isn't blank until the next animation frame.
var originalSwitchView = window.__dashboard.switchView;
window.__dashboard.switchView = function (viewName) {
  originalSwitchView(viewName);
  renderActiveView();
};

startSimulation();
```

Note: this replaces the naive `switchView` wiring — re-run Step 4 of Task 1's click handlers to call `window.__dashboard.switchView(...)` instead of the bare local `switchView(...)`, so the wrapper (with the extra render) is what actually runs.

- [ ] **Step 3: Temporary console verification**

Temporarily add `console.log(state.virtualMinutes.toFixed(0), state.solarKW.toFixed(1), state.loadKW.toFixed(1), state.batterySoC.toFixed(1));` inside `renderActiveView`. Open the file in a browser, watch the console for ~20 seconds: confirm `virtualMinutes` climbs, `solarKW` is 0 at night-range values and rises/falls smoothly through the day, `batterySoC` trends up while `solarKW > loadKW` and down otherwise, values stay within their documented bounds. Then delete the `console.log` line.

- [ ] **Step 4: Commit**

```bash
git add solar-dashboard.html
git commit -m "Add central state store and virtual-clock simulation engine"
```

---

### Task 3: Reusable inline-SVG chart engine

**Files:**
- Modify: `solar-dashboard.html`

**Interfaces:**
- Consumes: nothing from state directly — pure rendering functions that take plain data.
- Produces (attached to `window.__dashboard.charts`):
  - `buildAreaChart(container, opts)` — `opts: { data: Number[], labels: String[], maxY: Number, color: String, unit?: String, reference?: Number[], xEvery?: Number, ariaLabel?: String }`. Renders a smoothed area/line chart with hover tooltip and a peak marker.
  - `buildMultiLineChart(container, opts)` — `opts: { series: [{ data: Number[], color: String, label: String }], labels: String[], maxY: Number, unit?: String, xEvery?: Number, ariaLabel?: String }`. Renders 2+ lines sharing one Y axis, with hover tooltip showing all series values at that X.
  - `buildDonut(container, opts)` — `opts: { segments: [{ value: Number, color: String, label: String }], centerLabel: String, centerSub?: String }`. Renders a ring chart with a centered label and returns nothing (mutates `container`); caller renders the legend separately from the same `segments` array.
  - `buildRingGauge(container, opts)` — `opts: { value: Number, max: Number, color: String, label: String, sublabel?: String }`. Renders a single-value radial gauge (like "92% Performance Ratio").
  - Each function replaces `container.innerHTML` on every call, so callers can re-invoke on every render tick with fresh data.

- [ ] **Step 1: Write `buildAreaChart` and `buildMultiLineChart`**

Port the existing, already-working implementations from `dashboard.html:596-689` (`buildAreaChart`) and `dashboard.html:691-` (`buildMultiLineChart`) in this same project folder into the new file's script block verbatim, adjusted only to attach to `window.__dashboard.charts` instead of being page-local. These already include gridlines, smoothed paths via Catmull-Rom (`smoothPath`), a gradient-filled area, a peak marker, and a mousemove-driven tooltip — reuse them as-is rather than rewriting, since they were already visually verified against these same mockups.

- [ ] **Step 2: Write `buildDonut`**

```js
function buildDonut(container, opts) {
  var size = 120, stroke = 16, r = (size - stroke) / 2, cx = size / 2, cy = size / 2;
  var circumference = 2 * Math.PI * r;
  var total = opts.segments.reduce(function (s, seg) { return s + seg.value; }, 0);
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 " + size + " " + size);
  var offset = 0;
  opts.segments.forEach(function (seg) {
    var frac = total > 0 ? seg.value / total : 0;
    var dash = frac * circumference;
    var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", cx); circle.setAttribute("cy", cy); circle.setAttribute("r", r);
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", seg.color);
    circle.setAttribute("stroke-width", stroke);
    circle.setAttribute("stroke-dasharray", dash + " " + (circumference - dash));
    circle.setAttribute("stroke-dashoffset", -offset);
    circle.setAttribute("transform", "rotate(-90 " + cx + " " + cy + ")");
    circle.setAttribute("stroke-linecap", total > 0 && frac < 0.999 ? "butt" : "round");
    svg.appendChild(circle);
    offset += dash;
  });
  var label = document.createElementNS("http://www.w3.org/2000/svg", "text");
  label.setAttribute("x", cx); label.setAttribute("y", cy - 2);
  label.setAttribute("text-anchor", "middle"); label.setAttribute("font-size", "18"); label.setAttribute("font-weight", "700");
  label.setAttribute("fill", "var(--text-primary)");
  label.textContent = opts.centerLabel;
  svg.appendChild(label);
  if (opts.centerSub) {
    var sub = document.createElementNS("http://www.w3.org/2000/svg", "text");
    sub.setAttribute("x", cx); sub.setAttribute("y", cy + 16);
    sub.setAttribute("text-anchor", "middle"); sub.setAttribute("font-size", "9.5");
    sub.setAttribute("fill", "var(--text-muted)");
    sub.textContent = opts.centerSub;
    svg.appendChild(sub);
  }
  container.innerHTML = "";
  container.appendChild(svg);
}
```

- [ ] **Step 3: Write `buildRingGauge`**

```js
function buildRingGauge(container, opts) {
  buildDonut(container, {
    segments: [
      { value: opts.value, color: opts.color },
      { value: Math.max(0, opts.max - opts.value), color: "rgba(255,255,255,0.08)" }
    ],
    centerLabel: Math.round(opts.value) + "%",
    centerSub: opts.sublabel || opts.label
  });
}

window.__dashboard.charts = { buildAreaChart: buildAreaChart, buildMultiLineChart: buildMultiLineChart, buildDonut: buildDonut, buildRingGauge: buildRingGauge };
```

- [ ] **Step 4: Verify with a throwaway smoke test**

Temporarily add, right after `startSimulation();`:
```js
buildRingGauge(document.getElementById("view-overview"), { value: 92, max: 100, color: "var(--accent)", label: "Performance Ratio" });
```
Open in browser, confirm a green ring gauge showing "92%" appears inside the overview section. Delete this temporary line afterward.

- [ ] **Step 5: Commit**

```bash
git add solar-dashboard.html
git commit -m "Add reusable inline-SVG chart engine (area, multi-line, donut, ring gauge)"
```

---

### Task 4: Dashboard Overview page

**Files:**
- Modify: `solar-dashboard.html` (replace `#view-overview` placeholder content; add a `renderOverview(state)` function; call `subscribe("overview", renderOverview)`)

**Interfaces:**
- Consumes: `state` fields `solarKW, inverterKW, loadKW, batterySoC, batteryKWh, generatorKW, generatorActive, performanceRatio, todayEnergyKWh, alerts`; `window.__dashboard.charts.*`.
- Produces: `renderOverview(state)`, registered via `subscribe("overview", renderOverview)`.

- [ ] **Step 1: Build the static markup inside `#view-overview`**

Replace the placeholder with, in this exact order, matching mockup image 1 (`e7177ea8-705a-4381-8219-fed2d037edd8.jpg`):
1. KPI strip (`.kpi-strip`): 6 tiles — Total Capacity (`250 kWp`, static), Energy Today (`id="kpiEnergyToday"`), Energy This Month (`32,568 kWh`, static demo figure), CO₂ Saved (`18.7 Ton`, static), System Status (`Operational`, static dot), plus the weather/clock already in the topbar (do not duplicate).
2. `.panel.span-8` "System Overview": an inline SVG illustration (simple flat-style village scene — palm-leaf-green rooftop rectangles with a blue solar-panel grid pattern on 3-4 house shapes, a light-blue sea band across the bottom third, 2-3 palm tree silhouettes, a battery-container block with small window lights) sized `viewBox="0 0 800 320"`, plus below it a horizontal flow strip: Solar Panels → Inverter → Battery Storage → Community Load / Backup Generator, each as a small icon+label+`id`'d value span (`id="ovSolarVal"`, `id="ovInverterVal"`, `id="ovBatteryVal"`, `id="ovLoadVal"`, `id="ovGenVal"`).
3. `.panel.span-4` "System Performance": `<div id="ovPerfRing">` (ring gauge target) plus a meter-list with 3 meters — Specific yield, System efficiency, Capacity factor — each with an `id`'d value span and an `id`'d fill bar.
4. `.panel.span-4` "Energy Generation (Daily)": `<div id="ovGenChart">` chart container.
5. `.panel.span-6` "Energy Flow (Live)": `<div id="ovFlowDonut">` donut container + `<div id="ovFlowLegend">` legend list.
6. `.panel.span-7` "Equipment Status": a `<table>` with header `Equipment / Status / Power / Health` and `<tbody id="ovEqTable">`.
7. `.panel.span-5` "Total Energy Summary" + "Environmental Impact": tile grid with Today/This week/This month/Since commissioning (first three bound to `id`s, last two static demo figures), and CO₂ saved / Trees planted / Homes powered / Fossil fuel saved (static demo figures matching the mockup: `18.7 Ton`, `213`, `85`, `7,890 L`).
8. `.panel.span-7` "Recent Alerts": `<div id="ovAlertList">`.
9. `.panel.span-5` "Weather Forecast": a static 4-day row (Sun/Mon/Tue/Wed, `30°C Sunny / 29°C Partly Cloudy / 28°C Light Rain / 31°C Sunny`, copied from the mockup — weather is out of simulation scope per the spec).

- [ ] **Step 2: Write `renderOverview(state)`**

```js
function renderOverview(state) {
  document.getElementById("kpiEnergyToday").textContent = Math.round(state.todayEnergyKWh).toLocaleString("en-US") + " kWh";
  document.getElementById("ovSolarVal").textContent = state.solarKW.toFixed(0) + " kW";
  document.getElementById("ovInverterVal").textContent = state.inverterKW.toFixed(0) + " kW";
  document.getElementById("ovBatteryVal").textContent = state.batterySoC.toFixed(0) + "% · " + state.batteryKWh.toFixed(0) + " kWh";
  document.getElementById("ovLoadVal").textContent = state.loadKW.toFixed(0) + " kW";
  document.getElementById("ovGenVal").textContent = state.generatorActive ? state.generatorKW.toFixed(0) + " kW · active" : "0 kW · standby";

  window.__dashboard.charts.buildRingGauge(document.getElementById("ovPerfRing"), { value: state.performanceRatio, max: 100, color: "var(--accent)", label: "Performance ratio" });

  var eqRows = [
    ["Solar Panels (PV)", "Operational", state.solarKW.toFixed(0) + " kW", "98%"],
    ["Inverter", "Operational", state.inverterKW.toFixed(0) + " kW", "97%"],
    ["Battery Storage", "Operational", state.batteryKWh.toFixed(0) + " kWh", "95%"],
    ["Charge Controller", "Operational", "50 kW", "96%"],
    ["Monitoring System", "Operational", "10 kW", "99%"]
  ];
  document.getElementById("ovEqTable").innerHTML = eqRows.map(function (r) {
    return "<tr><td>" + r[0] + "</td><td class=\"status-ok\">" + r[1] + "</td><td class=\"num\">" + r[2] + "</td><td>" + r[3] + "</td></tr>";
  }).join("");

  document.getElementById("ovAlertList").innerHTML = state.alerts.slice(0, 3).map(function (a) {
    return "<div class=\"alert alert-" + a.level + "\"><span class=\"a-time\">" + a.time + "</span><div><div class=\"a-title\">" + a.title + "</div><div class=\"a-detail\">" + a.detail + "</div></div></div>";
  }).join("");
}

window.__dashboard.subscribe("overview", renderOverview);
```

Note the daily generation chart (`ovGenChart`) and flow donut (`ovFlowDonut`/`ovFlowLegend`) are populated by the shared helpers written in Task 7 Step 1 (see below) since Energy Monitoring needs the identical generation chart — write that shared helper now if it doesn't exist yet, or reuse it once Task 5 defines it. For this task, it is acceptable to call `window.__dashboard.charts.buildAreaChart` directly here with a locally-built "today so far" series (see Step 3).

- [ ] **Step 3: Populate the daily generation chart and flow donut**

Add to `renderOverview`, before the closing brace:

```js
  var hourLabels = []; for (var h = 0; h < 24; h++) hourLabels.push((h < 10 ? "0" : "") + h + ":00");
  var solarSeries = hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? solarCurve(h * 60) : 0; });
  window.__dashboard.charts.buildAreaChart(document.getElementById("ovGenChart"), {
    data: solarSeries, labels: hourLabels, maxY: 260, color: "var(--accent)", unit: " kWh", xEvery: 4, ariaLabel: "Energy generation today"
  });

  var totalFlow = state.loadKW + Math.max(0, -state.batteryCurrent === 0 ? 0 : 0);
  window.__dashboard.charts.buildDonut(document.getElementById("ovFlowDonut"), {
    segments: [
      { value: state.inverterKW, color: "var(--accent)", label: "Solar" },
      { value: state.generatorKW, color: "var(--text-muted)", label: "Generator" }
    ],
    centerLabel: state.loadKW.toFixed(0) + " kW", centerSub: "Total load"
  });
  document.getElementById("ovFlowLegend").innerHTML =
    "<div><span class=\"sw\" style=\"background:var(--accent)\"></span>Solar " + state.inverterKW.toFixed(0) + " kW</div>" +
    "<div><span class=\"sw\" style=\"background:var(--text-muted)\"></span>Generator " + state.generatorKW.toFixed(0) + " kW</div>";
```

(This duplicates `solarCurve` usage rather than `loadCurve`/`state` history because the state store only keeps the *current* instantaneous values, not a full-day history array — recomputing the deterministic-except-noise `solarCurve(h*60)` for past hours is intentional and matches the "todayEnergyKWh" running total's spirit; the noise term means the chart will jitter slightly between ticks, which reads as "live" rather than static.)

- [ ] **Step 4: Verify in browser**

Open the file, land on Dashboard Overview (default view). Confirm: all 6 KPI tiles show numbers, the village illustration renders without visual glitches, the flow strip values update every couple of seconds, the performance ring shows a percentage, the generation chart shows a growing curve as virtual time advances, equipment table has 5 rows, alerts list shows 3 entries, weather row shows 4 days. No console errors.

- [ ] **Step 5: Commit**

```bash
git add solar-dashboard.html
git commit -m "Implement Dashboard Overview page"
```

---

### Task 5: Energy Monitoring page

**Files:**
- Modify: `solar-dashboard.html` (replace `#view-energy` placeholder; add `renderEnergyMonitoring(state)`; `subscribe("energy", renderEnergyMonitoring)`)

**Interfaces:**
- Consumes: same `state` fields as Task 4 plus `batteryVoltage, batteryCurrent`.
- Produces: `renderEnergyMonitoring(state)`.

- [ ] **Step 1: Build the static markup inside `#view-energy`**

Matching mockup image 2 (`WhatsApp Image 2026-08-17 at 9.49.13 AM.jpeg`), in order:
1. KPI strip: Total Capacity (`250 kWp`, static), Current Power (`id="emCurrentPower"`), Today's Energy (`id="emTodayEnergy"`), This Month (`32,568 kWh`, static), CO₂ Saved (`18.7 Ton`, static), System Status (static "Operational").
2. `.panel.span-8` hero: same village SVG illustration as Task 4 (extract it into a shared `<template id="villageIllustration">` in Task 4 and clone it here via `document.importNode`, rather than duplicating the SVG markup — avoids the two copies drifting apart), with 4 floating label chips positioned over it via absolute-positioned `<div>`s: Solar Panels (`id="emSolarChip"`), Inverter (`id="emInverterChip"`), Battery Storage (`id="emBatteryChip"`), Backup Generator (`id="emGenChip"`).
3. `.panel.span-4` "Real-Time Energy Flow": `<div id="emFlowDonut">` + `<div id="emFlowLegend">` (segments: Solar / Battery / Generator / Grid — Grid is always 0 in this off-grid system, include it anyway to match the mockup, styled muted).
4. `.panel.span-4` "Energy Generation (Daily)": `<div id="emGenChart">`.
5. `.panel.span-4` "Energy Consumption (Daily)": `<div id="emConChart">`.
6. `.panel.span-4` "Battery Status": ring (`<div id="emBattRing">`) + stat grid (Voltage `id="emBattVoltage"`, Current `id="emBattCurrent"`, Health static `95%`, Cycles static `245`, Temp static `28°C`, Capacity static `500 kWh`).
7. `.panel.span-7` "Equipment Status" table `<tbody id="emEqTable">` (same 5 rows shape as Task 4 — reuse the row-building logic by extracting it into a shared `buildEquipmentRows(state)` function during this task and calling it from both `renderOverview` and `renderEnergyMonitoring`).
8. `.panel.span-5` "Energy Summary" tiles (same shape as Task 4's summary tiles — reuse via a shared `energySummaryTilesHTML(state)` function).
9. `.panel.span-7` "Recent Alerts" `<div id="emAlertList">`, `.panel.span-5` "Weather Forecast" (identical static 4-day row markup to Task 4 — extract into a shared `<template id="weatherRowTemplate">` cloned by both pages).

- [ ] **Step 2: Write `renderEnergyMonitoring(state)`**

```js
function renderEnergyMonitoring(state) {
  document.getElementById("emCurrentPower").textContent = state.inverterKW.toFixed(0) + " kW";
  document.getElementById("emTodayEnergy").textContent = Math.round(state.todayEnergyKWh).toLocaleString("en-US") + " kWh";
  document.getElementById("emSolarChip").textContent = "Solar Panels " + state.solarKW.toFixed(0) + " kW";
  document.getElementById("emInverterChip").textContent = "Inverter " + state.inverterKW.toFixed(0) + " kW";
  document.getElementById("emBatteryChip").textContent = "Battery " + state.batterySoC.toFixed(0) + "%";
  document.getElementById("emGenChip").textContent = state.generatorActive ? "Generator " + state.generatorKW.toFixed(0) + " kW" : "Generator standby";

  window.__dashboard.charts.buildDonut(document.getElementById("emFlowDonut"), {
    segments: [
      { value: state.inverterKW, color: "var(--accent)" },
      { value: Math.max(0, -state.batteryCurrent) * state.batteryVoltage / 10, color: "var(--accent-2)" },
      { value: state.generatorKW, color: "var(--text-muted)" },
      { value: 0.001, color: "rgba(255,255,255,0.06)" }
    ],
    centerLabel: state.loadKW.toFixed(0) + " kW", centerSub: "Total load"
  });
  document.getElementById("emFlowLegend").innerHTML =
    "<div><span class=\"sw\" style=\"background:var(--accent)\"></span>Solar " + state.inverterKW.toFixed(0) + " kW</div>" +
    "<div><span class=\"sw\" style=\"background:var(--accent-2)\"></span>Battery " + Math.max(0, -state.batteryCurrent).toFixed(0) + " A</div>" +
    "<div><span class=\"sw\" style=\"background:var(--text-muted)\"></span>Generator " + state.generatorKW.toFixed(0) + " kW</div>" +
    "<div><span class=\"sw\" style=\"background:rgba(255,255,255,0.2)\"></span>Grid 0 kW</div>";

  var hourLabels = []; for (var h = 0; h < 24; h++) hourLabels.push((h < 10 ? "0" : "") + h + ":00");
  window.__dashboard.charts.buildAreaChart(document.getElementById("emGenChart"), {
    data: hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? solarCurve(h * 60) : 0; }),
    labels: hourLabels, maxY: 260, color: "var(--accent)", unit: " kWh", xEvery: 4
  });
  window.__dashboard.charts.buildAreaChart(document.getElementById("emConChart"), {
    data: hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? loadCurve(h * 60) : 0; }),
    labels: hourLabels, maxY: 260, color: "var(--accent-2)", unit: " kWh", xEvery: 4
  });

  window.__dashboard.charts.buildRingGauge(document.getElementById("emBattRing"), { value: state.batterySoC, max: 100, color: "var(--accent-2)", label: "SoC" });
  document.getElementById("emBattVoltage").textContent = state.batteryVoltage.toFixed(1) + " V";
  document.getElementById("emBattCurrent").textContent = state.batteryCurrent.toFixed(1) + " A";

  document.getElementById("emEqTable").innerHTML = buildEquipmentRows(state);
  document.getElementById("emAlertList").innerHTML = state.alerts.slice(0, 3).map(renderAlertRow).join("");
}

window.__dashboard.subscribe("energy", renderEnergyMonitoring);
```

- [ ] **Step 3: Extract the shared helpers referenced above**

Go back into `renderOverview` (Task 4) and:
- Replace its inline equipment-row-building `.map(...)` with a call to a new top-level function `buildEquipmentRows(state)` containing that exact logic (same 5 rows, same column order).
- Replace its inline alert-rendering `.map(...)` with a call to a new top-level function `renderAlertRow(a)` containing that exact per-alert template.
- Confirm `renderOverview` still produces identical output after the extraction (visually re-check Task 4's Step 4 verification).

- [ ] **Step 4: Verify in browser**

Switch to Energy Monitoring. Confirm: KPI strip populated, hero illustration + 4 floating chips show live values, Real-Time Energy Flow donut + legend show 4 segments, Generation and Consumption charts both animate, Battery Status ring shows SoC with matching voltage/current numbers, equipment table and alerts match Task 4's (via the shared helpers), weather row matches Task 4's. No console errors. Switch back and forth between Overview and Energy Monitoring a few times to confirm numbers stay consistent (e.g. Overview's `ovBatteryVal` % matches Energy Monitoring's ring %).

- [ ] **Step 5: Commit**

```bash
git add solar-dashboard.html
git commit -m "Implement Energy Monitoring page, extract shared equipment/alert/weather helpers"
```

---

### Task 6: Performance Monitoring page

**Files:**
- Modify: `solar-dashboard.html` (replace `#view-performance` placeholder; add `renderPerformance(state)`; `subscribe("performance", renderPerformance)`)

**Interfaces:**
- Consumes: `state.performanceRatio, specificYield, systemEfficiency, capacityFactor, solarKW, inverterKW, loadKW, virtualMinutes, todayEnergyKWh`.
- Produces: `renderPerformance(state)`; a small in-memory `perfHistory` array (module-level, not in `state`) accumulating `{minutes, pr, yield}` samples once per virtual-hour for the monthly trend chart.

- [ ] **Step 1: Build the static markup inside `#view-performance`**

Matching mockup image 3 (`WhatsApp Image 2026-08-17 at 9.49.13 AM (1).jpeg`), in order:
1. KPI strip: Performance Ratio (`id="pmPR"`), Specific Yield (`id="pmYield"`), System Efficiency (`id="pmEff"`), Availability (static `99.2%`), Capacity Factor (`id="pmCapFactor"`), Downtime (static `0.8%`).
2. `.panel.span-8` "Performance Overview": clone of the same village illustration `<template>` (smaller/cropped via CSS, matching the mockup's more compact hero here) with 3 overlay stats: Installed Capacity (static `250 kWp`), Current Load (`id="pmCurrentLoad"`), System Status (static "Optimal" badge).
3. `.panel.span-4` "Performance Ratio (PR)": `<div id="pmPRChart">` line chart vs an `80` dashed reference line (use `buildAreaChart`'s `reference` option with a flat array of `80`s).
4. `.panel.span-4` "Performance Distribution": `<div id="pmDistDonut">` + `<div id="pmDistLegend">` — static demo bands `Excellent 68%, Good 22%, Fair 8%, Poor 2%` (these are monthly aggregate categories, not derivable from instantaneous state — mark as static per spec's "out of scope" for anything not physically derivable).
5. `.panel.span-4` "Loss Breakdown": `<div id="pmLossDonut">` + `<div id="pmLossLegend">` — static demo values matching the mockup (`Irradiance 11%, Temperature 20%, Soiling 13%, System Losses 25%, Other 31%`, total `18.7 kWh/kWp` center label).
6. `.panel.span-8` "Energy Performance (Daily)": `<div id="pmEnergyPerfChart">` — 3-series multi-line (Actual / Expected / Irradiance) using `buildMultiLineChart`.
7. `.panel.span-4` "Specific Yield (Daily)": `<div id="pmYieldChart">`.
8. `.panel.span-4` "Capacity Factor": `<div id="pmCapFactorGauge">` ring gauge, target caption "Target ≥ 15%" static text.
9. `.panel.span-8` "Performance Trend (This Month)": `<div id="pmTrendChart">` multi-line (PR% vs Yield% as % of a 6 kWh/kWp target), built from the accumulating `perfHistory` array.
10. `.panel.span-7` "Performance Metrics Summary" tiles: Total Energy (`id="pmTotalEnergy"`), Avg PR (`id="pmAvgPR"`), Avg Yield (`id="pmAvgYield"`), System Efficiency (`id="pmSysEff"`), Availability (static `99.2%`).
11. `.panel.span-5` "Top Performing Strings": `<div id="pmStringList">` — 5 static ranked bars matching the mockup (`String 01 South West 95%, String 03 South East 94%, String 02 Center 93%, String 04 North West 91%, String 05 North East 90%`) since per-string telemetry doesn't exist in `state`.
12. `.panel.span-7` "Recent Performance Alerts": `<div id="pmAlertList">` — static 3 entries matching the mockup (`Performance Ratio Normalized`, `Slight Soiling Detected`, `Inverter Efficiency Improved`).
13. `.panel.span-5` "System Health": static card, "Excellent", "All systems performing within optimal parameters."

- [ ] **Step 2: Write `renderPerformance(state)`**

```js
var perfHistory = [];
var lastPerfSampleHour = -1;

function renderPerformance(state) {
  document.getElementById("pmPR").textContent = state.performanceRatio.toFixed(0) + "%";
  document.getElementById("pmYield").textContent = state.specificYield.toFixed(2) + " kWh/kWp";
  document.getElementById("pmEff").textContent = state.systemEfficiency.toFixed(0) + "%";
  document.getElementById("pmCapFactor").textContent = state.capacityFactor.toFixed(1) + "%";
  document.getElementById("pmCurrentLoad").textContent = state.loadKW.toFixed(0) + " kW";

  var hourLabels = []; for (var h = 0; h < 24; h++) hourLabels.push((h < 10 ? "0" : "") + h + ":00");
  var prSeries = hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? state.performanceRatio : 0; });
  window.__dashboard.charts.buildAreaChart(document.getElementById("pmPRChart"), {
    data: prSeries, labels: hourLabels, maxY: 100, color: "var(--accent)", reference: hourLabels.map(function () { return 80; }), unit: "%", xEvery: 4
  });

  var solarSeries = hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? solarCurve(h * 60) : 0; });
  var expectedSeries = hourLabels.map(function (_, h) { return solarCurve(h * 60) * 1.08; });
  var irradianceSeries = hourLabels.map(function (_, h) { return solarCurve(h * 60) * 0.9; });
  window.__dashboard.charts.buildMultiLineChart(document.getElementById("pmEnergyPerfChart"), {
    series: [
      { data: solarSeries, color: "var(--accent)", label: "Actual" },
      { data: expectedSeries, color: "var(--warning)", label: "Expected" },
      { data: irradianceSeries, color: "var(--accent-2)", label: "Irradiance" }
    ],
    labels: hourLabels, maxY: 280, unit: " kWh", xEvery: 4
  });

  var yieldSeries = hourLabels.map(function (_, h) { return h * 60 <= state.virtualMinutes ? solarCurve(h * 60) / 250 * 6 : 0; });
  window.__dashboard.charts.buildAreaChart(document.getElementById("pmYieldChart"), {
    data: yieldSeries, labels: hourLabels, maxY: 6, color: "var(--accent-2)", unit: " kWh/kWp", xEvery: 4
  });

  window.__dashboard.charts.buildRingGauge(document.getElementById("pmCapFactorGauge"), { value: state.capacityFactor, max: 30, color: "var(--good)", label: "Capacity factor" });

  var currentHour = Math.floor(state.virtualMinutes / 60);
  if (currentHour !== lastPerfSampleHour) {
    lastPerfSampleHour = currentHour;
    perfHistory.push({ label: currentHour + "h", pr: state.performanceRatio, yieldPct: (state.specificYield / 6) * 100 });
    if (perfHistory.length > 24) perfHistory.shift();
  }
  if (perfHistory.length >= 2) {
    window.__dashboard.charts.buildMultiLineChart(document.getElementById("pmTrendChart"), {
      series: [
        { data: perfHistory.map(function (p) { return p.pr; }), color: "var(--accent)", label: "PR %" },
        { data: perfHistory.map(function (p) { return p.yieldPct; }), color: "var(--accent-2)", label: "Yield %" }
      ],
      labels: perfHistory.map(function (p) { return p.label; }), maxY: 100, unit: "%"
    });
  }

  document.getElementById("pmTotalEnergy").textContent = Math.round(state.todayEnergyKWh).toLocaleString("en-US") + " kWh";
  document.getElementById("pmAvgPR").textContent = state.performanceRatio.toFixed(0) + "%";
  document.getElementById("pmAvgYield").textContent = state.specificYield.toFixed(2) + " kWh/kWp";
  document.getElementById("pmSysEff").textContent = state.systemEfficiency.toFixed(0) + "%";
}

window.__dashboard.subscribe("performance", renderPerformance);
```

- [ ] **Step 3: Verify in browser**

Switch to Performance Monitoring. Confirm: KPI strip populated with sensible values (PR ~85-98%, yield growing slowly through the virtual day then resetting behavior is visually reasonable, efficiency near 96%, capacity factor tracking solar output), PR chart draws with an 80% dashed reference line, Energy Performance chart shows 3 distinct colored lines, Specific Yield chart animates, Capacity Factor gauge moves, Performance Trend chart starts empty and gains a point roughly once per virtual hour (watch for ~20-30 real seconds to see 2+ points accumulate, since 1 virtual hour ≈ 5 real seconds at the 2-minutes-per-day rate), static sections (Distribution, Loss Breakdown, Top Strings, static Alerts, System Health) render with the mockup's exact figures. No console errors.

- [ ] **Step 4: Commit**

```bash
git add solar-dashboard.html
git commit -m "Implement Performance Monitoring page"
```

---

### Task 7: Responsive pass, full walkthrough, and Artifact publish

**Files:**
- Modify: `solar-dashboard.html`

- [ ] **Step 1: Add a tablet breakpoint**

Add a `@media (max-width: 1100px)` block collapsing `.content-grid`'s `span-*` classes down so every panel becomes full-width (`grid-column: span 12`) below that width, and collapsing `.app`'s two-column grid to a single column with the sidebar becoming a horizontal top bar (`grid-template-columns: 1fr`, sidebar `position: static`, `height: auto`). This mirrors the breakpoint pattern already present in `dashboard.html:296-304` in this folder — port its approach rather than inventing a new one.

- [ ] **Step 2: Resize-check in browser**

Open the file, use browser dev tools to resize the viewport from full desktop width down to ~800px. Confirm no horizontal scrollbar appears on `<body>`, panels stack cleanly, charts (which use `viewBox`-based SVG) scale down without clipping.

- [ ] **Step 3: Full walkthrough with the simulation running**

Leave the tab open and running for at least 2.5 minutes (one full virtual day). Confirm over that window: the sun-based curves complete a full rise-and-fall cycle, battery SoC visibly rises during the day and falls at night, if SoC drops to ≤25% the backup generator activates and a "Backup Generator Started" alert appears at the top of the Recent Alerts list on both Overview and Energy Monitoring, no console errors accumulate, switching rapidly between all 3 views repeatedly does not cause visual glitches or leftover duplicate chart elements (each `build*Chart` call must fully replace its container's contents, not append).

- [ ] **Step 4: Fix any issues found in Step 3, then commit**

```bash
git add solar-dashboard.html
git commit -m "Add tablet breakpoint and fix issues found in full simulation walkthrough"
```

- [ ] **Step 5: Publish as a Claude Artifact**

Use the `artifact-design` skill's guidance (already loaded earlier this session if using the Claude Code harness with Artifact support) to confirm the file needs no changes for artifact constraints (it's already self-contained, no external requests, has light/dark palette considerations — since this design is dark-only by intent per the spec, ensure `body` still sets an explicit background so it doesn't inherit a light host theme). Publish via the Artifact tool with `file_path` pointing at `solar-dashboard.html`, a `title` like "Maluku Solar Village", a one-sentence `description`, and a `favicon` (e.g. `☀️`).

- [ ] **Step 6: Report the Artifact link to the user and confirm readiness to push to `origin/master`**

No further git action here — the user has already indicated they'll say when to push.

---

## Self-Review Notes

- **Spec coverage:** shared shell/state (Task 1-2) ✓, chart engine (Task 3) ✓, all 3 pages (Task 4-6) ✓, live simulation formulas (Task 2) ✓, responsive + verification (Task 7) ✓, Artifact deliverable (Task 7 Step 5) ✓. Equipment/Alerts/Reports/Settings inertness ✓ (Task 1 Step 2). Hero illustration instead of photo ✓ (Task 4 Step 1).
- **Consistency:** `state` field names are identical across Tasks 2, 4, 5, 6 (`solarKW`, `inverterKW`, `loadKW`, `batterySoC`, `batteryKWh`, `batteryVoltage`, `batteryCurrent`, `generatorKW`, `generatorActive`, `performanceRatio`, `specificYield`, `systemEfficiency`, `capacityFactor`, `todayEnergyKWh`, `alerts`, `virtualMinutes`). Chart function names/signatures introduced in Task 3 are used unchanged in Tasks 4-6. `buildEquipmentRows`/`renderAlertRow` are defined once (Task 5 Step 3, refactored out of Task 4) and reused by both pages that need them.
- **No placeholders:** all logic-bearing steps contain runnable code; markup-heavy steps specify exact panel order, exact field bindings, and exact static demo values (copied from the mockups) rather than "add appropriate content".
