import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MechanicAnalyticsCardProps {
  label: string;
  value: number;
  percentChange?: number;
  previousValue?: number;
  icon?: React.ReactNode;
  sparkData?: number[];
  color?: "green" | "orange" | "blue" | "red";
}

export function MechanicAnalyticsCard({
  label,
  value,
  percentChange,
  icon,
  color = "blue",
}: MechanicAnalyticsCardProps) {
  const colorClasses = {
    green: "border-green-500/30 bg-green-500/5 hover:bg-green-500/10",
    orange: "border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10",
    blue: "border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10",
    red: "border-red-500/30 bg-red-500/5 hover:bg-red-500/10",
  };

  const textColorClasses = {
    green: "text-green-400",
    orange: "text-orange-400",
    blue: "text-blue-400",
    red: "text-red-400",
  };

  const isPositive = (percentChange || 0) >= 0;

  return (
    <Card
      className={`p-4 neon-glow-subtle transition-all duration-300 hover-elevate ${colorClasses[color]}`}
      style={{
        boxShadow: `0 0 20px ${
          color === "green"
            ? "rgba(74, 222, 128, 0.1)"
            : color === "orange"
              ? "rgba(251, 146, 60, 0.1)"
              : color === "blue"
                ? "rgba(59, 130, 246, 0.1)"
                : "rgba(239, 68, 68, 0.1)"
        }`,
      }}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              {label}
            </div>
            <div className="text-3xl font-bold mt-2">{value}</div>
          </div>
          {icon && <div className={`text-xl ${textColorClasses[color]}`}>{icon}</div>}
        </div>

        {percentChange !== undefined && (
          <div className="flex items-center gap-1 pt-1">
            {isPositive ? (
              <TrendingUp className={`h-3 w-3 ${textColorClasses[color]}`} />
            ) : (
              <TrendingDown className={`h-3 w-3 ${textColorClasses[color]}`} />
            )}
            <span
              className={`text-xs font-semibold ${
                isPositive ? textColorClasses.green : textColorClasses.red
              }`}
            >
              {isPositive ? "+" : ""}
              {percentChange}% this week
            </span>
          </div>
        )}

        <div className="h-1 w-full bg-muted/20 rounded-full overflow-hidden mt-2">
          <div
            className={`h-full bg-gradient-to-r from-${color}-500 to-${color}-400 rounded-full`}
            style={{
              width: `${Math.min(value / 100, 1) * 100}%`,
              background: `linear-gradient(to right, ${
                color === "green"
                  ? "rgba(74, 222, 128, 0.8)"
                  : color === "orange"
                    ? "rgba(251, 146, 60, 0.8)"
                    : color === "blue"
                      ? "rgba(59, 130, 246, 0.8)"
                      : "rgba(239, 68, 68, 0.8)"
              }, ${
                color === "green"
                  ? "rgba(74, 222, 128, 0.5)"
                  : color === "orange"
                    ? "rgba(251, 146, 60, 0.5)"
                    : color === "blue"
                      ? "rgba(59, 130, 246, 0.5)"
                      : "rgba(239, 68, 68, 0.5)"
              })`,
            }}
          />
        </div>
      </div>
    </Card>
  );
}
