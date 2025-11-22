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
          console.log("✓ SSE connected - listening for prediction updates");
        });

        // Listen for prediction completion events
        eventSource.addEventListener("prediction:completed", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log(`✓ Prediction completed (${data.phase}):`, data);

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
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/"))
                  );
                }
                // Fall back to invalidating all prediction/analytics queries if no vehicleId
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/predictions") ||
                    firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });

            console.log("Dashboard queries invalidated - will auto-refresh");
          } catch (error) {
            console.error("Error parsing prediction:completed event:", error);
          }
        });

        // Listen for AI refinement completion
        eventSource.addEventListener("prediction:refined", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log(`✓ AI refinement completed:`, data);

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
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/"))
                  );
                }
                // Fall back to invalidating all prediction/analytics queries if no vehicleId
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/predictions") ||
                    firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });

            console.log("Dashboard queries refreshed with AI-refined predictions");
          } catch (error) {
            console.error("Error parsing prediction:refined event:", error);
          }
        });

        // Listen for prediction errors
        eventSource.addEventListener("prediction:error", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.error(`✗ Prediction failed:`, data);
            
            // Could show a toast notification here if needed
            // For now, just log the error - predictions will retry on next request
          } catch (error) {
            console.error("Error parsing prediction:error event:", error);
          }
        });

        // Listen for Deep Analysis fallback completion (System Health, Smart Analytics, Forecasts)
        eventSource.addEventListener("analysis:fallback", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log(`✓ Deep Analysis fallback completed:`, data);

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
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/"))
                  );
                }
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });

            console.log("Dashboard analytics queries invalidated - will auto-refresh");
          } catch (error) {
            console.error("Error parsing analysis:fallback event:", error);
          }
        });

        // Listen for Deep Analysis AI refinement completion (future)
        eventSource.addEventListener("analysis:refined", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log(`✓ Deep Analysis AI refinement completed:`, data);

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
                      firstKey.startsWith("/api/ai/")) &&
                    (query.queryKey.includes(data.vehicleId) || firstKey.startsWith("/api/ai/"))
                  );
                }
                return (
                  typeof firstKey === "string" &&
                  (firstKey.startsWith("/api/system-health") ||
                    firstKey.startsWith("/api/forecasts") ||
                    firstKey.startsWith("/api/analytics") ||
                    firstKey.startsWith("/api/ai/"))
                );
              },
            });

            console.log("Dashboard queries refreshed with AI-refined analytics");
          } catch (error) {
            console.error("Error parsing analysis:refined event:", error);
          }
        });

        // Listen for Deep Analysis errors
        eventSource.addEventListener("analysis:error", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.error(`✗ Deep Analysis failed:`, data);
            
            // Log error for debugging - analytics will retry on next request
          } catch (error) {
            console.error("Error parsing analysis:error event:", error);
          }
        });

        eventSource.addEventListener("error", (error) => {
          console.error("SSE connection error:", error);
          eventSource?.close();
          
          // Reconnect after 5 seconds
          setTimeout(() => {
            if (isAuthenticated) {
              connectSSE();
            }
          }, 5000);
        });
      } catch (error) {
        console.error("Failed to establish SSE connection:", error);
      }
    };

    connectSSE();

    // Cleanup on unmount or auth change
    return () => {
      if (eventSource) {
        console.log("Closing SSE connection");
        eventSource.close();
      }
    };
  }, [isAuthenticated]);
}
