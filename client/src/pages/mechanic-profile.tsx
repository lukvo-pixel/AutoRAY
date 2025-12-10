import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { MapPin, Phone, Globe, Wrench, Award, Clock, MessageSquare, ArrowLeft, Trash2, Loader2, MessageCircle, CalendarPlus, Star, Send, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import type { Mechanics, MechanicReview } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { BookingModal } from "@/components/booking-modal";
import { MechanicRating } from "@/components/mechanic-rating";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export default function MechanicProfile() {
  const [match, params] = useRoute("/explore/mechanics/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const { isAuthenticated, user } = useAuth();

  const { data, isLoading, refetch: refetchMechanic } = useQuery<{ mechanic: Mechanics }>({
    queryKey: ["/api/mechanics", params?.id],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/mechanics/${params?.id}`);
      const json = await response.json();
      return json;
    },
    enabled: !!params?.id,
  });

  const { data: reviewsData = { reviews: [] }, refetch: refetchReviews } = useQuery<{ reviews: MechanicReview[] }>({
    queryKey: ["/api/mechanics", params?.id, "reviews"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/mechanics/${params?.id}/reviews`);
      return response.json();
    },
    enabled: !!params?.id,
  });

  const mechanic = data?.mechanic;
  const gallery = (mechanic?.gallery as string[]) || [];
  const tags = (mechanic?.tags as string[]) || ["Brakes", "Oil Change", "Suspension", "Diagnostics"];
  const distance = mechanic?.distance || "2.4 miles away";

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/mechanics/${mechanic?.id}`);
      return response.json();
    },
    onSuccess: () => {
      setShowDeleteConfirm(false);
      toast({
        title: "Shop deleted",
        description: "Your shop listing has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      navigate("/mechanic");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete shop",
        variant: "destructive",
      });
    },
  });

  const startChatMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chat/start", { mechanicId: mechanic?.id });
      return response.json();
    },
    onSuccess: () => {
      navigate("/chat");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start chat",
        variant: "destructive",
      });
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      if (!mechanic?.id || !user?.id) throw new Error("Missing required data");
      const response = await apiRequest("POST", `/api/mechanics/${mechanic.id}/reviews`, {
        rating: reviewRating,
        reviewText,
        mechanicId: mechanic.id,
        userId: user.id,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review posted",
        description: "Thank you for your review!",
      });
      setShowReviewModal(false);
      setReviewText("");
      setReviewRating(5);
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics", params?.id, "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics", params?.id] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!mechanic) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-12 text-center space-y-4">
          <Wrench className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">Mechanic not found</h2>
          <p className="text-muted-foreground">The mechanic you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="px-6 pt-6 pb-8 max-w-6xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/explore/mechanics")}
          data-testid="button-back-dashboard"
          className="text-white/60 hover:text-white mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Find Mechanics
        </Button>

        {/* Banner Image */}
        <div className="relative w-full h-72 overflow-hidden rounded-3xl mb-6 shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
          <img
            src={mechanic.coverImageUrl || "/placeholder-mechanic.jpg"}
            className="w-full h-full object-cover"
            alt="Shop banner"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-mechanic.jpg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/50"></div>
        </div>

        {/* Header Block - Glass Theme */}
        <div className="rounded-3xl bg-white/3 backdrop-blur-xl border border-white/10 p-8 space-y-4 shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
          <h1 className="text-white/90 text-3xl font-semibold">{mechanic.businessName}</h1>
          
          <div className="text-cyan-300/70 text-lg">
            {mechanic.rating && (
              <>
                <MechanicRating rating={mechanic.rating} showHover={false} />
                {(mechanic.reviewCount ?? 0) > 0 && <span className="text-white/50 ml-2">({mechanic.reviewCount} reviews)</span>}
              </>
            )}
          </div>

          <div className="text-white/50 flex items-center gap-2">
            <span>📍</span>
            <span>{distance}</span>
          </div>

          {mechanic.description && (
            <p className="text-white/60 text-sm leading-relaxed">{mechanic.description}</p>
          )}

          {/* Shop Tags */}
          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-white/70 text-xs backdrop-blur-md"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Verified Badge */}
          {mechanic.isVerified === 1 && (
            <div className="flex gap-2 pt-2">
              <Badge className="bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs">
                ✓ Verified Shop
              </Badge>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          {isAuthenticated && (
            <Button 
              onClick={() => setShowBookingModal(true)}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/20 text-white/90 hover:from-cyan-500/30 hover:to-purple-500/30"
              data-testid="button-book-appointment"
            >
              <CalendarPlus className="h-4 w-4 mr-2" />
              Book Appointment
            </Button>
          )}
          {isAuthenticated && (
            <Button 
              onClick={() => startChatMutation.mutate()}
              disabled={startChatMutation.isPending}
              className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white"
              data-testid="button-message-mechanic"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              {startChatMutation.isPending ? "Starting..." : "Message"}
            </Button>
          )}
          {isAuthenticated && (
            <Button 
              onClick={() => setShowReviewModal(true)}
              className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white"
              data-testid="button-write-review"
            >
              <Star className="h-4 w-4 mr-2" />
              Write Review
            </Button>
          )}
          {mechanic.phone && (
            <a href={`tel:${mechanic.phone}`}>
              <Button className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white" data-testid="button-call-mechanic">
                <Phone className="h-4 w-4 mr-2" />
                Call Now
              </Button>
            </a>
          )}
        </div>

        {/* Services Section */}
        {((mechanic.servicesDetail && mechanic.servicesDetail.length > 0) || (mechanic.services && mechanic.services.length > 0)) && (
          <div className="mt-8 bg-white/3 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
            <h2 className="text-white/80 text-xl font-semibold mb-4 flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Services
            </h2>
            {mechanic.servicesDetail && mechanic.servicesDetail.length > 0 ? (
              <div className="space-y-2">
                {(mechanic.servicesDetail as any[]).map((service: any, i: number) => (
                  <div key={i} className="flex justify-between text-white/60 py-2 border-b border-white/5 last:border-0">
                    <span>{service.name}</span>
                    <span className="text-cyan-300/70">${service.minPrice}–${service.maxPrice}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {mechanic.services && mechanic.services.map((service: string, i: number) => (
                  <div key={i} className="flex justify-between text-white/60 py-2 border-b border-white/5 last:border-0">
                    <span>{service}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Business Hours Section */}
        <div className="mt-8 bg-white/3 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
          <h2 className="text-white/80 text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Business Hours
          </h2>
          <div className="space-y-2">
            <div className="flex justify-between text-white/60 py-2 border-b border-white/5">
              <span>Monday - Friday</span>
              <span>8:00 AM - 6:00 PM</span>
            </div>
            <div className="flex justify-between text-white/60 py-2 border-b border-white/5">
              <span>Saturday</span>
              <span>9:00 AM - 5:00 PM</span>
            </div>
            <div className="flex justify-between text-white/60 py-2">
              <span>Sunday</span>
              <span>Closed</span>
            </div>
          </div>
        </div>

        {/* Gallery */}
        {gallery.length > 0 && (
          <div className="mt-8">
            <h2 className="text-white/80 text-xl font-semibold mb-4">Gallery</h2>
            <div className="grid grid-cols-3 gap-4">
              {gallery.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  className="rounded-xl object-cover h-28 w-full shadow-[0_0_15px_rgba(0,0,0,0.3)]"
                  alt={`Gallery ${idx}`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder-mechanic.jpg";
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendation Box */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
          <h3 className="text-white/90 font-semibold text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-cyan-300" />
            EvoSync Recommendation
          </h3>
          <p className="text-white/60 mt-2 text-sm">
            Based on vehicle diagnostics and service history, this shop is an excellent match for comprehensive maintenance and repairs. Their verified expertise and customer ratings align with your automotive needs.
          </p>
        </div>

        {/* Reviews Section */}
        <div className="mt-8 bg-white/3 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-[0_10px_50px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-2 mb-6">
            <Star className="h-5 w-5 fill-cyan-300 text-cyan-300" />
            <h2 className="text-white/80 text-xl font-semibold">Customer Reviews</h2>
          </div>

          {reviewsData.reviews.length > 0 ? (
            <div className="space-y-4">
              {reviewsData.reviews.map((review: MechanicReview) => (
                <div key={review.id} className="p-4 bg-white/5 rounded-lg border border-white/5 space-y-2">
                  <div className="flex items-start justify-between">
                    <p className="font-semibold text-sm text-white/80">{review.userId}</p>
                    <p className="text-xs text-white/40">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-cyan-300 text-cyan-300" />
                    ))}
                    {[...Array(5 - review.rating)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 text-white/20" />
                    ))}
                  </div>
                  <p className="text-sm text-white/60">{review.reviewText}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/40 text-center py-6">No reviews yet. Be the first to review this shop!</p>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Shop</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this shop? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                data-testid="button-cancel-delete-profile"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                data-testid="button-confirm-delete-profile"
              >
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Write Review Modal */}
        <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
          <DialogContent data-testid="dialog-write-review">
            <DialogHeader>
              <DialogTitle>Write a Review</DialogTitle>
              <DialogDescription>
                Share your experience with {mechanic?.businessName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold">Rating</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="transition-transform hover:scale-110"
                      data-testid={`button-star-${star}`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewRating
                            ? "fill-cyan-300 text-cyan-300"
                            : "text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold">Your Review</p>
                <Textarea
                  placeholder="Tell us about your experience..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="min-h-24"
                  data-testid="textarea-review"
                />
                <p className="text-xs text-white/40">
                  Minimum 5 characters • Maximum 5000 characters
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowReviewModal(false)}
                data-testid="button-cancel-review"
              >
                Cancel
              </Button>
              <Button
                onClick={() => submitReviewMutation.mutate()}
                disabled={reviewText.length < 5 || submitReviewMutation.isPending}
                className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/20 text-white/90 hover:from-cyan-500/30 hover:to-purple-500/30"
                data-testid="button-submit-review"
              >
                {submitReviewMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Post Review
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Booking Modal */}
        {mechanic && (
          <BookingModal
            open={showBookingModal}
            onOpenChange={setShowBookingModal}
            prefilledMechanic={mechanic}
          />
        )}
      </div>
    </>
  );
}
