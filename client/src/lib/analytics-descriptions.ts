export function generateAnalyticsDescription(type: string, value: string): string {
  const valueStr = String(value).toLowerCase();

  switch (type) {
    case "summary":
      if (valueStr.includes("excellent")) {
        return "EvoSync AI reports stable system performance with no major anomalies. Current metrics align with expected patterns.";
      } else if (valueStr.includes("good")) {
        return "EvoSync AI reports stable system performance with no major anomalies. Current metrics align with expected patterns.";
      } else if (valueStr.includes("fair")) {
        return "EvoSync detected slight deviations in wear patterns. Not urgent, but worth monitoring.";
      } else {
        return "System diagnostics indicate multiple degraded components requiring attention.";
      }

    case "drivingBehavior":
      if (valueStr.includes("safe")) {
        return "Driving behavior remains smooth and low-stress, reducing long-term wear on engine and drivetrain components.";
      } else if (valueStr.includes("moderate")) {
        return "Moderate acceleration and braking patterns detected. Consistent with normal driving habits.";
      } else {
        return "Frequent hard braking and acceleration patterns detected. This increases wear on drivetrain and brakes.";
      }

    case "efficiencyTrends":
      if (valueStr.includes("+")) {
        return "Efficiency has improved over the last 30 days based on fuel usage and drive-time analysis. Your vehicle is running optimally.";
      } else if (valueStr.includes("-")) {
        return "EvoSync detected higher fuel consumption and increased idle time. Consider checking tires and filters.";
      } else {
        return "Efficiency metrics remain stable over the last 30 days.";
      }

    case "anomaliesDetected":
      if (valueStr.includes("0")) {
        return "No irregularities detected in the vehicle's telemetry stream. All systems operating within normal parameters.";
      } else if (valueStr.includes("1 ")) {
        return "EvoSync identified one unusual data spike in the system. Diagnostics recommended for peace of mind.";
      } else {
        return "EvoSync identified unusual data spikes in the system. Comprehensive diagnostics recommended.";
      }

    case "recommendedActions":
      return "These actions help maintain long-term system stability and reduce future repair costs. Follow EvoSync recommendations to maximize vehicle lifespan.";

    case "fraudStatus":
      if (valueStr.includes("clean")) {
        return "VIN, odometer, and historical records match across verified databases. Vehicle history is legitimate.";
      } else {
        return "Potential discrepancies found in service history data. Review records for accuracy.";
      }

    case "resaleValue":
      return `Based on current market data for similar vehicles. Actual value may vary by condition and local market conditions.`;

    case "safetyRecalls":
      if (valueStr.includes("0 ")) {
        return "No open recalls were found for this vehicle based on national recall databases. Your vehicle is safe to operate.";
      } else {
        return "Open recalls detected. Contact your dealership to schedule service appointments immediately.";
      }

    case "drivingRisk":
      if (valueStr.includes("70")) {
        return "Risk score indicates cautious driving habits. This typically results in lower insurance premiums and reduced maintenance costs.";
      } else if (valueStr.includes("50")) {
        return "Risk score reflects normal driving patterns. Maintain safe habits to keep insurance rates favorable.";
      } else {
        return "Higher risk score may increase insurance premiums. Consider defensive driving techniques to improve score.";
      }

    default:
      return "AI analysis in progress. Check back for detailed insights.";
  }
}
