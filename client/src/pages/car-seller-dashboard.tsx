import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, Edit, Eye, AlertCircle, MessageSquare } from "lucide-react";
import type { CarListing } from "@shared/schema";

export default function CarSellerDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Get user's listings
  const { data: listings = [], isLoading, refetch } = useQuery<CarListing[]>({
    queryKey: ["/api/listings/user"],
    staleTime: 30000,
  });

  // Get user profile for stats
  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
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

  const activeListings = listings.filter(l => l.createdAt).length;
  const profileCompletion = user ? Math.round((user.firstName && user.lastName && user.location ? 100 : 50)) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Seller Dashboard</h1>
            <p className="text-slate-400">Manage your car listings</p>
          </div>
          <Button
            onClick={() => navigate("/marketplace/list-car")}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            data-testid="button-create-listing"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create New Listing
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Seller Name</p>
            <p className="text-2xl font-bold text-white">{user?.firstName} {user?.lastName}</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Active Listings</p>
            <p className="text-2xl font-bold text-cyan-400">{activeListings}</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Inquiries</p>
            <p className="text-2xl font-bold text-cyan-400">0</p>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30 p-6">
            <p className="text-slate-400 text-sm mb-2">Profile Complete</p>
            <p className="text-2xl font-bold text-cyan-400">{profileCompletion}%</p>
          </Card>
        </div>

        {/* Your Active Listings */}
        <Card className="bg-slate-800/50 border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Eye className="h-5 w-5 text-cyan-400" />
            Your Active Listings
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400 mb-4">No listings yet</p>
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
                <Card key={listing.id} className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 border-slate-600 overflow-hidden hover:border-cyan-400/50 transition-all" data-testid={`card-listing-${listing.id}`}>
                  {/* Image */}
                  {listing.photos && listing.photos.length > 0 ? (
                    <div className="h-40 bg-slate-900 relative overflow-hidden">
                      <img src={listing.photos[0]} alt={`${listing.year} ${listing.make}`} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-40 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                      <p className="text-slate-500">No image</p>
                    </div>
                  )}

                  <div className="p-4 space-y-3">
                    {/* Title */}
                    <div>
                      <h3 className="text-lg font-bold text-white">{listing.year} {listing.make} {listing.model}</h3>
                      <p className="text-sm text-slate-400">{listing.bodyType}</p>
                    </div>

                    {/* Details */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Mileage:</span>
                        <span className="text-white font-medium">{listing.mileage.toLocaleString()} mi</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Price:</span>
                        <span className="text-cyan-400 font-bold">${(listing.price / 100).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <Badge className="bg-cyan-500/20 border-cyan-400/50 text-cyan-300 w-full justify-center">
                      Active
                    </Badge>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs border-slate-600 hover:border-cyan-400/50"
                        onClick={() => navigate(`/marketplace/listing/${listing.id}`)}
                        data-testid={`button-view-${listing.id}`}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs border-slate-600 hover:border-cyan-400/50"
                        onClick={() => navigate(`/marketplace/edit-listing/${listing.id}`)}
                        data-testid={`button-edit-${listing.id}`}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 text-xs"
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
        </Card>

        {/* Messages/Inquiries Section */}
        <Card className="bg-slate-800/50 border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-cyan-400" />
            Messages & Inquiries
          </h2>
          <div className="text-center py-12 text-slate-400">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No inquiries yet</p>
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
          <p className="text-slate-300">This action cannot be undone. The listing will be permanently removed.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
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
