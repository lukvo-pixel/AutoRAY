import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, CheckCircle, XCircle } from "lucide-react";

interface Lead {
  id: string;
  name: string;
  vehicle: string;
  service: string;
  distance: string;
}

interface LeadsFeedProps {
  leads?: Lead[];
  onAccept?: (leadId: string) => void;
  onDecline?: (leadId: string) => void;
}

export function MechanicLeadsFeed({ leads = [], onAccept, onDecline }: LeadsFeedProps) {
  if (leads.length === 0) {
    return (
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">Incoming Leads</h3>
        <Card className="p-8 text-center border-white/10">
          <p className="text-muted-foreground">No incoming leads at the moment</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-white mb-4">Incoming Leads</h3>
      <div className="space-y-2">
        {leads.map((lead) => (
          <Card key={lead.id} className="p-4 border-white/10 hover-elevate">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="font-semibold text-white">{lead.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {lead.vehicle} • {lead.service}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  <MapPin className="h-3 w-3" />
                  {lead.distance}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDecline?.(lead.id)}
                  data-testid={`button-decline-lead-${lead.id}`}
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Decline
                </Button>
                <Button
                  size="sm"
                  onClick={() => onAccept?.(lead.id)}
                  data-testid={`button-accept-lead-${lead.id}`}
                >
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Accept
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
