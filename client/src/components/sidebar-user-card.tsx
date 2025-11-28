import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User } from "@shared/schema";

export function SidebarUserCard() {
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/profile"],
  });
  const [, setLocation] = useLocation();
  const [membershipOpen, setMembershipOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="p-3 w-full rounded-lg bg-gradient-to-br from-primary/5 to-purple-500/5 border border-primary/10 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-primary/20 rounded-full flex-shrink-0"></div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="h-3 bg-primary/20 rounded w-2/3"></div>
            <div className="h-2 bg-primary/10 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const tier = user.subscriptionTier || "free";
  const displayTier = tier.charAt(0).toUpperCase() + tier.slice(1);

  return (
    <div className="space-y-2 w-full">
      {/* User Profile Row - Clickable Direct Link */}
      <div
        onClick={() => setLocation("/profile")}
        className="w-full flex items-center justify-between px-3 py-3 rounded-lg bg-primary/5 hover:bg-primary/10 cursor-pointer transition-all border border-primary/10"
        data-testid="button-user-profile-row"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Avatar className="h-9 w-9 ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
              {user.firstName?.charAt(0) || user.email?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium truncate text-foreground" data-testid="text-sidebar-user-name">
            {user.firstName && user.lastName
              ? `${user.firstName} ${user.lastName}`
              : user.firstName || user.email}
          </span>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 ml-2" />
      </div>

      {/* Membership Collapsible Section */}
      <div className="space-y-1 w-full">
        <button
          onClick={() => setMembershipOpen(!membershipOpen)}
          className="w-full flex items-center justify-between px-3 py-2 text-sm text-blue-400 hover:text-blue-300 hover:bg-primary/5 cursor-pointer transition-all rounded-lg"
          data-testid="button-membership-toggle"
        >
          <span className="font-medium">Membership</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              membershipOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {membershipOpen && (
          <div className="pl-4 pr-3 py-2 space-y-2 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Current Plan:</span>
              <span className="text-blue-400 font-medium capitalize" data-testid="text-subscription-tier">
                {displayTier}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs hover-elevate"
              onClick={() => setLocation("/membership")}
              data-testid="button-manage-membership"
            >
              Manage Membership
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs hover-elevate"
              onClick={() => setLocation("/payment")}
              data-testid="button-payment"
            >
              Payment
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
