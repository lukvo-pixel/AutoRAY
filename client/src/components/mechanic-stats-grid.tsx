import { Card } from "@/components/ui/card";
import { Zap, Calendar, MessageCircle, Star } from "lucide-react";
import type { Mechanics } from "@shared/schema";

interface MechanicStatsGridProps {
  mechanic: Mechanics;
  messageCount?: number;
}

export function MechanicStatsGrid({ mechanic, messageCount = 0 }: MechanicStatsGridProps) {
  const stats = [
    {
      label: "Leads",
      value: mechanic.leadsReceived || 0,
      icon: Zap,
      color: "text-blue-400",
    },
    {
      label: "Bookings",
      value: mechanic.bookingsRequested || 0,
      icon: Calendar,
      color: "text-purple-400",
    },
    {
      label: "Messages",
      value: messageCount,
      icon: MessageCircle,
      color: "text-cyan-400",
    },
    {
      label: "Rating",
      value: `${mechanic.rating || 5.0} ★`,
      icon: Star,
      color: "text-yellow-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={idx} className="p-4 border-white/10 hover-elevate">
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground">{stat.label}</span>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </Card>
        );
      })}
    </div>
  );
}
