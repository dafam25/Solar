import { useEffect, useState } from 'react';
import type { EnergyDataSource } from '../data/EnergyDataSource';
import type { DashboardData } from '../types/energy';

/**
 * Subscribes a component tree to a data source for its lifetime.
 * Starts the source on mount and stops it (clearing any interval /
 * closing any socket the source owns) on unmount — the source itself
 * decides what "start"/"stop" means.
 */
export function useDashboardData(source: EnergyDataSource): DashboardData {
  const [data, setData] = useState<DashboardData>(() => source.getData());

  useEffect(() => {
    source.start();
    const unsubscribe = source.subscribe(setData);
    return () => {
      unsubscribe();
      source.stop();
    };
  }, [source]);

  return data;
}
