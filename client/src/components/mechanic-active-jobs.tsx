import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ActiveJob {
  id: string;
  customerName: string;
  vehicle: string;
  service: string;
  status: "in-progress" | "pending" | "completed";
  estimatedCompletion: string;
}

interface ActiveJobsProps {
  jobs?: ActiveJob[];
}

const statusColors = {
  "in-progress": "bg-blue-500/20 text-blue-300",
  pending: "bg-yellow-500/20 text-yellow-300",
  completed: "bg-green-500/20 text-green-300",
};

export function MechanicActiveJobs({ jobs = [] }: ActiveJobsProps) {
  if (jobs.length === 0) {
    return (
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">Active Jobs</h3>
        <Card className="p-8 text-center border-white/10">
          <p className="text-muted-foreground">No active jobs at the moment</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-white mb-4">Active Jobs</h3>
      <div className="space-y-2">
        {jobs.map((job) => (
          <Card key={job.id} className="p-4 border-white/10 hover-elevate">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="font-semibold text-white">{job.customerName}</div>
                <div className="text-sm text-muted-foreground">
                  {job.vehicle} • {job.service}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={statusColors[job.status]}>
                  {job.status.replace("-", " ")}
                </Badge>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Est. Complete</div>
                  <div className="text-sm font-semibold">{job.estimatedCompletion}</div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
