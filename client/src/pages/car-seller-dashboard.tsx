import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Plus, Trash2, Edit, Eye, AlertCircle, MessageSquare, Phone, Mail, MapPin, TrendingUp, BarChart3 } from "lucide-react";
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

  // Get user profile for stats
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

  // Access Control - Show permission denied message if not authenticated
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

  const activeListings = listings.length;
  const profileCompletion = userProfile ? Math.round(((userProfile.firstName ? 1 : 0) + (userProfile.lastName ? 1 : 0) + (userProfile.phoneNumber ? 1 : 0) + (userProfile.location ? 1 : 0)) / 4 * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Seller Dashboard</h1>
            <p className="text-slate-400 mt-1">Manage your car listings and profile</p>
          </div>
          <Button
            onClick={() => navigate("/marketplace/list-car")}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            data-testid="button-create-listing"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Listing
          </Button>
        </div>

        {/* SECTION A: Seller Profile */}
        <Card className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 border-slate-600 p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-cyan-400" />
            Your Profile
          </h2>

          {!editingProfile ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Full Name</p>
                <p className="text-sm font-semibold text-white">{userProfile?.firstName} {userProfile?.lastName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</p>
                <p className="text-sm font-semibold text-white">{userProfile?.phoneNumber || "Not set"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1"><Mail className="h-3 w-3" /> Email</p>
                <p className="text-sm font-semibold text-white">{userProfile?.email || "Not set"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="h-3 w-3" /> Location</p>
                <p className="text-sm font-semibold text-white">{userProfile?.location || "Not set"}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              <Input placeholder="Phone Number" value={profileForm.phoneNumber} onChange={(e) => setProfileForm({...profileForm, phoneNumber: e.target.value})} />
              <Input placeholder="City, State" value={profileForm.location} onChange={(e) => setProfileForm({...profileForm, location: e.target.value})} />
            </div>
          )}

          <div className="flex gap-2">
            {!editingProfile ? (
              <Button size="sm" variant="outline" onClick={() => setEditingProfile(true)}>
                <Edit className="h-3 w-3 mr-1" /> Edit Profile
              </Button>
            ) : (
              <>
                <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600" onClick={() => { setEditingProfile(false); toast({ title: "Profile updated" }); }}>Save</Button>
                <Button size="sm" variant="outline" onClick={() => setEditingProfile(false)}>Cancel</Button>
              </>
            )}
          </div>
        </Card>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Active Listings</p>
            <p className="text-3xl font-bold text-cyan-400">{activeListings}</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Inquiries</p>
            <p className="text-3xl font-bold text-cyan-400">0</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Profile Complete</p>
            <p className="text-3xl font-bold text-cyan-400">{profileCompletion}%</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Views (This Month)</p>
            <p className="text-3xl font-bold text-cyan-400">0</p>
          </Card>
        </div>

        {/* SECTION B: Cars the Seller is Selling */}
        <Card className="bg-slate-800/50 border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
            Your Active Listings
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400 mb-4 text-lg">No listings yet</p>
              <Button
                onClick={() => navigate("/marketplace/list-car")}
                className="bg-cyan-500 hover:bg-cyan-600"
              >
                Create Your First Listing
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <Card key={listing.id} className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 border-slate-600 overflow-hidden hover:border-cyan-400/50 transition-all hover:shadow-lg hover:shadow-cyan-500/20" data-testid={`card-listing-${listing.id}`}>
                  {/* Image */}
                  {listing.photos && listing.photos.length > 0 ? (
                    <div className="h-40 bg-slate-900 relative overflow-hidden">
                      <img src={listing.photos[0]} alt={`${listing.year} ${listing.make}`} className="w-full h-full object-cover hover:scale-110 transition-transform" />
                    </div>
                  ) : (
                    <div className="h-40 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                      <p className="text-slate-500">No image</p>
                    </div>
                  )}

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">{listing.year} {listing.make} {listing.model}</h3>
                      <p className="text-sm text-slate-400">{listing.condition}</p>
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Mileage:</span>
                        <span className="text-white font-medium">{listing.mileage?.toLocaleString()} mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Price:</span>
                        <span className="text-cyan-400 font-bold">${(listing.price / 100).toLocaleString()}</span>
                      </div>
                      {listing.description && (
                        <p className="text-slate-400 line-clamp-2 mt-2">{listing.description}</p>
                      )}
                      <p className="text-xs text-slate-500 mt-2">Posted {new Date(listing.createdAt).toLocaleDateString()}</p>
                    </div>

                    <Badge className="bg-cyan-500/20 border-cyan-400/50 text-cyan-300 w-full justify-center">Active</Badge>

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" className="flex-1 text-xs border-slate-600 hover:border-cyan-400/50" data-testid={`button-edit-${listing.id}`}>
                        <Edit className="h-3 w-3 mr-1" /> Edit
                      </Button>
                      <Button size="sm" variant="destructive" className="flex-1 text-xs" onClick={() => setDeleteConfirm(listing.id)} data-testid={`button-delete-${listing.id}`}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>

        {/* SECTION C: Seller Tools & Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-800/50 border-slate-700 p-6 flex flex-col items-center justify-center text-center space-y-3">
            <Plus className="h-8 w-8 text-cyan-400" />
            <h3 className="font-semibold text-white">Add New Listing</h3>
            <Button size="sm" onClick={() => navigate("/marketplace/list-car")} className="bg-cyan-500 hover:bg-cyan-600">Create</Button>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700 p-6 flex flex-col items-center justify-center text-center space-y-3">
            <Eye className="h-8 w-8 text-cyan-400" />
            <h3 className="font-semibold text-white">View My Listings</h3>
            <p className="text-sm text-slate-400">{activeListings} active</p>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700 p-6 flex flex-col items-center justify-center text-center space-y-3">
            <BarChart3 className="h-8 w-8 text-cyan-400" />
            <h3 className="font-semibold text-white">Analytics</h3>
            <p className="text-sm text-slate-400">Coming soon</p>
          </Card>
        </div>

        {/* Messages/Inquiries */}
        <Card className="bg-slate-800/50 border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-cyan-400" />
            Messages from Buyers
          </h2>
          <div className="text-center py-12 text-slate-400">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No messages yet</p>
            <p className="text-sm mt-1">When buyers inquire about your listings, they'll appear here</p>
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Listing?</DialogTitle>
          </DialogHeader>
          <p className="text-slate-300">This action cannot be undone. The listing will be permanently removed from the marketplace.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && deleteMutation.mutate(deleteConfirm)} disabled={deleteMutation.isPending} data-testid="button-confirm-delete">
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
