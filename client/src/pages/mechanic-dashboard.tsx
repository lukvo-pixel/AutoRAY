import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageSquare, Wrench, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import MechanicCreateListing from "@/pages/mechanic-create-listing";
import type { Mechanics } from "@shared/schema";

const SUBSCRIPTION_TIERS = {
  free: {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Great for getting started",
    features: [
      "Unlimited listings",
      "1 service category",
      "Basic profile",
      "No featured placement",
    ],
  },
  pro: {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Perfect for growing shops",
    features: [
      "Everything in Free +",
      "Up to 5 service categories",
      "Featured placement",
      "Lead notifications",
      "Priority messaging",
      "Analytics dashboard",
    ],
  },
  premium: {
    name: "Premium",
    price: "$79",
    period: "/month",
    description: "For established businesses",
    features: [
      "Everything in Pro +",
      "Unlimited service categories",
      "Premium badge",
      "Priority support",
      "Custom branding",
      "Advanced analytics",
      "Team accounts",
    ],
  },
};

export default function MechanicDashboard() {
  const [, navigate] = useLocation();
  const [upgradingTo, setUpgradingTo] = useState<string | null>(null);
  const [showWizard, setShowWizard] = useState(false);
  const queryClient = useQueryClient();

  const { data: myListingData, refetch } = useQuery({
    queryKey: ["/api/mechanic/my-listing"],
  });

  const mechanic = (myListingData?.mechanic && myListingData.mechanic.status === "active") 
    ? myListingData.mechanic as Mechanics 
    : undefined;

  // Handle successful listing creation
  const handleListingCreated = () => {
    setShowWizard(false);
    setTimeout(() => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
    }, 500);
  };

  const upgradeMutation = useMutation({
    mutationFn: async (tier: string) => {
      const response = await apiRequest("POST", `/api/mechanics/${mechanic?.id}/subscription`, { subscriptionTier: tier });
      return response.json();
    },
    onSuccess: () => {
      refetch();
      setUpgradingTo(null);
    },
  });

  const handleUpgrade = (tier: string) => {
    setUpgradingTo(tier);
    upgradeMutation.mutate(tier);
  };

  if (!mechanic) {
    return (
      <>
        <div className="p-6 max-w-7xl mx-auto flex items-center justify-center min-h-screen">
          <Card className="p-12 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent border-primary/20 text-center space-y-6 max-w-md">
            <div className="flex justify-center">
              <div className="p-4 bg-primary/10 rounded-full">
                <Wrench className="h-16 w-16 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">Start your mechanic business on AutoRAY!</h2>
              <p className="text-muted-foreground text-lg">
                Create your shop profile, showcase your services, and start receiving bookings from customers.
              </p>
            </div>
            <Button size="lg" id="createShopButton" onClick={() => setShowWizard(true)} data-testid="button-create-first-listing" className="h-12 px-8 text-base">
              + Create Your Shop
            </Button>
          </Card>
        </div>

        <Dialog open={showWizard} onOpenChange={setShowWizard}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
            <button
              onClick={() => setShowWizard(false)}
              className="absolute right-4 top-4 z-50 text-muted-foreground hover:text-foreground"
              data-testid="button-close-wizard"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="p-6">
              <MechanicCreateListing onCreated={handleListingCreated} />
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  const currentTier = mechanic.subscriptionTier || "free";
  const isExpired = mechanic.subscriptionExpiresAt
    ? new Date(mechanic.subscriptionExpiresAt) < new Date()
    : false;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Current Status */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Mechanic Dashboard</h1>
        <p className="text-muted-foreground">Manage your listing and subscription</p>
      </div>

      {/* Quick Analytics Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4" data-testid="stat-card-plan">
          <div className="text-xs text-muted-foreground font-semibold">Plan</div>
          <div className="text-lg font-bold mt-2 capitalize">{currentTier}</div>
          <Badge className="mt-2" variant={currentTier === "premium" ? "default" : currentTier === "pro" ? "secondary" : "outline"}>
            {currentTier}
          </Badge>
        </Card>
        <Card className="p-4" data-testid="stat-card-views">
          <div className="text-xs text-muted-foreground font-semibold">Views</div>
          <div className="text-lg font-bold mt-2">{mechanic.views || 0}</div>
        </Card>
        <Card className="p-4" data-testid="stat-card-bookings">
          <div className="text-xs text-muted-foreground font-semibold">Bookings</div>
          <div className="text-lg font-bold mt-2">{mechanic.bookingsRequested || 0}</div>
        </Card>
        <Card className="p-4" data-testid="stat-card-messages">
          <div className="text-xs text-muted-foreground font-semibold">Messages</div>
          <div className="text-lg font-bold mt-2">{mechanic.messagesReceived || 0}</div>
        </Card>
      </div>

      {/* Current Subscription Card */}
      <Card className="p-6 space-y-4 border-primary/20">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold mb-1">Current Subscription</h2>
            <p className="text-muted-foreground text-sm">{mechanic.businessName}</p>
          </div>
          <Badge
            className="text-lg px-3 py-1"
            variant={
              currentTier === "premium"
                ? "default"
                : currentTier === "pro"
                  ? "secondary"
                  : "outline"
            }
            data-testid="badge-current-tier"
          >
            {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}
          </Badge>
        </div>

        {isExpired && currentTier !== "free" && (
          <div className="bg-destructive/10 border border-destructive/20 rounded p-3 text-sm text-destructive">
            Your subscription has expired. Renew to keep your benefits active.
          </div>
        )}

        {mechanic.subscriptionExpiresAt && currentTier !== "free" && !isExpired && (
          <div className="text-sm text-muted-foreground">
            Renews on {new Date(mechanic.subscriptionExpiresAt).toLocaleDateString()}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <div className="text-xs font-semibold text-muted-foreground">Services Offered</div>
            <div className="text-2xl font-bold">{mechanic.services?.length || 0}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-muted-foreground">Leads Received</div>
            <div className="text-2xl font-bold">{mechanic.leadsReceived || 0}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-muted-foreground">Rating</div>
            <div className="text-2xl font-bold">{mechanic.rating || "5.0"}</div>
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            variant="outline"
            onClick={() => navigate(`/mechanic/${mechanic.id}`)}
            data-testid="button-view-profile"
          >
            View Profile
          </Button>
          <Button 
            variant="outline" 
            onClick={() => navigate(`/mechanic/edit/${mechanic.id}`)}
            data-testid="button-edit-listing"
          >
            Edit Listing
          </Button>
        </div>
      </Card>

      {/* EvoSync AI Tools */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">EvoSync AI Tools</h2>
        <p className="text-muted-foreground">Powered by artificial intelligence to boost your business</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 space-y-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-quote-generator">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">AI Quote Generator</h3>
              <p className="text-sm text-muted-foreground">Generate professional service quotes instantly</p>
            </div>
          </Card>
          <Card className="p-6 space-y-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/cost-estimator")} data-testid="card-ai-cost-estimator">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calculator className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">AI Repair Cost Estimator</h3>
              <p className="text-sm text-muted-foreground">Intelligent repair cost estimation</p>
            </div>
          </Card>
          <Card className="p-6 space-y-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/parts-finder")} data-testid="card-ai-parts-finder">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">AI Parts Finder</h3>
              <p className="text-sm text-muted-foreground">Find parts and suppliers automatically</p>
            </div>
          </Card>
          <Card className="p-6 space-y-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/auto-reply")} data-testid="card-ai-auto-reply">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">Auto-Reply System</h3>
              <p className="text-sm text-muted-foreground">AI-powered customer message responses</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Subscription Plans */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Upgrade Your Subscription</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.entries(SUBSCRIPTION_TIERS) as [string, any][]).map(([tierKey, tier]) => {
            const isCurrentTier = currentTier === tierKey;

            return (
              <Card
                key={tierKey}
                className={`p-6 space-y-4 ${
                  isCurrentTier ? "ring-2 ring-primary" : ""
                }`}
                data-testid={`card-plan-${tierKey}`}
              >
                <div>
                  <h3 className="text-xl font-bold">{tier.name}</h3>
                  <p className="text-sm text-muted-foreground">{tier.description}</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">{tier.price}</span>
                    <span className="text-muted-foreground">{tier.period}</span>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  {tier.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full"
                  variant={isCurrentTier ? "outline" : "default"}
                  disabled={isCurrentTier || upgradingTo === tierKey}
                  onClick={() => handleUpgrade(tierKey)}
                  data-testid={`button-${tierKey}-plan`}
                >
                  {upgradingTo === tierKey && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {isCurrentTier ? "Current Plan" : tierKey === "free" ? "Downgrade" : "Upgrade Now"}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
