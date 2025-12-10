import { useEffect, useRef, useState, useCallback } from "react";
import { queryClient } from "@/lib/queryClient";

export interface NHTSASyncResult {
  vehicleId: string;
  userId: string;
  success: boolean;
  recallCount: number;
  previousRecallCount: number;
  newRecalls: boolean;
  error?: string;
}

export interface NHTSASyncEvent {
  type: "nhtsa:sync:completed";
  timestamp: string;
  results: NHTSASyncResult[];
  totalVehicles: number;
  successCount: number;
  newRecallsDetected: boolean;
}

export interface UseNHTSASyncOptions {
  onNewRecalls?: (results: NHTSASyncResult[]) => void;
  onSyncComplete?: (event: NHTSASyncEvent) => void;
}

export function useNHTSASync(options: UseNHTSASyncOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastSync, setLastSync] = useState<NHTSASyncEvent | null>(null);
  const [newRecallsDetected, setNewRecallsDetected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const invalidateNHTSAQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/nhtsa"] });
    queryClient.invalidateQueries({ queryKey: ["/api/nhtsa/vehicle"] });
    queryClient.invalidateQueries({ queryKey: ["/api/system-health"] });
    queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recommendations"] });
    queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming"] });
    queryClient.invalidateQueries({ queryKey: ["/api/ai/proactive-insights"] });
  }, []);

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource("/api/nhtsa/sync/events", {
      withCredentials: true,
    });

    eventSource.onopen = () => {
      console.log("[NHTSA SSE] Connected");
      setIsConnected(true);
    };

    eventSource.addEventListener("connected", () => {
      console.log("[NHTSA SSE] Handshake complete");
    });

    eventSource.addEventListener("nhtsa-sync", (event) => {
      try {
        const data: NHTSASyncEvent = JSON.parse(event.data);
        console.log("[NHTSA SSE] Sync event received:", data);
        
        setLastSync(data);
        
        invalidateNHTSAQueries();
        
        if (data.newRecallsDetected) {
          setNewRecallsDetected(true);
          const vehiclesWithNewRecalls = data.results.filter((r) => r.newRecalls);
          options.onNewRecalls?.(vehiclesWithNewRecalls);
          
          setTimeout(() => setNewRecallsDetected(false), 5000);
        }
        
        options.onSyncComplete?.(data);
      } catch (err) {
        console.error("[NHTSA SSE] Failed to parse event:", err);
      }
    });

    eventSource.onerror = (err) => {
      console.error("[NHTSA SSE] Connection error:", err);
      setIsConnected(false);
      eventSource.close();
      
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log("[NHTSA SSE] Attempting reconnect...");
        connect();
      }, 5000);
    };

    eventSourceRef.current = eventSource;
  }, [invalidateNHTSAQueries, options]);

  useEffect(() => {
    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect]);

  const triggerManualSync = useCallback(async () => {
    try {
      const response = await fetch("/api/nhtsa/sync/all", {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Failed to trigger sync");
      }
      
      const result = await response.json();
      invalidateNHTSAQueries();
      return result;
    } catch (err) {
      console.error("[NHTSA] Manual sync failed:", err);
      throw err;
    }
  }, [invalidateNHTSAQueries]);

  return {
    isConnected,
    lastSync,
    newRecallsDetected,
    triggerManualSync,
    invalidateNHTSAQueries,
  };
}

export default useNHTSASync;
