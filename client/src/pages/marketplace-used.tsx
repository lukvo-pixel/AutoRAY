import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, MapPin, Gauge, DollarSign, X } from "lucide-react";

export default function MarketplaceUsed() {
  const [, setLocation] = useLocation();
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [mileageMin, setMileageMin] = useState("");
  const [mileageMax, setMileageMax] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Build query params
  const queryParams = new URLSearchParams();
  if (searchQuery) queryParams.set("search", searchQuery);
  if (selectedMake) queryParams.set("make", selectedMake);
  if (selectedModel) queryParams.set("model", selectedModel);
  if (priceMin) queryParams.set("priceMin", priceMin);
  if (priceMax) queryParams.set("priceMax", priceMax);
  if (yearMin) queryParams.set("yearMin", yearMin);
  if (yearMax) queryParams.set("yearMax", yearMax);
  if (mileageMin) queryParams.set("mileageMin", mileageMin);
  if (mileageMax) queryParams.set("mileageMax", mileageMax);
  if (bodyType) queryParams.set("bodyType", bodyType);
  if (locationFilter) queryParams.set("location", locationFilter);
  if (sortBy) queryParams.set("sortBy", sortBy);

  const queryString = queryParams.toString();

  // Fetch all listings with filters
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["/api/listings", queryString],
    queryFn: async () => {
      const response = await fetch(`/api/listings?${queryString}`);
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  // Fetch available makes
  const { data: makes = [] } = useQuery({
    queryKey: ["/api/listings/makes"],
    queryFn: async () => {
      const response = await fetch("/api/listings/makes");
      if (!response.ok) return [];
      return response.json();
    },
  });

  // Fetch models for selected make
  const { data: models = [] } = useQuery({
    queryKey: ["/api/listings/models", selectedMake],
    queryFn: async () => {
      if (!selectedMake) return [];
      const response = await fetch(`/api/listings/models/${encodeURIComponent(selectedMake)}`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!selectedMake,
  });

  // Reset model when make changes
  useEffect(() => {
    setSelectedModel("");
  }, [selectedMake]);

  // Calculate stats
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

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedMake("");
    setSelectedModel("");
    setPriceMin("");
    setPriceMax("");
    setYearMin("");
    setYearMax("");
    setMileageMin("");
    setMileageMax("");
    setBodyType("");
    setLocationFilter("");
    setSortBy("newest");
  };

  const hasActiveFilters = !!(searchQuery || selectedMake || selectedModel || priceMin || priceMax || yearMin || yearMax || mileageMin || mileageMax || bodyType || locationFilter);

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
        <div className="space-y-6">
          {/* Top Row: Make, Model, Search */}
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">Make</label>
              <Select value={selectedMake} onValueChange={setSelectedMake}>
                <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                  <SelectValue placeholder="Select Make" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Makes</SelectItem>
                  {makes.map((make) => (
                    <SelectItem key={make} value={make}>
                      {make}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Model</label>
              <Select value={selectedModel} onValueChange={setSelectedModel} disabled={!selectedMake}>
                <SelectTrigger className={`bg-slate-600 border-slate-500 text-white ${!selectedMake ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <SelectValue placeholder="Select Model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Models</SelectItem>
                  {models.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2">
              <label className="text-sm text-slate-300 mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute h-4 w-4 mt-3 ml-3 text-slate-500" />
                <Input
                  placeholder="Search by make, model, description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-600 border-slate-500 text-white"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>

          {/* Second Row: Price, Year, Location */}
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">Price Min ($)</label>
              <Input
                type="number"
                placeholder="Min"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                data-testid="input-price-min"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Price Max ($)</label>
              <Input
                type="number"
                placeholder="Max"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                data-testid="input-price-max"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Location</label>
              <Input
                type="text"
                placeholder="City or ZIP"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                data-testid="input-location"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Sort</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price (Low → High)</SelectItem>
                  <SelectItem value="price-high">Price (High → Low)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Third Row: Year, Mileage, Body Type */}
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">Year Min</label>
              <Input
                type="number"
                placeholder="Min"
                value={yearMin}
                onChange={(e) => setYearMin(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                data-testid="input-year-min"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Year Max</label>
              <Input
                type="number"
                placeholder="Max"
                value={yearMax}
                onChange={(e) => setYearMax(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                data-testid="input-year-max"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Body Type</label>
              <Select value={bodyType} onValueChange={setBodyType}>
                <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  <SelectItem value="Sedan">Sedan</SelectItem>
                  <SelectItem value="Coupe">Coupe</SelectItem>
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Truck">Truck</SelectItem>
                  <SelectItem value="EV">EV</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">Mileage Range</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={mileageMin}
                  onChange={(e) => setMileageMin(e.target.value)}
                  className="bg-slate-600 border-slate-500 text-white text-sm"
                  data-testid="input-mileage-min"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={mileageMax}
                  onChange={(e) => setMileageMax(e.target.value)}
                  className="bg-slate-600 border-slate-500 text-white text-sm"
                  data-testid="input-mileage-max"
                />
              </div>
            </div>
          </div>

          {/* Reset Button */}
          {hasActiveFilters && (
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                data-testid="button-reset-filters"
              >
                <X className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Listings */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="bg-slate-700/30 border-slate-600 overflow-hidden">
              <Skeleton className="h-40 w-full bg-slate-600" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4 bg-slate-600" />
                <Skeleton className="h-4 w-1/2 bg-slate-600" />
                <Skeleton className="h-20 w-full bg-slate-600" />
              </div>
            </Card>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="bg-slate-700/30 border-slate-600 p-12 text-center">
          <p className="text-slate-400 text-lg mb-2">No cars found.</p>
          <p className="text-slate-500">Adjust your filters or try a different search.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {listings.map((listing: any) => (
            <Card
              key={listing.id}
              className="bg-slate-700/30 border-slate-600 overflow-hidden hover:border-cyan-500/50 cursor-pointer transition"
              data-testid={`card-listing-${listing.id}`}
            >
              {listing.photos && listing.photos[0] && (
                <img src={listing.photos[0]} alt={listing.model} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <h3 className="text-lg font-bold text-white">
                  {listing.year} {listing.make} {listing.model}
                </h3>
                <p className="text-sm text-slate-400 mb-3">{listing.trim || "—"}</p>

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
                  {listing.transmission && <Badge className="bg-slate-600">{listing.transmission}</Badge>}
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
