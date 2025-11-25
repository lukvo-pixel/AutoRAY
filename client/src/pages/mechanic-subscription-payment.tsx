import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const TIER_CONFIG = {
  pro: {
    name: "Pro",
    amount: 2900, // $29 in cents
    features: ["Featured placement", "Lead notifications", "Priority messaging"],
  },
  premium: {
    name: "Premium",
    amount: 7900, // $79 in cents
    features: ["All Pro features", "Premium badge", "Priority support", "Custom branding"],
  },
};

export default function MechanicSubscriptionPayment() {
  const [location] = useLocation();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const { toast } = useToast();

  // Parse query params
  const searchParams = new URLSearchParams(location.split("?")[1]);
  const tier = searchParams.get("tier") as "pro" | "premium" | null;
  const mechanicId = searchParams.get("mechanicId");

  const tierConfig = tier && TIER_CONFIG[tier];

  // Simulate payment processing
  const processPaymentMutation = useMutation({
    mutationFn: async () => {
      // In a real app, this would integrate with Stripe Elements
      // For now, we'll simulate the payment and update the subscription
      const response = await apiRequest(
        `/api/mechanics/${mechanicId}/subscription`,
        "POST",
        {
          subscriptionTier: tier,
        }
      );
      return response.mechanic;
    },
    onSuccess: (mechanic) => {
      setStatus("success");
      toast({
        title: "Success!",
        description: `You've successfully upgraded to ${tier} tier`,
      });

      // Redirect after 2 seconds
      setTimeout(() => {
        // Note: In a real app, you'd use navigate here
        window.location.href = `/mechanics/${mechanicId}`;
      }, 2000);
    },
    onError: (error: any) => {
      setStatus("error");
      setErrorMessage(error.message || "Payment failed. Please try again.");
      toast({
        title: "Payment Failed",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handlePayment = async () => {
    if (!tier || !tierConfig || !mechanicId) {
      setErrorMessage("Invalid subscription details");
      return;
    }

    setStatus("loading");
    processPaymentMutation.mutate();
  };

  if (!tier || !tierConfig) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="text-center py-12 space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-2xl font-bold">Invalid Subscription</h2>
          <p className="text-muted-foreground">The subscription tier is not recognized</p>
          <Button onClick={() => (window.location.href = "/mechanics/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <Card className="p-12 text-center space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          <h2 className="text-2xl font-bold">Payment Successful!</h2>
          <p className="text-muted-foreground">
            Your subscription to {tierConfig.name} tier is now active
          </p>
          <p className="text-sm text-muted-foreground">Redirecting you back...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Upgrade to {tierConfig.name}</h1>
        <p className="text-muted-foreground">Complete your subscription upgrade</p>
      </div>

      <Card className="p-6 space-y-6">
        {/* Order Summary */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Order Summary</h2>

          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Subscription Plan</span>
              <span className="font-semibold">{tierConfig.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Billing Period</span>
              <span className="font-semibold">1 Month</span>
            </div>
            <div className="border-t border-muted pt-3 flex justify-between items-center text-lg">
              <span className="font-bold">Total Due Today</span>
              <span className="font-bold text-primary">
                ${(tierConfig.amount / 100).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Features List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Included Features</h3>
          <div className="space-y-2">
            {tierConfig.features.map((feature, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="h-2 w-2 bg-primary rounded-full" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Info */}
        <div className="space-y-3 p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
          <div className="flex gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900 dark:text-blue-300">
              <p className="font-semibold mb-1">Payment Method</p>
              <p>We accept all major credit/debit cards and digital wallets via Stripe</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {status === "error" && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded text-destructive text-sm">
            {errorMessage}
          </div>
        )}

        {/* Terms */}
        <div className="text-xs text-muted-foreground space-y-2">
          <p>
            • Your subscription will auto-renew monthly unless cancelled
          </p>
          <p>
            • You can cancel anytime from your account settings
          </p>
          <p>
            • Refunds are issued within 7 days of cancellation for the current month
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => window.history.back()}
            disabled={status === "loading"}
            data-testid="button-cancel-payment"
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={status === "loading"}
            onClick={handlePayment}
            data-testid="button-complete-payment"
          >
            {status === "loading" && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            {status === "loading" ? "Processing..." : "Complete Payment"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
