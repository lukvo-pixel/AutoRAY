import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation, Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Plus, Trash2, Edit, Eye, AlertCircle, Phone, Mail, MapPin, Star, ArrowLeft } from "lucide-react";
import { SocialShare } from "@/components/social-share";
import type { CarListing } from "@shared/schema";

interface SellerProfile {
  id: string;
  userId: string;
  sellerName: string;
  sellerBio?: string;
  sellerPhone?: string;
  overrideAvatar?: string;
}

export default function CarSellerDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    sellerName: "",
    sellerBio: "",
    sellerPhone: "",
  });

  const { data: listings = [], isLoading, refetch } = useQuery<CarListing[]>({
    queryKey: ["/api/listings/user"],
    enabled: isAuthenticated,
    staleTime: 30000,
  });

  const { data: userProfile } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
  });

  const { data: sellerProfile, refetch: refetchSellerProfile } = useQuery<SellerProfile>({
    queryKey: ["/api/seller/profile"],
    enabled: isAuthenticated,
  });

  const updateSellerProfileMutation = useMutation({
    mutationFn: async (data: Partial<SellerProfile>) => {
      const res = await apiRequest("PUT", "/api/seller/profile", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Profile updated", description: "Your seller profile has been saved" });
      setEditingProfile(false);
      refetchSellerProfile();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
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

  const handleEditClick = () => {
    if (sellerProfile) {
      setProfileForm({
        sellerName: sellerProfile.sellerName || "",
        sellerBio: sellerProfile.sellerBio || "",
        sellerPhone: sellerProfile.sellerPhone || "",
      });
      setEditingProfile(true);
    }
  };

  const handleSaveProfile = () => {
    updateSellerProfileMutation.mutate(profileForm);
  };

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="glass-card p-12 max-w-md text-center space-y-4 animate-fade-in">
          <AlertCircle className="h-16 w-16 mx-auto text-red-500" />
          <h2 className="text-2xl font-bold text-white">Access Denied</h2>
          <p className="text-slate-400">You must be logged in to access the seller dashboard.</p>
          <Button onClick={() => navigate("/")} className="bg-cyan-500 hover:bg-cyan-600 w-full">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  if (authLoading || isLoading || !sellerProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-4 sm:p-8">
      <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(58, 190, 254, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          position: relative;
        }
        .glass-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 30% 30%, rgba(58, 190, 254, 0.1), transparent 40%);
          border-radius: inherit;
          pointer-events: none;
        }
        .glass-card:hover {
          border-color: rgba(58, 190, 254, 0.4);
          box-shadow: 0 8px 32px rgba(58, 190, 254, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.1);
        }
        .glow-border {
          border: 1px solid rgba(58, 190, 254, 0.3);
          box-shadow: 0 0 20px rgba(58, 190, 254, 0.15), inset 0 1px 1px rgba(255, 255, 255, 0.1);
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }
        .animate-slide-up {
          animation: slideUp 0.7s ease-out;
        }
        .animate-scale-in {
          animation: scaleIn 0.5s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .stat-card {
          background: rgba(58, 190, 254, 0.08);
          border: 1px solid rgba(58, 190, 254, 0.25);
          box-shadow: 0 0 15px rgba(58, 190, 254, 0.1);
        }
        .stat-card:hover {
          background: rgba(58, 190, 254, 0.12);
          border-color: rgba(58, 190, 254, 0.4);
          box-shadow: 0 0 25px rgba(58, 190, 254, 0.2);
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Back Button */}
        <button
          onClick={() => {
            window.location.href = "/explore/cars";
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-cyan-500/30 hover:border-cyan-500/60 text-cyan-400 rounded hover:bg-cyan-500/10 transition-all mb-4"
          data-testid="button-back-car-finder"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Car Finder
        </button>

        {/* Header Section */}
        <div className="space-y-2 animate-fade-in">
          <p className="text-sm text-slate-400">Home → Cars Marketplace → Seller Dashboard</p>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Seller Dashboard
          </h1>
          <p className="text-slate-400">Manage your vehicle listings and seller profile</p>
        </div>

        {/* Seller Header Card */}
        <div className="glass-card p-6 sm:p-8 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex flex-col items-center text-center space-y-6">
            {/* Profile Photo */}
            <div className="relative">
              <Avatar className="h-24 w-24 border-2 border-cyan-400/50 ring-2 ring-cyan-400/20">
                <AvatarImage src={userProfile?.profileImage} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-500 text-white font-bold text-lg">
                  {userProfile?.firstName?.charAt(0)}{userProfile?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full p-1 ring-2 ring-slate-900">
                <Star className="h-4 w-4 text-white fill-white" />
              </div>
            </div>

            {/* Seller Info */}
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white">{sellerProfile.sellerName}</h2>
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/40">
                ✓ Verified Seller
              </Badge>
            </div>

            {/* Contact & Info */}
            {!editingProfile && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pt-3 border-t border-cyan-500/10">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-wide">Phone</p>
                  <div className="flex items-center justify-center gap-2 text-slate-300">
                    <Phone className="h-4 w-4 text-cyan-400" />
                    <span className="text-sm">{sellerProfile.sellerPhone || "Not provided"}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-wide">Email</p>
                  <div className="flex items-center justify-center gap-2 text-slate-300">
                    <Mail className="h-4 w-4 text-cyan-400" />
                    <span className="text-sm truncate text-xs">{userProfile?.email}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-wide">Member Since</p>
                  <p className="text-sm font-semibold text-cyan-400">
                    {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : "Recent"}
                  </p>
                </div>
              </div>
            )}

            {/* Bio Section */}
            {!editingProfile && sellerProfile.sellerBio && (
              <div className="w-full pt-3 border-t border-cyan-500/10">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Bio</p>
                <p className="text-slate-300 leading-relaxed">{sellerProfile.sellerBio}</p>
              </div>
            )}

            {/* Edit Mode */}
            {editingProfile && (
              <div className="w-full space-y-4 pt-3 border-t border-cyan-500/10">
                <Input
                  placeholder="Seller Name"
                  value={profileForm.sellerName}
                  onChange={(e) => setProfileForm({ ...profileForm, sellerName: e.target.value })}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-10"
                  data-testid="input-seller-name"
                />
                <Input
                  placeholder="Phone Number (Optional)"
                  value={profileForm.sellerPhone}
                  onChange={(e) => setProfileForm({ ...profileForm, sellerPhone: e.target.value })}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-10"
                  data-testid="input-seller-phone"
                />
                <Textarea
                  placeholder="Seller Bio (Optional)"
                  value={profileForm.sellerBio}
                  onChange={(e) => setProfileForm({ ...profileForm, sellerBio: e.target.value })}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 min-h-24 resize-none"
                  data-testid="textarea-seller-bio"
                />
                <p className="text-xs text-slate-400">Email cannot be changed. Update your main profile to change email.</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4 w-full">
              {!editingProfile ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 border-cyan-500/50 hover:bg-cyan-500/10 text-cyan-300"
                  onClick={handleEditClick}
                  data-testid="button-edit-profile"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    onClick={handleSaveProfile}
                    disabled={updateSellerProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateSellerProfileMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-slate-600 hover:border-cyan-500/50"
                    onClick={() => setEditingProfile(false)}
                    disabled={updateSellerProfileMutation.isPending}
                    data-testid="button-cancel-profile"
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Statistics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <div className="stat-card backdrop-blur-lg rounded-lg p-6 text-center space-y-2 transition-all duration-300 cursor-pointer">
            <p className="text-xs text-slate-400 uppercase tracking-wider">Active Listings</p>
            <p className="text-3xl font-bold text-cyan-400">{listings.length}</p>
            <p className="text-xs text-slate-500">Cars for sale</p>
          </div>
          <div className="stat-card backdrop-blur-lg rounded-lg p-6 text-center space-y-2 transition-all duration-300 cursor-pointer">
            <p className="text-xs text-slate-400 uppercase tracking-wider">Total Views</p>
            <p className="text-3xl font-bold text-cyan-400">0</p>
            <p className="text-xs text-slate-500">This month</p>
          </div>
          <div className="stat-card backdrop-blur-lg rounded-lg p-6 text-center space-y-2 transition-all duration-300 cursor-pointer">
            <p className="text-xs text-slate-400 uppercase tracking-wider">Inquiries</p>
            <p className="text-3xl font-bold text-cyan-400">0</p>
            <p className="text-xs text-slate-500">Total</p>
          </div>
          <div className="stat-card backdrop-blur-lg rounded-lg p-6 text-center space-y-2 transition-all duration-300 cursor-pointer">
            <p className="text-xs text-slate-400 uppercase tracking-wider">Rating</p>
            <p className="text-3xl font-bold text-cyan-400">5.0</p>
            <p className="text-xs text-slate-500">Seller rating</p>
          </div>
        </div>

        {/* Active Listings Section */}
        <div className="glass-card p-6 sm:p-8 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-white">Your Active Listings</h2>
              <Button
                onClick={() => navigate("/marketplace/list-car")}
                className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4 mr-2" />
                List Your Car
              </Button>
            </div>

            {/* Empty State */}
            {listings.length === 0 ? (
              <div className="py-16 text-center space-y-6">
                <div className="flex justify-center">
                  <AlertCircle className="h-16 w-16 text-slate-600" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg text-slate-400 font-medium">You have no cars listed yet.</p>
                  <p className="text-sm text-slate-500">Click "List Your Car" to get started and reach thousands of buyers.</p>
                </div>
                <Button
                  onClick={() => navigate("/marketplace/list-car")}
                  className="mx-auto bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                  data-testid="button-list-car-empty"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  List Your Car Now
                </Button>
              </div>
            ) : (
              /* Listings Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.map((listing, idx) => (
                  <div
                    key={listing.id}
                    className="glass-card overflow-hidden group hover:scale-105 transition-all duration-300 animate-scale-in"
                    style={{ animationDelay: `${0.4 + idx * 0.05}s` }}
                    data-testid={`card-listing-${listing.id}`}
                  >
                    {/* Image Container */}
                    <div className="relative h-48 bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden">
                      {listing.photos && listing.photos.length > 0 ? (
                        <img
                          src={listing.photos[0]}
                          alt={`${listing.year} ${listing.make}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <p className="text-slate-500">No image</p>
                        </div>
                      )}
                      <Badge className="absolute top-3 right-3 bg-gradient-to-r from-cyan-500 to-blue-500 border-none shadow-lg">
                        Active
                      </Badge>
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {listing.year} {listing.make} {listing.model}
                        </h4>
                        <p className="text-xs text-slate-400">{listing.condition}</p>
                      </div>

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

                      {listing.description && (
                        <p className="text-xs text-slate-400 line-clamp-2">{listing.description}</p>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <SocialShare
                          title={`${listing.year} ${listing.make} ${listing.model}`}
                          description={`${listing.mileage?.toLocaleString()} miles • $${(listing.price / 100).toLocaleString()}`}
                          url={`${typeof window !== "undefined" ? window.location.origin : ""}/marketplace/listing/${listing.id}`}
                          itemType="car"
                          itemId={listing.id}
                        />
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="bg-slate-800/90 border-cyan-500/30 backdrop-blur-md">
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
