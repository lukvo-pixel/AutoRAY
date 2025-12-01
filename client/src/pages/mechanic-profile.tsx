import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { MapPin, Phone, Globe, Wrench, Award, Clock, MessageSquare, ArrowLeft, Trash2, Loader2, MessageCircle, CalendarPlus, Star, Send } from "lucide-react";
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
      console.log("[MechanicProfile] Fetching mechanic:", params?.id);
      const response = await apiRequest("GET", `/api/mechanics/${params?.id}`);
      const json = await response.json();
      console.log("[MechanicProfile] ✓ Mechanic loaded:", {
        id: json.mechanic?.id,
        hasServicesDetail: !!json.mechanic?.servicesDetail,
        servicesCount: json.mechanic?.servicesDetail?.length || 0,
      });
      return json;
    },
    enabled: !!params?.id,
  });

  // Get reviews for this mechanic
  const { data: reviewsData = { reviews: [] }, refetch: refetchReviews } = useQuery<{ reviews: MechanicReview[] }>({
    queryKey: ["/api/mechanics", params?.id, "reviews"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/mechanics/${params?.id}/reviews`);
      return response.json();
    },
    enabled: !!params?.id,
  });

  const mechanic = data?.mechanic;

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
      refetchReviews();
      refetchMechanic();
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
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Back Button - Fixed to go to Find Mechanics */}
        <Button
          variant="ghost"
          onClick={() => navigate("/explore/mechanics")}
          data-testid="button-back-dashboard"
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Find Mechanics
        </Button>

        {/* Header */}
        <Card className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{mechanic.businessName}</h1>
            <div className="flex items-center gap-2 mt-2">
              <MechanicRating rating={mechanic.rating} showHover={false} />
              {(mechanic.reviewCount ?? 0) > 0 && (
                <span className="text-muted-foreground">({mechanic.reviewCount} reviews)</span>
              )}
            </div>
          </div>
        </div>

        {mechanic.description && (
          <div className="bg-primary/5 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">About This Shop</h3>
            <p className="text-muted-foreground">{mechanic.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(mechanic.city || mechanic.state || mechanic.address) && (
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <div className="font-semibold">Location</div>
                <div className="text-muted-foreground">
                  {mechanic.city && mechanic.state 
                    ? `${mechanic.city}, ${mechanic.state}` 
                    : mechanic.city || mechanic.state || mechanic.address}
                </div>
                {mechanic.latitude && mechanic.longitude && (
                  <a
                    href={`https://maps.google.com/?q=${mechanic.latitude},${mechanic.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-sm"
                  >
                    Open in Maps
                  </a>
                )}
              </div>
            </div>
          )}

          {mechanic.phone && (
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <div className="font-semibold">Phone</div>
                <a href={`tel:${mechanic.phone}`} className="text-primary hover:underline">
                  {mechanic.phone}
                </a>
              </div>
            </div>
          )}

          {mechanic.website && (
            <div className="flex items-start gap-3">
              <Globe className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <div className="font-semibold">Website</div>
                <a
                  href={mechanic.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline break-all"
                >
                  {mechanic.website}
                </a>
              </div>
            </div>
          )}

          {mechanic.yearsInBusiness && (
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <div className="font-semibold">Experience</div>
                <div className="text-muted-foreground">
                  {mechanic.yearsInBusiness} years in business
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-4">
          {isAuthenticated && (
            <Button 
              onClick={() => setShowBookingModal(true)}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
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
              className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              data-testid="button-message-mechanic"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              {startChatMutation.isPending ? "Starting..." : "Message"}
            </Button>
          )}
          {isAuthenticated && (
            <Button 
              onClick={() => setShowReviewModal(true)}
              className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              data-testid="button-write-review"
            >
              <Star className="h-4 w-4 mr-2" />
              Write Review
            </Button>
          )}
          {mechanic.phone && (
            <a href={`tel:${mechanic.phone}`} className="flex-1">
              <Button className="w-full" variant="outline" data-testid="button-call-mechanic">
                <Phone className="h-4 w-4 mr-2" />
                Call Now
              </Button>
            </a>
          )}
          {mechanic.website && (
            <a href={mechanic.website} target="_blank" rel="noopener noreferrer" className="flex-1">
              <Button variant="outline" className="w-full" data-testid="button-visit-website">
                <Globe className="h-4 w-4 mr-2" />
                Visit Website
              </Button>
            </a>
          )}
          {/* PERMISSION CHECK: Only show Delete Shop button to the owner */}
          {user?.id === mechanic.userId && (
            <Button
              variant="destructive"
              onClick={() => setShowDeleteConfirm(true)}
              data-testid="button-delete-shop"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Shop
            </Button>
          )}
        </div>
      </Card>

      {/* Photo Gallery */}
      {mechanic.photos && mechanic.photos.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Shop Gallery</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mechanic.photos.map((photo: string, i: number) => (
              <div
                key={i}
                className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted"
              >
                <img
                  src={photo}
                  alt={`Shop photo ${i + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Reviews Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              Customer Reviews
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {mechanic.rating ? `${mechanic.rating} average rating • ` : ""}{reviewsData.reviews.length} reviews
            </p>
          </div>
        </div>

        {reviewsData.reviews.length > 0 ? (
          <div className="space-y-4">
            {reviewsData.reviews.map((review: MechanicReview) => (
              <div key={review.id} className="p-4 bg-secondary/50 rounded-lg border border-border/50">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{review.userId}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      ))}
                      {[...Array(5 - review.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 text-muted-foreground" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm text-foreground/90">{review.reviewText}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">No reviews yet. Be the first to review this shop!</p>
        )}
      </Card>

      {/* Services */}
      {((mechanic.servicesDetail && mechanic.servicesDetail.length > 0) || (mechanic.services && mechanic.services.length > 0)) && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Services Offered
          </h2>
          {mechanic.servicesDetail && mechanic.servicesDetail.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Display ALL services */}
              {(mechanic.servicesDetail as any[]).map((service: any, i: number) => (
                <div 
                  key={i} 
                  className="p-4 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-lg border border-cyan-400/30 hover:border-cyan-400/60 transition-all"
                  data-testid={`card-service-${service.name}`}
                >
                  <div className="space-y-2">
                    <div className="font-semibold text-sm text-white">{service.name}</div>
                    <div className="text-xs text-cyan-300/70">{service.category}</div>
                    <div className="text-sm text-cyan-300 font-medium">
                      ${service.minPrice}–${service.maxPrice} • {service.minHours}–{service.maxHours} hrs
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mechanic.services && mechanic.services.map((service: string, i: number) => (
                <div key={i} className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
                  <div className="h-2 w-2 bg-primary rounded-full" />
                  <span>{service}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Specializations */}
      {mechanic.specializations && mechanic.specializations.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Specializations</h2>
          <div className="space-y-2">
            {mechanic.specializations.map((spec: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-primary">•</span>
                <span>{spec}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Certifications */}
      {mechanic.certifications && mechanic.certifications.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Award className="h-5 w-5" />
            Certifications
          </h2>
          <div className="space-y-2">
            {mechanic.certifications.map((cert: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-primary">✓</span>
                <span>{cert}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Shop</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this shop? This action cannot be undone and your shop will be removed from the marketplace.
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
            {/* Rating Stars */}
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
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review Text */}
            <div className="space-y-2">
              <p className="text-sm font-semibold">Your Review</p>
              <Textarea
                placeholder="Tell us about your experience..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="min-h-24"
                data-testid="textarea-review"
              />
              <p className="text-xs text-muted-foreground">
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
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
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
