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
import { Loader2, Plus, Trash2, Edit, Eye, AlertCircle, Phone, Mail, MapPin, Star, ArrowLeft, MessageSquare, Upload } from "lucide-react";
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
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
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
      <div className="min-h-screen bg-black p-6 flex items-center justify-center">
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
      <div className="min-h-screen bg-black p-6 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-cyan-400" />
      </div>
    );
  }

  const activeListing = listings.filter(l => l.status === 'active').length;
  const pendingReviews = listings.filter(l => l.status === 'pending').length;

  return (
    <div className="min-h-screen bg-black">
      <style>{`
        .glass-card {
          background: rgba(15, 20, 35, 0.45);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(40, 255, 240, 0.15);
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.05);
          position: relative;
          border-radius: 20px;
        }
        .glass-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 30% 30%, rgba(40, 255, 240, 0.08), transparent 50%);
          border-radius: inherit;
          pointer-events: none;
        }
        .glass-card:hover {
          border-color: rgba(40, 255, 240, 0.3);
          box-shadow: 0 0 30px rgba(0, 255, 255, 0.15), inset 0 1px 1px rgba(255, 255, 255, 0.08);
          transform: scale(1.02);
          transition: all 0.3s ease;
        }
        .stat-card {
          background: rgba(15, 20, 35, 0.45);
          backdrop-filter: blur(22px);
          border: 1px solid rgba(40, 255, 240, 0.15);
          border-radius: 18px;
          padding: 24px;
          text-align: center;
          transition: all 0.3s ease;
          box-shadow: 0 0 12px rgba(0, 255, 255, 0.05);
        }
        .stat-card:hover {
          background: rgba(15, 20, 35, 0.55);
          border-color: rgba(40, 255, 240, 0.3);
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.15);
          transform: translateY(-2px);
        }
        .profile-card {
          background: rgba(15, 20, 35, 0.5);
          backdrop-filter: blur(22px);
          border: 1px solid rgba(40, 255, 240, 0.2);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.08);
        }
        .action-button {
          background: rgba(15, 20, 35, 0.45);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(40, 255, 240, 0.2);
          border-radius: 14px;
          padding: 12px 20px;
          color: #fff;
          transition: all 0.3s ease;
        }
        .action-button:hover {
          background: rgba(15, 20, 35, 0.6);
          border-color: rgba(40, 255, 240, 0.4);
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.2);
          transform: scale(1.05);
        }
        .listing-card {
          background: rgba(15, 20, 35, 0.45);
          backdrop-filter: blur(18px);
          border: 1px solid rgba(40, 255, 240, 0.12);
          border-radius: 18px;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.05);
        }
        .listing-card:hover {
          border-color: rgba(40, 255, 240, 0.25);
          box-shadow: 0 0 25px rgba(0, 255, 255, 0.15);
          transform: scale(1.02) translateY(-4px);
        }
        .car-placeholder {
          width: 120px;
          height: 80px;
          background: linear-gradient(135deg, rgba(40, 255, 240, 0.15), rgba(120, 200, 255, 0.1));
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.6;
        }
      `}</style>

      {/* Header with Back Button */}
      <div className="border-b border-cyan-500/20 bg-black/30 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => {
              setProfileDropdownOpen(false);
              navigate(["/explore/cars"]);
            }}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-cyan-500/30 hover:border-cyan-500/60 text-cyan-400 rounded hover:bg-cyan-500/10 transition-all"
            data-testid="button-back-car-finder"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Car Finder
          </button>

          {/* Profile Icon Button - Top Right */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="relative inline-flex items-center justify-center h-10 w-10 rounded-full border border-cyan-500/50 hover:border-cyan-500/80 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 transition-all"
              data-testid="button-profile-dropdown"
            >
              <Avatar className="h-9 w-9 border border-cyan-400/50">
                <AvatarImage src={userProfile?.profileImage} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-500 text-white font-bold text-xs">
                  {userProfile?.firstName?.charAt(0)}{userProfile?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </button>

            {/* Profile Dropdown */}
            {profileDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 bg-slate-900/95 border border-cyan-500/30 border-radius-md backdrop-blur-xl p-4 min-w-80 z-50 rounded-lg space-y-4 shadow-2xl">
                <div className="space-y-2 pb-3 border-b border-cyan-500/10">
                  <h3 className="text-white font-bold">{sellerProfile.sellerName}</h3>
                  <p className="text-xs text-slate-400">{userProfile?.email}</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-cyan-400" />
                    <span className="text-slate-300">{sellerProfile.sellerPhone || "Not provided"}</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full border-cyan-500/50 hover:bg-cyan-500/10 text-cyan-300"
                  onClick={() => {
                    handleEditClick();
                    setProfileDropdownOpen(false);
                  }}
                  data-testid="button-edit-profile"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* TOP SELLER PROFILE CARD */}
        <div className="profile-card relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24 border-2 border-cyan-400/50 ring-2 ring-cyan-400/20">
                <AvatarImage src={userProfile?.profileImage} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-500 text-white font-bold text-lg">
                  {userProfile?.firstName?.charAt(0)}{userProfile?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-3">
                <div>
                  <h2 className="text-2xl font-bold text-white">{sellerProfile.sellerName}</h2>
                  <p className="text-sm text-slate-400">{userProfile?.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-semibold text-white">5.0 Rating</span>
                  </div>
                  <span className="text-sm text-slate-400">•</span>
                  <span className="text-sm text-cyan-400">{listings.length} Active Listings</span>
                </div>
              </div>
            </div>
            <Button
              onClick={() => handleEditClick()}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 gap-2"
              data-testid="button-edit-profile-card"
            >
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* STATS BAR - 4 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Active Listings</p>
            <p className="text-4xl font-bold text-cyan-400">{activeListing}</p>
            <p className="text-xs text-slate-500 mt-2">Currently active</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Pending Reviews</p>
            <p className="text-4xl font-bold text-blue-400">{pendingReviews}</p>
            <p className="text-xs text-slate-500 mt-2">Awaiting approval</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Messages</p>
            <p className="text-4xl font-bold text-purple-400">0</p>
            <p className="text-xs text-slate-500 mt-2">New inquiries</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Monthly Views</p>
            <p className="text-4xl font-bold text-emerald-400">0</p>
            <p className="text-xs text-slate-500 mt-2">This month</p>
          </div>
        </div>

        {/* QUICK ACTION BAR */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate("/marketplace/list-car")}
            className="action-button flex-1 flex items-center justify-center gap-2 font-medium text-white hover:text-cyan-300"
            data-testid="button-list-new-car"
          >
            <Plus className="h-4 w-4" />
            List New Car
          </button>
          <button
            className="action-button flex-1 flex items-center justify-center gap-2 font-medium text-white hover:text-cyan-300"
            data-testid="button-import-vin"
          >
            <Upload className="h-4 w-4" />
            Import from VIN
          </button>
          <button
            className="action-button flex-1 flex items-center justify-center gap-2 font-medium text-white hover:text-cyan-300"
            data-testid="button-marketplace-messages"
          >
            <MessageSquare className="h-4 w-4" />
            Marketplace Messages
          </button>
        </div>

        {/* LISTINGS GRID */}
        {listings.length === 0 ? (
          /* EMPTY STATE */
          <div className="glass-card p-12 sm:p-20 flex flex-col items-center justify-center min-h-96 space-y-8">
            <div className="space-y-4 text-center">
              <div className="flex justify-center">
                <div className="car-placeholder">
                  <svg width="80" height="50" viewBox="0 0 120 80" className="opacity-40">
                    <rect x="20" y="30" width="80" height="35" rx="4" fill="none" stroke="rgba(40, 255, 240, 0.3)" strokeWidth="2" />
                    <ellipse cx="40" cy="65" rx="12" ry="14" fill="none" stroke="rgba(40, 255, 240, 0.3)" strokeWidth="2" />
                    <ellipse cx="80" cy="65" rx="12" ry="14" fill="none" stroke="rgba(40, 255, 240, 0.3)" strokeWidth="2" />
                    <rect x="45" y="20" width="30" height="15" rx="2" fill="none" stroke="rgba(40, 255, 240, 0.2)" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Start selling with AutoRAY Marketplace</h3>
                <p className="text-sm text-slate-400">List your first vehicle and connect with thousands of buyers</p>
              </div>
            </div>
            <Button
              onClick={() => navigate("/marketplace/list-car")}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 gap-2"
              data-testid="button-list-first-car"
            >
              <Plus className="h-4 w-4" />
              List Your First Car
            </Button>
          </div>
        ) : (
          /* CAR GRID - 3 COLUMNS */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing, idx) => (
              <div
                key={listing.id}
                className="listing-card overflow-hidden group"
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
                    <div className="w-full h-full flex items-center justify-center bg-slate-700">
                      <p className="text-slate-500 text-sm">No image</p>
                    </div>
                  )}
                  <Badge className="absolute top-3 right-3 bg-gradient-to-r from-cyan-500 to-blue-500 border-none shadow-lg">
                    {listing.status === 'active' ? 'Active' : listing.status === 'pending' ? 'Pending' : 'Sold'}
                  </Badge>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-5 space-y-4">
                  <div>
                    <h4 className="font-bold text-white group-hover:text-cyan-300 transition-colors text-lg">
                      {listing.year} {listing.make} {listing.model}
                    </h4>
                    <p className="text-sm text-cyan-400 font-semibold mt-1">${(listing.price / 100).toLocaleString()}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs border-t border-b border-cyan-500/10 py-3">
                    <div>
                      <p className="text-slate-500 text-xs">Views</p>
                      <p className="text-white font-semibold text-sm">0</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs">Inquiries</p>
                      <p className="text-white font-semibold text-sm">0</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs">Mileage</p>
                      <p className="text-white font-semibold text-sm">{(listing.mileage || 0).toLocaleString().slice(0, 5)}</p>
                    </div>
                  </div>

                  {listing.description && (
                    <p className="text-xs text-slate-400 line-clamp-2">{listing.description}</p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs border-slate-600 hover:border-cyan-400/50 h-9"
                      onClick={() => navigate(`/marketplace/listing/${listing.id}`)}
                      data-testid={`button-view-${listing.id}`}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 text-xs bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 h-9"
                      onClick={() => navigate(`/marketplace/edit-listing/${listing.id}`)}
                      data-testid={`button-edit-${listing.id}`}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex-1 text-xs h-9"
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

      {/* Edit Profile Modal */}
      <Dialog open={editingProfile} onOpenChange={() => setEditingProfile(false)}>
        <DialogContent className="bg-slate-800/90 border-cyan-500/30 backdrop-blur-md max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Seller Name"
              value={profileForm.sellerName}
              onChange={(e) => setProfileForm({ ...profileForm, sellerName: e.target.value })}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
              data-testid="input-seller-name"
            />
            <Input
              placeholder="Phone Number (Optional)"
              value={profileForm.sellerPhone}
              onChange={(e) => setProfileForm({ ...profileForm, sellerPhone: e.target.value })}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
              data-testid="input-seller-phone"
            />
            <Textarea
              placeholder="Seller Bio (Optional)"
              value={profileForm.sellerBio}
              onChange={(e) => setProfileForm({ ...profileForm, sellerBio: e.target.value })}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 resize-none"
              data-testid="textarea-seller-bio"
            />
            <p className="text-xs text-slate-400">Email cannot be changed.</p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingProfile(false)}
              disabled={updateSellerProfileMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              onClick={handleSaveProfile}
              disabled={updateSellerProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              {updateSellerProfileMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
