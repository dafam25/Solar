import type { DashboardData } from '../types/energy';

export type DashboardListener = (data: DashboardData) => void;

/**
 * Anything that can feed the dashboard implements this interface.
 * Components only ever depend on this contract (via useDashboardData),
 * never on a concrete source — so the mock simulator below can be
 * swapped for a REST poller, a WebSocket client, or an MQTT bridge
 * without touching a single component.
 */
export interface EnergyDataSource {
  /** Latest known snapshot, available synchronously (e.g. for initial render). */
  getData(): DashboardData;
  /** Register a listener for new snapshots. Returns an unsubscribe function. */
  subscribe(listener: DashboardListener): () => void;
  /** Begin producing updates (open the connection / start polling / start the simulation). */
  start(): void;
  /** Stop producing updates and release any underlying resources. */
  stop(): void;
}
