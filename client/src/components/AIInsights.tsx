import React from "react";

interface AIInsightsProps {
  predictiveAlerts?: number;
  status?: string;
  fleetCount?: number;
  ready?: boolean;
}

const AIInsights: React.FC<AIInsightsProps> = ({
  predictiveAlerts = 0,
  status = "Active",
  fleetCount = 1,
  ready = true,
}) => {
  return (
    <div
      className="glass-card rounded-xl p-4 mb-4 text-white border border-white/10 bg-white/5 backdrop-blur-md"
      style={{
        boxShadow: "0 0 20px rgba(0, 200, 255, 0.15)",
      }}
    >
      <h3 className="text-lg font-semibold mb-3">AI Insights</h3>

      <div className="space-y-3">
        <InsightRow label="Predictive Alerts" value={`${predictiveAlerts} alerts`} />
        <InsightRow label="Status" value={status} />
        <InsightRow label="Fleet" value={`${fleetCount} vehicle`} />
        <InsightRow label="Ready" value={ready ? "Chat" : "Offline"} />
      </div>
    </div>
  );
};

const InsightRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between text-sm text-gray-300">
    <span>{label}</span>
    <span className="text-cyan-300">{value}</span>
  </div>
);

export default AIInsights;
