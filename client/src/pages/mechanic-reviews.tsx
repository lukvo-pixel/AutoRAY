import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Star, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useMechanicContext } from "@/contexts/mechanic-context";
import type { MechanicReview } from "@shared/schema";

export default function MechanicReviews() {
  const { mechanicId } = useMechanicContext();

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

  if (isLoading && !mechanicId) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-300" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8">
        <p className="text-red-400 text-sm">Error loading reviews. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white/90">Reviews</h1>
        <p className="text-white/50">View and respond to customer reviews</p>
      </div>

      {reviews.length === 0 ? (
        <Card className="p-8 rounded-xl border border-white/10 bg-white/3 backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Star className="h-12 w-12 text-white/20" />
            <p className="text-center font-medium text-white/50">
              No reviews yet. Great service will bring reviews naturally!
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card
              key={review.id}
              className="p-4 bg-white/3 backdrop-blur-xl border border-white/10 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-white/80">{review.userId}</p>
                  <p className="text-xs text-white/40">
                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : "Unknown date"}
                  </p>
                </div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < (review.rating || 0)
                          ? "fill-cyan-300 text-cyan-300"
                          : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-white/60 text-sm">{review.reviewText}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
