import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Share2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialShare } from "@/components/social-share";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useMechanicContext } from "@/contexts/mechanic-context";
import type { MechanicReview } from "@shared/schema";

export default function MechanicReviewsPage() {
  const { mechanicId } = useMechanicContext();

  // Fetch reviews for this mechanic
  const { data: reviewsData = { reviews: [] }, isLoading, isError } = useQuery<{ reviews: MechanicReview[] }>({
    queryKey: ["/api/mechanics", mechanicId, "reviews"],
    queryFn: async () => {
      if (!mechanicId) return { reviews: [] };
      const response = await apiRequest("GET", `/api/mechanics/${mechanicId}/reviews`);
      return response.json();
    },
    enabled: !!mechanicId,
    retry: 1,
  });

  const reviews = reviewsData.reviews || [];
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Star className="h-8 w-8 text-cyan-300" />
            <h1 className="text-3xl font-bold text-white/90">Reviews & Ratings</h1>
          </div>
          <SocialShare
            title="My Mechanic Shop Reviews"
            description="Check out my customer reviews and ratings"
            itemType="review"
            itemId="my-reviews"
          />
        </div>

        <p className="text-white/50">View and manage customer reviews</p>

        {isLoading && !mechanicId ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
          </div>
        ) : isError ? (
          <Card className="p-8 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <AlertCircle className="h-12 w-12 text-red-400" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-white/70">Error loading reviews</h3>
                <p className="text-white/50 max-w-sm">We couldn't load your reviews. Please try again.</p>
              </div>
            </div>
          </Card>
        ) : reviews.length === 0 ? (
          // Empty State
          <Card className="p-8 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Star className="h-12 w-12 text-white/20" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-white/70">No reviews yet</h3>
                <p className="text-white/50 max-w-sm">
                  Once customers review your shop, they'll appear here. Keep providing great service to build positive feedback!
                </p>
              </div>
            </div>
          </Card>
        ) : (
          // Reviews Grid
          <>
            {/* Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-6 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
                <p className="text-white/60 text-sm mb-2">Average Rating</p>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-cyan-300">{averageRating}</span>
                  <div className="flex gap-1 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(Number(averageRating))
                            ? "fill-cyan-300 text-cyan-300"
                            : "text-white/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
                <p className="text-white/60 text-sm mb-2">Total Reviews</p>
                <p className="text-4xl font-bold text-white/90">{reviews.length}</p>
              </Card>

              <Card className="p-6 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
                <p className="text-white/60 text-sm mb-2">5-Star Reviews</p>
                <p className="text-4xl font-bold text-white/90">
                  {reviews.filter(r => r.rating === 5).length}
                </p>
              </Card>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card
                  key={review.id}
                  className="p-6 bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.3)] space-y-4"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-white/90">{review.userId}</p>
                      <p className="text-xs text-white/40">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }) : "Unknown date"}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < (review.rating || 0)
                              ? "fill-cyan-300 text-cyan-300"
                              : "text-white/20"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Rating Badge */}
                  <Badge className="bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs">
                    {review.rating} out of 5
                  </Badge>

                  {/* Review Text */}
                  <p className="text-white/70 leading-relaxed">{review.reviewText}</p>

                  {/* Review Images */}
                  {review.reviewImages && review.reviewImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      {review.reviewImages.map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Review image ${idx + 1}`}
                          className="rounded-lg object-cover h-24 w-full"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/placeholder.jpg";
                          }}
                        />
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
