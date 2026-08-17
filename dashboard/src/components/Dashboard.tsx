import { RecentAlertsCard } from './alerts/RecentAlertsCard';
import { BatteryStatusCard } from './battery/BatteryStatusCard';
import { EnergyConsumptionCard } from './charts/EnergyConsumptionCard';
import { EnergyGenerationCard } from './charts/EnergyGenerationCard';
import { EquipmentStatusTable } from './equipment/EquipmentStatusTable';
import { KpiStrip } from './kpi/KpiStrip';
import { DashboardGrid, GridItem, GridStack } from './layout/DashboardGrid';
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
        {/* Focal point: main visualization + live flow panels */}
        <GridItem span={8}>
          <SystemOverviewPanel metrics={metrics} />
        </GridItem>
        <GridStack span={4}>
          <EnergyFlowMix metrics={metrics} />
          <PowerFlowDiagram metrics={metrics} />
        </GridStack>

        {/* Generation / consumption / battery / performance strip */}
        <GridItem span={3}>
          <EnergyGenerationCard history={generationHistory} />
        </GridItem>
        <GridItem span={3}>
          <EnergyConsumptionCard history={generationHistory} />
        </GridItem>
        <GridItem span={3}>
          <BatteryStatusCard metrics={metrics} />
        </GridItem>
        <GridItem span={3}>
          <SystemPerformanceCard metrics={metrics} />
        </GridItem>

        {/* Equipment / summary / alerts / weather */}
        <GridItem span={4}>
          <EquipmentStatusTable equipment={equipment} />
        </GridItem>
        <GridStack span={3}>
          <EnergySummaryCard metrics={metrics} />
          <EnvironmentalImpactCard metrics={metrics} />
        </GridStack>
        <GridItem span={3}>
          <RecentAlertsCard alerts={alerts} />
        </GridItem>
        <GridItem span={2}>
          <WeatherForecastCard weather={weather} />
        </GridItem>
      </DashboardGrid>
    </>
  );
}
