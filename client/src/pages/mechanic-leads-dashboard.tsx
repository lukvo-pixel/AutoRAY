import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Phone, MapPin, Calendar, Loader2 } from "lucide-react";

export default function MechanicLeadsDashboard() {
  const [, navigate] = useLocation();

  const { data: mechanicsListData } = useQuery({
    queryKey: ["/api/mechanics"],
  });

  const { data: userMechanicsData } = useQuery({
    queryKey: ["/api/mechanics/user/:userId"],
  });

  const mechanicsList = Array.isArray(mechanicsListData) ? mechanicsListData : mechanicsListData?.mechanics || [];
  const userMechanics = Array.isArray(userMechanicsData) ? userMechanicsData : userMechanicsData?.mechanics || [];

  const mechanic = userMechanics[0] as any;

  const { data: leadsData, isLoading } = useQuery({
    queryKey: ["/api/service-requests/mechanic", mechanic?.id],
    enabled: !!mechanic?.id,
  });

  const leads = Array.isArray(leadsData) ? leadsData : leadsData?.serviceRequests || [];

  if (!mechanic) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12 space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">No Mechanic Listing</h2>
          <p className="text-muted-foreground">Create a mechanic listing to receive leads</p>
          <Button onClick={() => navigate("/mechanics/new")} data-testid="button-create-listing">
            Create Listing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold mb-2">Service Leads</h1>
          <p className="text-muted-foreground">Manage incoming service requests from vehicle owners</p>
        </div>
        {mechanic.subscriptionTier === "free" && (
          <Badge variant="outline" className="text-xs" data-testid="badge-free-tier-limit">
            Upgrade to receive lead notifications
          </Badge>
        )}
      </div>

      {/* Lead Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Total Leads</div>
          <div className="text-3xl font-bold">{mechanic.leadsReceived || 0}</div>
        </Card>
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Subscription Status</div>
          <div className="font-semibold capitalize">{mechanic.subscriptionTier} Tier</div>
          {mechanic.subscriptionExpiresAt && mechanic.subscriptionTier !== "free" && (
            <div className="text-xs text-muted-foreground">
              Renews {new Date(mechanic.subscriptionExpiresAt).toLocaleDateString()}
            </div>
          )}
        </Card>
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Notifications</div>
          <div className={`font-semibold ${mechanic.leadNotificationsEnabled ? "text-green-600" : "text-muted-foreground"}`}>
            {mechanic.leadNotificationsEnabled ? "✓ Enabled" : "Disabled"}
          </div>
          {mechanic.subscriptionTier === "free" && (
            <div className="text-xs text-muted-foreground">
              (Upgrade to activate)
            </div>
          )}
        </Card>
      </div>

      {/* Incoming Leads */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : leads.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-semibold">No Leads Yet</h3>
          <p className="text-muted-foreground">
            {mechanic.subscriptionTier === "free"
              ? "Upgrade to Pro or Premium to receive leads and notifications"
              : "Leads will appear here when vehicle owners request your services"}
          </p>
          {mechanic.subscriptionTier === "free" && (
            <Button
              onClick={() => navigate("/mechanics/dashboard")}
              data-testid="button-upgrade-from-leads"
            >
              Upgrade Plan
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead: any, i: number) => (
            <Card
              key={i}
              className="p-4 space-y-3 hover-elevate"
              data-testid={`card-lead-${i}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{lead.partName}</h3>
                  <p className="text-sm text-muted-foreground">{lead.serviceType}</p>
                </div>
                <Badge variant="secondary" data-testid={`badge-lead-status-${i}`}>
                  Pending
                </Badge>
              </div>

              <div className="space-y-1 text-sm">
                {lead.notes && <p className="text-muted-foreground">{lead.notes}</p>}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(lead.date).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  data-testid={`button-contact-lead-${i}`}
                >
                  Contact Owner
                </Button>
                <Button size="sm" className="flex-1" data-testid={`button-accept-lead-${i}`}>
                  Accept Lead
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upgrade CTA */}
      {mechanic.subscriptionTier === "free" && (
        <Card className="p-6 bg-primary/5 border-primary/20 space-y-4">
          <div>
            <h3 className="font-bold mb-1">Upgrade to Pro or Premium</h3>
            <p className="text-sm text-muted-foreground">
              Get instant SMS notifications, featured placement, and unlimited service categories
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/mechanics/subscription?tier=pro&mechanicId=" + mechanic.id)}
              data-testid="button-upgrade-pro-from-leads"
            >
              Pro - $29/mo
            </Button>
            <Button
              onClick={() => navigate("/mechanics/subscription?tier=premium&mechanicId=" + mechanic.id)}
              data-testid="button-upgrade-premium-from-leads"
            >
              Premium - $79/mo
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
