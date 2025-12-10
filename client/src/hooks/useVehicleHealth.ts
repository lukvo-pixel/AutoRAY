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

export interface NHTSARecall {
  campaignNumber: string;
  recallDate: string;
  component: string;
  summary: string;
  consequence: string;
  remedy: string;
  manufacturer: string;
}

export interface NHTSASafetyRatings {
  overallRating: string;
  frontCrashRating: string;
  sideCrashRating: string;
  rolloverRating: string;
}

export interface NHTSAData {
  vehicleId: string;
  nhtsaMake: string | null;
  nhtsaModel: string | null;
  nhtsaYear: number | null;
  recalls: NHTSARecall[];
  recallCount: number;
  recallSeverity: {
    count: number;
    severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
    impactScore: number;
  };
  safetyRatings: NHTSASafetyRatings | null;
  safetyScore: number;
  specs: any;
  lastUpdated: string | null;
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
  nhtsaData: NHTSAData | undefined;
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
    refetchOnWindowFocus: true,
  });

  const { 
    data: vehicleInsights, 
    isLoading: insightsLoading,
    isError: insightsError,
    refetch: refetchInsights
  } = useQuery<VehicleInsights>({
    queryKey: ["/api/vehicles", vehicleId, "insights"],
    enabled: !!vehicleId,
    refetchOnWindowFocus: true,
  });

  const { 
    data: predictions, 
    isLoading: predictionsLoading,
    isError: predictionsError,
    refetch: refetchPredictions
  } = useQuery<PredictiveMaintenanceItem[]>({
    queryKey: ["/api/predictions", vehicleId],
    enabled: !!vehicleId,
    refetchOnWindowFocus: true,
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
    refetchOnWindowFocus: true,
  });

  const { 
    data: nhtsaData, 
    isLoading: nhtsaLoading,
    isError: nhtsaError,
    refetch: refetchNhtsa
  } = useQuery<NHTSAData>({
    queryKey: ["/api/nhtsa", vehicleId],
    enabled: !!vehicleId,
    staleTime: 0,
    refetchInterval: 1000 * 60 * 60 * 6,
    refetchOnWindowFocus: true,
  });

  const isLoading = systemHealthLoading || insightsLoading || predictionsLoading || proactiveLoading || nhtsaLoading;
  const isError = systemHealthError || insightsError || predictionsError || proactiveError || nhtsaError;

  const refetch = () => {
    refetchSystemHealth();
    refetchInsights();
    refetchPredictions();
    refetchProactive();
    refetchNhtsa();
  };

  return {
    systemHealth,
    vehicleInsights,
    predictions,
    proactiveInsights,
    nhtsaData,
    isLoading,
    isError,
    refetch,
  };
}

export default useVehicleHealth;
