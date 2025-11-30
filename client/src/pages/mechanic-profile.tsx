import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { MapPin, Phone, Globe, Wrench, Award, Clock, MessageSquare, ArrowLeft, Trash2, Loader2, MessageCircle, CalendarPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import type { Mechanics } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { BookingModal } from "@/components/booking-modal";
import { MechanicRating } from "@/components/mechanic-rating";
import { Badge } from "@/components/ui/badge";

export default function MechanicProfile() {
  const [match, params] = useRoute("/mechanic/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const { isAuthenticated } = useAuth();

  const { data, isLoading } = useQuery<{ mechanic: Mechanics }>({
    queryKey: ["/api/mechanics", params?.id],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/mechanics/${params?.id}`);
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
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/mechanic")}
          data-testid="button-back-dashboard"
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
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
          <Button
            variant="destructive"
            onClick={() => setShowDeleteConfirm(true)}
            data-testid="button-delete-shop"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Shop
          </Button>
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

      {/* Services */}
      {(mechanic.servicesDetail && mechanic.servicesDetail.length > 0) || (mechanic.services && mechanic.services.length > 0) && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Services Offered
          </h2>
          {mechanic.servicesDetail && mechanic.servicesDetail.length > 0 ? (
            <div className="space-y-3">
              {/* Display first 4 services */}
              {(mechanic.servicesDetail as any[]).slice(0, 4).map((service: any, i: number) => (
                <div key={i} className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{service.name}</div>
                      <div className="text-sm text-muted-foreground">{service.category}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-primary">${service.minPrice} - ${service.maxPrice}</div>
                      <div className="text-sm text-muted-foreground">{service.minHours}h - {service.maxHours}h</div>
                    </div>
                  </div>
                </div>
              ))}
              {/* Show +X pill if more services */}
              {mechanic.servicesDetail.length > 4 && (
                <div className="pt-2">
                  <Badge variant="secondary" className="text-sm">
                    +{mechanic.servicesDetail.length - 4} more services
                  </Badge>
                </div>
              )}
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
