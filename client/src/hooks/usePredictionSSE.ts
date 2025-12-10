import { useEffect } from "react";
import { queryClient } from "@/lib/queryClient";

// Custom hook to listen for prediction SSE events and auto-invalidate queries
export function usePredictionSSE(isAuthenticated: boolean) {
  useEffect(() => {
    if (!isAuthenticated) return;

    let eventSource: EventSource | null = null;

    const connectSSE = () => {
      try {
        eventSource = new EventSource("/api/predictions/events");

        eventSource.addEventListener("open", () => {
          // SSE connected
        });

        // Listen for prediction completion events
        eventSource.addEventListener("prediction:completed", (event) => {
          try {
            const data = JSON.parse(event.data);

            // Invalidate prediction-related queries for this specific vehicle
            // Handle both string and array query keys (TanStack Query v5)
            queryClient.invalidateQueries({
              predicate: (query) => {
                const firstKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
                // If vehicleId is in the event, only invalidate queries for that vehicle
                if (data.vehicleId && Array.isArray(query.queryKey)) {
                  return (
                    typeof firstKey === "string" &&
                    (firstKey.startsWith("/api/predictions") ||
                      firstKey.startsWith("/api/system-health") ||
                      firstKey.startsWith("/api/forecasts") ||
                      firstKey.startsWith("/api/analytics") ||
                      firstKey.startsWith("/api/maintenance") ||
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/") || firstKey.startsWith("/api/maintenance"))
                  );
                }
                // Fall back to invalidating all prediction/analytics queries if no vehicleId
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/predictions") ||
                    firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/maintenance") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });
          } catch (error) {
            // Silent error handling
          }
        });

        // Listen for AI refinement completion
        eventSource.addEventListener("prediction:refined", (event) => {
          try {
            const data = JSON.parse(event.data);

            // Invalidate queries again to show refined AI predictions
            // Handle both string and array query keys (TanStack Query v5)
            queryClient.invalidateQueries({
              predicate: (query) => {
                const firstKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
                // If vehicleId is in the event, only invalidate queries for that vehicle
                if (data.vehicleId && Array.isArray(query.queryKey)) {
                  return (
                    typeof firstKey === "string" &&
                    (firstKey.startsWith("/api/predictions") ||
                      firstKey.startsWith("/api/system-health") ||
                      firstKey.startsWith("/api/forecasts") ||
                      firstKey.startsWith("/api/analytics") ||
                      firstKey.startsWith("/api/maintenance") ||
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/") || firstKey.startsWith("/api/maintenance"))
                  );
                }
                // Fall back to invalidating all prediction/analytics queries if no vehicleId
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/predictions") ||
                    firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/maintenance") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });
          } catch (error) {
            // Silent error handling
          }
        });

        // Listen for prediction errors
        eventSource.addEventListener("prediction:error", (event) => {
          try {
            const data = JSON.parse(event.data);
            // Silent error - predictions will retry on next request
          } catch (error) {
            // Silent error handling
          }
        });

        // Listen for Deep Analysis fallback completion (System Health, Smart Analytics, Forecasts)
        eventSource.addEventListener("analysis:fallback", (event) => {
          try {
            const data = JSON.parse(event.data);

            // Invalidate all analytics-related queries to show new data
            queryClient.invalidateQueries({
              predicate: (query) => {
                const firstKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
                if (data.vehicleId && Array.isArray(query.queryKey)) {
                  return (
                    typeof firstKey === "string" &&
                    (firstKey.startsWith("/api/system-health") ||
                      firstKey.startsWith("/api/forecasts") ||
                      firstKey.startsWith("/api/analytics") ||
                      firstKey.startsWith("/api/maintenance") ||
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/") || firstKey.startsWith("/api/maintenance"))
                  );
                }
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/maintenance") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });
          } catch (error) {
            // Silent error handling
          }
        });

        // Listen for Deep Analysis AI refinement completion (future)
        eventSource.addEventListener("analysis:refined", (event) => {
          try {
            const data = JSON.parse(event.data);

            // Invalidate queries again to show AI-refined analytics
            queryClient.invalidateQueries({
              predicate: (query) => {
                const firstKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
                if (data.vehicleId && Array.isArray(query.queryKey)) {
                  return (
                    typeof firstKey === "string" &&
                    (firstKey.startsWith("/api/system-health") ||
                      firstKey.startsWith("/api/forecasts") ||
                      firstKey.startsWith("/api/analytics") ||
                      firstKey.startsWith("/api/maintenance") ||
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/") || firstKey.startsWith("/api/maintenance"))
                  );
                }
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/maintenance") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });
          } catch (error) {
            // Silent error handling
          }
        });

        // Listen for Deep Analysis errors
        eventSource.addEventListener("analysis:error", (event) => {
          try {
            const data = JSON.parse(event.data);
            // Silent error - analytics will retry on next request
          } catch (error) {
            // Silent error handling
          }
        });

        eventSource.addEventListener("error", (error) => {
          eventSource?.close();
          
          // Reconnect after 5 seconds
          setTimeout(() => {
            if (isAuthenticated) {
              connectSSE();
            }
          }, 5000);
        });
      } catch (error) {
        // Silent error handling
      }
    };

    connectSSE();

    // Cleanup on unmount or auth change
    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [isAuthenticated]);
}
