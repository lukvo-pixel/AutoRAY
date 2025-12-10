import { useQuery } from "@tanstack/react-query";

export interface SystemHealthData {
  systemName: string;
  healthScore: number;
  status: string;
  lastUpdated?: string;
}

export interface VehicleInsights {
  maintenanceRiskScore?: number;
  efficiencyScore?: number;
  overallHealthScore?: number;
  predictedIssues?: string[];
  recommendations?: string[];
}

export interface PredictiveMaintenanceItem {
  id: string;
  systemName: string;
  component: string;
  urgency: "critical" | "high" | "medium" | "low";
  predictedFailureDate?: string;
  confidence: number;
  estimatedCost?: number;
  description?: string;
}

export interface VehicleHealthData {
  systemHealth: SystemHealthData[] | undefined;
  vehicleInsights: VehicleInsights | undefined;
  predictions: PredictiveMaintenanceItem[] | undefined;
  proactiveInsights: {
    upcoming: any[];
    overdue: any[];
    predicted: any[];
  } | undefined;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useVehicleHealth(vehicleId: string | undefined): VehicleHealthData {
  const { 
    data: systemHealth, 
    isLoading: systemHealthLoading,
    isError: systemHealthError,
    refetch: refetchSystemHealth
  } = useQuery<SystemHealthData[]>({
    queryKey: ["/api/system-health", vehicleId],
    enabled: !!vehicleId,
    staleTime: 5000,
  });

  const { 
    data: vehicleInsights, 
    isLoading: insightsLoading,
    isError: insightsError,
    refetch: refetchInsights
  } = useQuery<VehicleInsights>({
    queryKey: ["/api/vehicles", vehicleId, "insights"],
    enabled: !!vehicleId,
  });

  const { 
    data: predictions, 
    isLoading: predictionsLoading,
    isError: predictionsError,
    refetch: refetchPredictions
  } = useQuery<PredictiveMaintenanceItem[]>({
    queryKey: ["/api/predictions", vehicleId],
    enabled: !!vehicleId,
  });

  const { 
    data: proactiveInsights, 
    isLoading: proactiveLoading,
    isError: proactiveError,
    refetch: refetchProactive
  } = useQuery<{
    upcoming: any[];
    overdue: any[];
    predicted: any[];
  }>({
    queryKey: ["/api/ai/proactive-insights", vehicleId],
    enabled: !!vehicleId,
  });

  const isLoading = systemHealthLoading || insightsLoading || predictionsLoading || proactiveLoading;
  const isError = systemHealthError || insightsError || predictionsError || proactiveError;

  const refetch = () => {
    refetchSystemHealth();
    refetchInsights();
    refetchPredictions();
    refetchProactive();
  };

  return {
    systemHealth,
    vehicleInsights,
    predictions,
    proactiveInsights,
    isLoading,
    isError,
    refetch,
  };
}

export default useVehicleHealth;
