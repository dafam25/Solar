import { MockEnergyDataSource } from './mockEnergyDataSource';
import type { EnergyDataSource } from './EnergyDataSource';

/**
 * The single place that decides where dashboard data comes from.
 * Every component reads data through useDashboardData(energyDataSource)
 * (see src/hooks/useDashboardData.ts) and never imports MockEnergyDataSource
 * directly — so swapping to a real backend later is a one-line change here,
 * e.g.:
 *
 *   export const energyDataSource: EnergyDataSource = new RestEnergyDataSource('/api/energy');
 *   export const energyDataSource: EnergyDataSource = new WebSocketEnergyDataSource('wss://gateway/energy');
 *   export const energyDataSource: EnergyDataSource = new MqttEnergyDataSource('mqtt://gateway', 'site/1/telemetry');
 */
export const energyDataSource: EnergyDataSource = new MockEnergyDataSource();
