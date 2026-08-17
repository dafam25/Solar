export type EquipmentStatus = 'operational' | 'warning' | 'critical' | 'offline';

export type AlertLevel = 'critical' | 'warning' | 'info' | 'good';

export type WeatherCondition = 'sunny' | 'partly-cloudy' | 'rain';

export interface EnergyMetrics {
  clockLabel: string;
  totalCapacityKWp: number;
  solarKW: number;
  inverterKW: number;
  loadKW: number;
  batterySoC: number;
  batteryKWh: number;
  batteryCapacityKWh: number;
  batteryVoltage: number;
  batteryCurrent: number;
  batteryTemperatureC: number;
  batteryHealth: number;
  batteryCycles: number;
  generatorKW: number;
  generatorCapacityKW: number;
  generatorActive: boolean;
  ambientTemperatureC: number;
  performanceRatio: number;
  specificYieldKWhPerKWp: number;
  systemEfficiency: number;
  capacityFactor: number;
  availability: number;
  downtime: number;
  todayEnergyKWh: number;
  monthEnergyKWh: number;
  co2SavedTon: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  status: EquipmentStatus;
  powerLabel: string;
  health: number;
}

export interface AlertItem {
  id: string;
  time: string;
  level: AlertLevel;
  title: string;
  detail: string;
}

export interface WeatherDay {
  day: string;
  tempC: number;
  condition: WeatherCondition;
  label: string;
}

export interface EnergyHistoryPoint {
  label: string;
  solarKW: number;
  loadKW: number;
}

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
