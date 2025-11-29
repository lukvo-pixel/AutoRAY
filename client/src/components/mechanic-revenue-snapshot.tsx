import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, AlertCircle } from "lucide-react";

interface RevenueSnapshotProps {
  monthlyRevenue?: number;
  upcomingEarnings?: number;
  unpaidWork?: number;
  conversionRate?: number;
}

export function MechanicRevenueSnapshot({
  monthlyRevenue = 3420,
  upcomingEarnings = 1250,
  unpaidWork = 890,
  conversionRate = 42,
}: RevenueSnapshotProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {/* Monthly Revenue */}
      <Card className="p-4 border-green-500/30 bg-green-500/5 hover:bg-green-500/10 hover-elevate transition-all">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-xs font-semibold text-muted-foreground uppercase">Monthly Revenue</div>
            <div className="text-2xl font-bold text-green-400 mt-1">${monthlyRevenue.toLocaleString()}</div>
          </div>
          <DollarSign className="h-5 w-5 text-green-400" />
        </div>
        <div className="text-xs text-muted-foreground">+12% vs last month</div>
      </Card>

      {/* Upcoming Earnings */}
      <Card className="p-4 border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 hover-elevate transition-all">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-xs font-semibold text-muted-foreground uppercase">Upcoming Earnings</div>
            <div className="text-2xl font-bold text-blue-400 mt-1">${upcomingEarnings.toLocaleString()}</div>
          </div>
          <TrendingUp className="h-5 w-5 text-blue-400" />
        </div>
        <div className="text-xs text-muted-foreground">From pending jobs</div>
      </Card>

      {/* Unpaid Work */}
      <Card className="p-4 border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10 hover-elevate transition-all">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-xs font-semibold text-muted-foreground uppercase">Unpaid Work</div>
            <div className="text-2xl font-bold text-orange-400 mt-1">${unpaidWork.toLocaleString()}</div>
          </div>
          <AlertCircle className="h-5 w-5 text-orange-400" />
        </div>
        <div className="text-xs text-muted-foreground">Follow up pending</div>
      </Card>

      {/* Conversion Rate */}
      <Card className="p-4 border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 hover-elevate transition-all">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-xs font-semibold text-muted-foreground uppercase">Conversion</div>
            <div className="text-2xl font-bold text-purple-400 mt-1">{conversionRate}%</div>
          </div>
          <Clock className="h-5 w-5 text-purple-400" />
        </div>
        <div className="text-xs text-muted-foreground">Leads to bookings</div>
      </Card>
    </div>
  );
}
