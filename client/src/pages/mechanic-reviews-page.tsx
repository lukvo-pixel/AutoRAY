import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialShare } from "@/components/social-share";

export default function MechanicReviewsPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Star className="h-8 w-8 text-yellow-400" />
            <h1 className="text-3xl font-bold">Reviews & Ratings</h1>
          </div>
          <SocialShare
            title="My Mechanic Shop Reviews"
            description="Check out my customer reviews and ratings"
            itemType="review"
            itemId="my-reviews"
          />
        </div>
        <p className="text-muted-foreground mb-6">View and manage customer reviews</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">Customer Feedback</h2>
          <p className="text-muted-foreground mt-2">Analyze ratings, respond to reviews, and track your reputation metrics.</p>
        </Card>
      </div>
    </div>
  );
}
