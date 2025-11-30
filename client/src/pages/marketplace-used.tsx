import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, MapPin, Gauge, DollarSign, TrendingUp } from "lucide-react";

export default function MarketplaceUsed() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCondition, setFilterCondition] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["/api/listings"],
  });

  const stats = useMemo(() => {
    if (listings.length === 0) return { total: 0, avgPrice: 0, topRegion: "N/A" };

    const total = listings.length;
    const avgPrice = Math.round(listings.reduce((sum, l) => sum + l.price, 0) / listings.length);
    const regions = listings.reduce((acc, l) => {
      const region = l.city + ", " + l.state;
      acc[region] = (acc[region] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topRegion = Object.entries(regions).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A";

    return { total, avgPrice, topRegion };
  }, [listings]);

  const filtered = useMemo(() => {
    let result = listings;

    if (searchQuery) {
      result = result.filter((l) =>
        `${l.year} ${l.make} ${l.model}`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterCondition) {
      result = result.filter((l) => l.condition === filterCondition);
    }

    if (filterYear) {
      result = result.filter((l) => l.year === Number(filterYear));
    }

    if (sortBy === "newest") result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (sortBy === "price-low") result.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") result.sort((a, b) => b.price - a.price);

    return result;
  }, [listings, searchQuery, filterCondition, filterYear, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Used Cars Marketplace</h1>
          <p className="text-slate-400">Browse quality used vehicles in your area</p>
        </div>
        <Button
          onClick={() => setLocation("/marketplace/list-car")}
          className="bg-gradient-to-r from-cyan-500 to-blue-500"
          data-testid="button-list-car"
        >
          <Plus className="h-4 w-4 mr-2" />
          List Your Car
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="bg-slate-700/30 border-slate-600 p-4">
          <p className="text-slate-400 text-sm">Total Listings</p>
          <p className="text-3xl font-bold text-cyan-400">{stats.total}</p>
        </Card>
        <Card className="bg-slate-700/30 border-slate-600 p-4">
          <p className="text-slate-400 text-sm">Average Price</p>
          <p className="text-3xl font-bold text-cyan-400">${(stats.avgPrice / 100).toLocaleString()}</p>
        </Card>
        <Card className="bg-slate-700/30 border-slate-600 p-4">
          <p className="text-slate-400 text-sm">Top Region</p>
          <p className="text-xl font-bold text-cyan-400">{stats.topRegion}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-slate-700/30 border-slate-600 p-6 mb-8">
        <div className="grid grid-cols-4 gap-4">
          <div>
            <Search className="absolute h-4 w-4 mt-3 ml-3 text-slate-500" />
            <Input
              placeholder="Search by make, model..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-600 border-slate-500 text-white"
            />
          </div>
          <Select value={filterCondition} onValueChange={setFilterCondition}>
            <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
              <SelectValue placeholder="All Conditions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Conditions</SelectItem>
              <SelectItem value="excellent">Excellent</SelectItem>
              <SelectItem value="good">Good</SelectItem>
              <SelectItem value="fair">Fair</SelectItem>
              <SelectItem value="needs-work">Needs Work</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterYear} onValueChange={setFilterYear}>
            <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
              <SelectValue placeholder="All Years" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Years</SelectItem>
              {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-low">Price (Low to High)</SelectItem>
              <SelectItem value="price-high">Price (High to Low)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Listings */}
      {isLoading ? (
        <div className="text-center text-slate-400">Loading listings...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-slate-400 py-12">No listings found</div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {filtered.map((listing) => (
            <Card
              key={listing.id}
              className="bg-slate-700/30 border-slate-600 overflow-hidden hover:border-cyan-500/50 cursor-pointer transition"
              data-testid={`card-listing-${listing.id}`}
            >
              {listing.photos[0] && (
                <img src={listing.photos[0]} alt={listing.model} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <h3 className="text-lg font-bold text-white">
                  {listing.year} {listing.make} {listing.model}
                </h3>
                <p className="text-sm text-slate-400 mb-3">{listing.trim}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <DollarSign className="h-4 w-4 text-cyan-400" />
                    ${(listing.price / 100).toLocaleString()}
                    {listing.negotiable && <Badge variant="outline">Negotiable</Badge>}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Gauge className="h-4 w-4 text-cyan-400" />
                    {listing.mileage.toLocaleString()} miles
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <MapPin className="h-4 w-4 text-cyan-400" />
                    {listing.city}, {listing.state}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap mb-3">
                  <Badge className="bg-slate-600">{listing.condition}</Badge>
                  <Badge className="bg-slate-600">{listing.bodyType}</Badge>
                  <Badge className="bg-slate-600">{listing.transmission}</Badge>
                </div>

                <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500" data-testid={`button-view-${listing.id}`}>
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
