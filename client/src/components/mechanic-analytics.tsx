import { Card } from "@/components/ui/card";

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}

export function AnalyticsCard({ title, value, subtitle }: AnalyticsCardProps) {
  return (
    <Card className="p-4 border-white/10">
      <div className="text-xs font-semibold text-muted-foreground mb-2">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-xs text-muted-foreground mt-2">{subtitle}</div>}
    </Card>
  );
}

interface MechanicAnalyticsProps {
  topService?: string;
  avgCompletionTime?: string;
  avgQuoteAmount?: string;
  repeatCustomerRate?: string;
}

export function MechanicAnalytics({
  topService = "Brake Repair",
  avgCompletionTime = "2.4 hrs",
  avgQuoteAmount = "$187",
  repeatCustomerRate = "38%",
}: MechanicAnalyticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
      <AnalyticsCard title="Top Service" value={topService} />
      <AnalyticsCard title="Avg Completion" value={avgCompletionTime} />
      <AnalyticsCard title="Avg Quote" value={avgQuoteAmount} />
      <AnalyticsCard title="Repeat Customers" value={repeatCustomerRate} />
    </div>
  );
}
