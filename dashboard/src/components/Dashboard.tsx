import { RecentAlertsCard } from './alerts/RecentAlertsCard';
import { BatteryStatusCard } from './battery/BatteryStatusCard';
import { EnergyConsumptionCard } from './charts/EnergyConsumptionCard';
import { EnergyGenerationCard } from './charts/EnergyGenerationCard';
import { EquipmentStatusTable } from './equipment/EquipmentStatusTable';
import { KpiStrip } from './kpi/KpiStrip';
import { DashboardGrid, GridItem } from './layout/DashboardGrid';
import { EnergyFlowMix } from './overview/EnergyFlowMix';
import { PowerFlowDiagram } from './overview/PowerFlowDiagram';
import { SystemOverviewPanel } from './overview/SystemOverviewPanel';
import { SystemPerformanceCard } from './performance/SystemPerformanceCard';
import { EnergySummaryCard } from './summary/EnergySummaryCard';
import { EnvironmentalImpactCard } from './summary/EnvironmentalImpactCard';
import type { DashboardData } from '../types/energy';
import { WeatherForecastCard } from './weather/WeatherForecastCard';

interface DashboardProps {
  data: DashboardData;
}

export function Dashboard({ data }: DashboardProps) {
  const { metrics, equipment, alerts, weather, generationHistory } = data;

  return (
    <>
      <KpiStrip metrics={metrics} />
      <DashboardGrid>
        <GridItem span={8}>
          <SystemOverviewPanel metrics={metrics} />
        </GridItem>
        <GridItem span={4}>
          <SystemPerformanceCard metrics={metrics} />
        </GridItem>

        <GridItem span={4}>
          <EnergyGenerationCard history={generationHistory} />
        </GridItem>
        <GridItem span={4}>
          <EnergyConsumptionCard history={generationHistory} />
        </GridItem>
        <GridItem span={4}>
          <BatteryStatusCard metrics={metrics} />
        </GridItem>

        <GridItem span={5}>
          <EnergyFlowMix metrics={metrics} />
        </GridItem>
        <GridItem span={7}>
          <PowerFlowDiagram metrics={metrics} />
        </GridItem>

        <GridItem span={12}>
          <EquipmentStatusTable equipment={equipment} />
        </GridItem>

        <GridItem span={6}>
          <EnergySummaryCard metrics={metrics} />
        </GridItem>
        <GridItem span={6}>
          <EnvironmentalImpactCard metrics={metrics} />
        </GridItem>

        <GridItem span={7}>
          <RecentAlertsCard alerts={alerts} />
        </GridItem>
        <GridItem span={5}>
          <WeatherForecastCard weather={weather} />
        </GridItem>
      </DashboardGrid>
    </>
  );
}
