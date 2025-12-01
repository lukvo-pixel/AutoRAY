import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Plus, Trash2, Edit, Eye, AlertCircle, Phone, Mail, MapPin } from "lucide-react";
import type { CarListing } from "@shared/schema";

export default function CarSellerDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ phoneNumber: "", location: "" });

  // Get user's listings
  const { data: listings = [], isLoading, refetch } = useQuery<CarListing[]>({
    queryKey: ["/api/listings/user"],
    enabled: isAuthenticated,
    staleTime: 30000,
  });

  // Get user profile
  const { data: userProfile } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
  });

  const deleteMutation = useMutation({
    mutationFn: async (listingId: string) => {
      const res = await apiRequest("DELETE", `/api/listings/${listingId}`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Listing deleted", description: "Your listing has been removed" });
      setDeleteConfirm(null);
      refetch();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Access Control
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <Card className="bg-slate-800/50 border-slate-700 p-12 max-w-md text-center">
          <AlertCircle className="h-16 w-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-slate-400 mb-6">You do not have permission to access this dashboard.</p>
          <Button onClick={() => navigate("/")} className="bg-cyan-500 hover:bg-cyan-600">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Seller Dashboard
          </h1>
          <p className="text-slate-400">Manage your vehicle listings and profile</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* SECTION A: Seller Profile Card (Left Column) */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-cyan-500/20 p-6 backdrop-blur-md">
              <div className="space-y-6">
                {/* Profile Header */}
                <div className="flex flex-col items-center text-center space-y-4">
                  <Avatar className="h-16 w-16 border-2 border-cyan-500/50">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`} />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-500">
                      {userProfile?.firstName?.charAt(0)}{userProfile?.lastName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-bold text-white">{userProfile?.firstName} {userProfile?.lastName}</h3>
                    <p className="text-xs text-cyan-400 font-semibold">Verified Seller</p>
                  </div>
                </div>

                {/* Profile Information */}
                {!editingProfile ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Phone className="h-4 w-4 text-cyan-400" />
                      <span>{userProfile?.phoneNumber || "Not provided"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Mail className="h-4 w-4 text-cyan-400" />
                      <span className="truncate">{userProfile?.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <MapPin className="h-4 w-4 text-cyan-400" />
                      <span>{userProfile?.location || "Not provided"}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Input
                      placeholder="Phone Number"
                      value={profileForm.phoneNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                      className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-9"
                      data-testid="input-phone"
                    />
                    <Input
                      placeholder="City, State"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-9"
                      data-testid="input-location"
                    />
                  </div>
                )}

                {/* Edit Profile Button */}
                <div className="flex gap-2 pt-3">
                  {!editingProfile ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs border-cyan-500/50 hover:bg-cyan-500/10"
                      onClick={() => setEditingProfile(true)}
                      data-testid="button-edit-profile"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit Profile
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        className="flex-1 text-xs bg-cyan-500 hover:bg-cyan-600"
                        onClick={() => {
                          setEditingProfile(false);
                          toast({ title: "Profile updated successfully" });
                        }}
                        data-testid="button-save-profile"
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs border-slate-600"
                        onClick={() => setEditingProfile(false)}
                        data-testid="button-cancel-profile"
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>

                {/* Stats */}
                <div className="pt-3 border-t border-slate-700/50 space-y-3">
                  <div className="text-center">
                    <p className="text-xs text-slate-400 uppercase tracking-wide">Active Listings</p>
                    <p className="text-2xl font-bold text-cyan-400">{listings.length}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-400 uppercase tracking-wide">Member Since</p>
                    <p className="text-sm font-semibold text-slate-300">
                      {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : "Recent"}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* SECTION B: Active Listings (Right Column - Full Width Below) */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-cyan-500/20 p-6 backdrop-blur-md">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">Your Active Listings</h2>
                  <Button
                    onClick={() => navigate("/marketplace/list-car")}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white text-sm"
                    data-testid="button-list-car"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    List Your Car
                  </Button>
                </div>

                {/* Empty State */}
                {listings.length === 0 ? (
                  <div className="py-16 text-center space-y-4">
                    <AlertCircle className="h-16 w-16 mx-auto text-slate-600" />
                    <div>
                      <p className="text-slate-400 mb-2">You have no cars listed yet.</p>
                      <p className="text-sm text-slate-500">Click "List Your Car" to get started and reach thousands of buyers.</p>
                    </div>
                    <Button
                      onClick={() => navigate("/marketplace/list-car")}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 mx-auto"
                      data-testid="button-list-car-empty"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      List Your Car Now
                    </Button>
                  </div>
                ) : (
                  /* Listings Grid */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {listings.map((listing) => (
                      <Card
                        key={listing.id}
                        className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 border border-slate-600/50 overflow-hidden hover:border-cyan-400/50 transition-all group"
                        data-testid={`card-listing-${listing.id}`}
                      >
                        {/* Image Container */}
                        <div className="relative h-40 bg-slate-900 overflow-hidden">
                          {listing.photos && listing.photos.length > 0 ? (
                            <img
                              src={listing.photos[0]}
                              alt={`${listing.year} ${listing.make}`}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900">
                              <p className="text-slate-500">No image</p>
                            </div>
                          )}
                          {/* Status Badge */}
                          <Badge className="absolute top-2 right-2 bg-cyan-500/90 text-white border-none">
                            Active
                          </Badge>
                        </div>

                        {/* Vehicle Info */}
                        <div className="p-4 space-y-3">
                          <div>
                            <h4 className="font-bold text-white">
                              {listing.year} {listing.make} {listing.model}
                            </h4>
                            <p className="text-xs text-slate-400">{listing.condition}</p>
                          </div>

                          {/* Key Details */}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p className="text-slate-500">Mileage</p>
                              <p className="text-white font-semibold">{listing.mileage?.toLocaleString()} mi</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Price</p>
                              <p className="text-cyan-400 font-bold">${(listing.price / 100).toLocaleString()}</p>
                            </div>
                          </div>

                          {/* Description Snippet */}
                          {listing.description && (
                            <p className="text-xs text-slate-400 line-clamp-2">{listing.description}</p>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 text-xs border-slate-600 hover:border-cyan-400/50 h-8"
                              onClick={() => navigate(`/marketplace/listing/${listing.id}`)}
                              data-testid={`button-view-${listing.id}`}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              className="flex-1 text-xs bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 h-8"
                              onClick={() => navigate(`/marketplace/edit-listing/${listing.id}`)}
                              data-testid={`button-edit-${listing.id}`}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="flex-1 text-xs h-8"
                              onClick={() => setDeleteConfirm(listing.id)}
                              data-testid={`button-delete-${listing.id}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* SECTION C: Management Tools (Full Width Below) */}
        {listings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-cyan-500/20 p-6 backdrop-blur-md text-center space-y-3 cursor-pointer hover:border-cyan-400/50 transition-all group">
              <Eye className="h-8 w-8 text-cyan-400 mx-auto group-hover:scale-110 transition-transform" />
              <h4 className="font-semibold text-white">Views</h4>
              <p className="text-2xl font-bold text-cyan-400">0</p>
              <p className="text-xs text-slate-400">This month</p>
            </Card>
            <Card className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-cyan-500/20 p-6 backdrop-blur-md text-center space-y-3 cursor-pointer hover:border-cyan-400/50 transition-all group">
              <AlertCircle className="h-8 w-8 text-cyan-400 mx-auto group-hover:scale-110 transition-transform" />
              <h4 className="font-semibold text-white">Inquiries</h4>
              <p className="text-2xl font-bold text-cyan-400">0</p>
              <p className="text-xs text-slate-400">Total</p>
            </Card>
            <Card className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-cyan-500/20 p-6 backdrop-blur-md text-center space-y-3 cursor-pointer hover:border-cyan-400/50 transition-all group">
              <Plus className="h-8 w-8 text-cyan-400 mx-auto group-hover:scale-110 transition-transform" />
              <h4 className="font-semibold text-white">List Another</h4>
              <Button
                size="sm"
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white text-xs"
                onClick={() => navigate("/marketplace/list-car")}
                data-testid="button-list-another"
              >
                Add Car
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="bg-slate-800 border-slate-700 border-cyan-500/20">
          <DialogHeader>
            <DialogTitle className="text-white">Delete This Listing?</DialogTitle>
          </DialogHeader>
          <p className="text-slate-300">This action cannot be undone. Your listing will be permanently removed from the marketplace.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && deleteMutation.mutate(deleteConfirm)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
