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
import type { DashboardListener, EnergyDataSource } from './EnergyDataSource';

const CAPACITY_KWP = 250;
const INVERTER_MAX_KW = 200;
const BATTERY_MAX_KWH = 500;
const GENERATOR_CAPACITY_KW = 100;
const LOW_SOC_THRESHOLD = 25;

/** One simulated day cycles every 2 minutes of real time, so the dashboard visibly lives. */
const VIRTUAL_DAY_MS = 2 * 60 * 1000;
const MINUTES_PER_MS = 1440 / VIRTUAL_DAY_MS;
const TICK_MS = 450;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function solarCurveKW(minutes: number): number {
  const hours = (minutes / 60) % 24;
  if (hours < 6 || hours > 18.5) return 0;
  const t = (hours - 6) / (18.5 - 6);
  const bell = Math.sin(t * Math.PI);
  return Math.max(0, CAPACITY_KWP * Math.pow(bell, 1.4) * (0.95 + Math.random() * 0.06));
}

function loadCurveKW(minutes: number): number {
  const hours = (minutes / 60) % 24;
  const morning = 40 * Math.exp(-((hours - 7) ** 2) / 4);
  const evening = 60 * Math.exp(-((hours - 19) ** 2) / 6);
  return 130 + morning + evening + (Math.random() * 8 - 4);
}

function ambientTempC(minutes: number): number {
  const hours = (minutes / 60) % 24;
  const t = (hours - 4) / 24;
  return 26.5 + 4.5 * Math.max(0, Math.sin(t * Math.PI)) + (Math.random() * 0.6 - 0.3);
}

function clockLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m < 10 ? '0' : ''}${m} ${period}`;
}

function buildGenerationHistory(virtualMinutes: number): EnergyHistoryPoint[] {
  const points: EnergyHistoryPoint[] = [];
  for (let h = 0; h < 24; h++) {
    const elapsed = h * 60 <= virtualMinutes;
    points.push({
      label: `${h < 10 ? '0' : ''}${h}:00`,
      solarKW: elapsed ? solarCurveKW(h * 60) : 0,
      loadKW: elapsed ? loadCurveKW(h * 60) : 0,
    });
  }
  return points;
}

function buildEquipment(metrics: EnergyMetrics): EquipmentItem[] {
  return [
    { id: 'pv', name: 'Solar Panels (PV)', status: 'operational', powerLabel: `${metrics.solarKW.toFixed(0)} kW`, health: 98 },
    { id: 'inverter', name: 'Inverter', status: 'operational', powerLabel: `${metrics.inverterKW.toFixed(0)} kW`, health: 97 },
    { id: 'battery', name: 'Battery Storage', status: 'operational', powerLabel: `${metrics.batteryKWh.toFixed(0)} kWh`, health: metrics.batteryHealth },
    { id: 'charge-controller', name: 'Charge Controller', status: 'operational', powerLabel: '50 kW', health: 96 },
    { id: 'monitoring', name: 'Monitoring System', status: 'operational', powerLabel: '10 kW', health: 99 },
    {
      id: 'generator',
      name: 'Backup Generator',
      status: metrics.generatorActive ? 'warning' : 'operational',
      powerLabel: metrics.generatorActive ? `${metrics.generatorKW.toFixed(0)} kW` : 'Standby',
      health: metrics.generatorActive ? 90 : 100,
    },
  ];
}

function buildTelemetry(metrics: EnergyMetrics): EquipmentTelemetry[] {
  const ambient = metrics.ambientTemperatureC;
  const pvVoltage = 380 + (metrics.solarKW / metrics.totalCapacityKWp) * 40;
  const inverterVoltage = 400 + Math.random() * 6; // three-phase line voltage
  const generatorVoltage = metrics.generatorActive ? 400 : 0;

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
      current: metrics.inverterKW > 0 ? (metrics.inverterKW * 1000) / (inverterVoltage * Math.sqrt(3)) : 0,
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
      current: metrics.generatorActive ? (metrics.generatorKW * 1000) / (generatorVoltage * Math.sqrt(3)) : 0,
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

const STATIC_WEATHER: WeatherDay[] = [
  { day: 'SUN', tempC: 30, condition: 'sunny', label: 'Sunny' },
  { day: 'MON', tempC: 29, condition: 'partly-cloudy', label: 'Partly cloudy' },
  { day: 'TUE', tempC: 28, condition: 'rain', label: 'Light rain' },
  { day: 'WED', tempC: 31, condition: 'sunny', label: 'Sunny' },
];

const INITIAL_ALERTS: AlertItem[] = [
  { id: 'a1', time: '10:25 AM', level: 'critical', title: 'High Battery Temperature', detail: 'Battery Room' },
  { id: 'a2', time: '09:15 AM', level: 'info', title: 'Load Increased', detail: 'Community Zone 2' },
  { id: 'a3', time: '08:30 AM', level: 'info', title: 'System Check Reminder', detail: 'Maintenance' },
];

/**
 * Simulates a solar + battery + backup-generator microgrid in a compressed
 * virtual day, so the dashboard shows believable, physically-consistent
 * live movement without a real backend. Swap this class out (behind
 * EnergyDataSource) once a real telemetry feed exists.
 */
export class MockEnergyDataSource implements EnergyDataSource {
  private virtualMinutes = 9 * 60;
  private batterySoC = 72;
  private todayEnergyKWh = 0;
  private performanceRatio = 90;
  private generatorActive = false;
  private generatorAlertFired = false;
  private alerts: AlertItem[] = INITIAL_ALERTS;
  private trend: TrendPoint[] = buildTrend();
  private latestSolarKW = 0;
  private latestInverterKW = 0;
  private latestLoadKW = 0;
  private latestNetKW = 0;
  private data: DashboardData;
  private listeners = new Set<DashboardListener>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastTickAt = Date.now();

  constructor() {
    this.data = this.buildData();
  }

  getData(): DashboardData {
    return this.data;
  }

  subscribe(listener: DashboardListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  start(): void {
    if (this.timer) return;
    this.lastTickAt = Date.now();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick(): void {
    const now = Date.now();
    const realMsElapsed = now - this.lastTickAt;
    this.lastTickAt = now;
    this.advance(realMsElapsed);
    this.data = this.buildData();
    this.listeners.forEach((listener) => listener(this.data));
  }

  private advance(realMsElapsed: number): void {
    const virtualMinutesDelta = realMsElapsed * MINUTES_PER_MS;
    const virtualHoursDelta = virtualMinutesDelta / 60;

    this.virtualMinutes += virtualMinutesDelta;
    if (this.virtualMinutes >= 1440) {
      this.virtualMinutes -= 1440;
      this.todayEnergyKWh = 0;
    }

    const solarKW = solarCurveKW(this.virtualMinutes);
    const inverterKW = Math.min(INVERTER_MAX_KW, solarKW * 0.97);
    const loadKW = loadCurveKW(this.virtualMinutes);
    const netKW = inverterKW - loadKW;

    const socDelta = ((netKW * virtualHoursDelta) / BATTERY_MAX_KWH) * 100;
    this.batterySoC = clamp(this.batterySoC + socDelta, 20, 100);
    this.generatorActive = this.batterySoC <= LOW_SOC_THRESHOLD;

    if (this.generatorActive && !this.generatorAlertFired) {
      this.alerts = [
        {
          id: `gen-${Math.round(this.virtualMinutes)}`,
          time: clockLabel(this.virtualMinutes),
          level: 'warning',
          title: 'Backup Generator Started',
          detail: 'Battery SoC below 25%',
        },
        ...this.alerts,
      ];
      this.generatorAlertFired = true;
    }
    if (!this.generatorActive) this.generatorAlertFired = false;

    if (solarKW > 5) {
      this.performanceRatio = clamp(92 + (Math.random() * 6 - 3), 60, 98);
    }
    this.todayEnergyKWh += inverterKW * virtualHoursDelta;

    this.latestSolarKW = solarKW;
    this.latestInverterKW = inverterKW;
    this.latestLoadKW = loadKW;
    this.latestNetKW = netKW;
  }

  private buildData(): DashboardData {
    const batteryVoltage = 48 + (this.batterySoC / 100) * 6;
    const batteryCurrent = -(this.latestNetKW / batteryVoltage) * 10;
    const ambient = ambientTempC(this.virtualMinutes);

    const metrics: EnergyMetrics = {
      clockLabel: clockLabel(this.virtualMinutes),
      totalCapacityKWp: CAPACITY_KWP,
      solarKW: this.latestSolarKW,
      inverterKW: this.latestInverterKW,
      loadKW: this.latestLoadKW,
      batterySoC: this.batterySoC,
      batteryKWh: (this.batterySoC / 100) * BATTERY_MAX_KWH,
      batteryCapacityKWh: BATTERY_MAX_KWH,
      batteryVoltage,
      batteryCurrent,
      batteryTemperatureC: ambient + (this.batterySoC < 30 ? 2 : 0),
      batteryHealth: 95,
      batteryCycles: 245,
      generatorKW: this.generatorActive ? GENERATOR_CAPACITY_KW : 0,
      generatorCapacityKW: GENERATOR_CAPACITY_KW,
      generatorActive: this.generatorActive,
      ambientTemperatureC: ambient,
      performanceRatio: this.performanceRatio,
      specificYieldKWhPerKWp: this.todayEnergyKWh / CAPACITY_KWP,
      systemEfficiency: this.latestSolarKW > 1 ? (this.latestInverterKW / this.latestSolarKW) * 100 : 96,
      capacityFactor: (this.latestInverterKW / CAPACITY_KWP) * 100,
      availability: 99.2,
      downtime: 0.8,
      todayEnergyKWh: this.todayEnergyKWh,
      monthEnergyKWh: 32568,
      co2SavedTon: 18.7,
    };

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
  }
}
