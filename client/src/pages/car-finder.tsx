import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, ExternalLink, Car, DollarSign, Gauge, Calendar, MapPin, Sparkles, Bot, TrendingUp, Globe, Star, Award, BarChart3, Store, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const CAR_WEBSITES = [
  {
    name: "Autotrader",
    url: "https://www.autotrader.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      const searchTerm = displayModel ? `${displayMake} ${displayModel}` : displayMake;
      
      // Use general search (codes are proprietary) - no radius limit for national search
      let url = `https://www.autotrader.com/cars-for-sale/all-cars?search=${encodeURIComponent(searchTerm)}`;
      if (params.yearFrom) url += `&startYear=${params.yearFrom}`;
      if (params.yearTo) url += `&endYear=${params.yearTo}`;
      if (params.maxPrice) url += `&maxPrice=${params.maxPrice}`;
      if (params.location) url += `&zip=${encodeURIComponent(params.location)}`;
      return url;
    },
    icon: Car,
    description: "Largest car marketplace"
  },
  {
    name: "Cars.com",
    url: "https://www.cars.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      // Cars.com: lowercase, spaces→underscores, keep hyphens
      // "Mercedes-Benz" → "mercedes-benz", "Land Rover" → "land_rover"
      const makeSlug = displayMake.toLowerCase().replace(/\s+/g, '_');
      
      let url = `https://www.cars.com/shopping/results/?makes[]=${encodeURIComponent(makeSlug)}&stock_type=all`;
      if (displayModel) {
        const modelSlug = displayModel.toLowerCase().replace(/\s+/g, '_');
        url += `&models[]=${encodeURIComponent(modelSlug)}`;
      }
      if (params.yearFrom) url += `&year_min=${params.yearFrom}`;
      if (params.yearTo) url += `&year_max=${params.yearTo}`;
      if (params.maxPrice) url += `&list_price_max=${params.maxPrice}`;
      if (params.location) url += `&zip=${encodeURIComponent(params.location)}`;
      return url;
    },
    icon: Globe,
    description: "Trusted reviews & listings"
  },
  {
    name: "CarGurus",
    url: "https://www.cargurus.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      const searchTerm = displayModel ? `${displayMake} ${displayModel}` : displayMake;
      
      let url = `https://www.cargurus.com/Cars/inventorylisting/viewDetailsFilterViewInventoryListing.action?sourceContext=carGurusHomePageModel&entitySelectingHelper.selectedEntity=${encodeURIComponent(searchTerm)}`;
      if (params.yearFrom) url += `&minYear=${params.yearFrom}`;
      if (params.yearTo) url += `&maxYear=${params.yearTo}`;
      if (params.maxPrice) url += `&maxPrice=${params.maxPrice}`;
      if (params.location) url += `&zip=${encodeURIComponent(params.location)}`;
      return url;
    },
    icon: Star,
    description: "Great deal ratings"
  },
  {
    name: "Edmunds",
    url: "https://www.edmunds.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      
      const filters = [];
      if (displayMake) filters.push(`make=${encodeURIComponent(displayMake)}`);
      if (displayModel) filters.push(`model=${encodeURIComponent(displayModel)}`);
      if (params.yearFrom) filters.push(`yearMin=${params.yearFrom}`);
      if (params.yearTo) filters.push(`yearMax=${params.yearTo}`);
      if (params.maxPrice) filters.push(`priceMax=${params.maxPrice}`);
      if (params.location) filters.push(`zip=${encodeURIComponent(params.location)}`);
      
      return `https://www.edmunds.com/inventory/srp.html?${filters.join('&')}`;
    },
    icon: BarChart3,
    description: "Expert reviews & pricing"
  },
  {
    name: "CarMax",
    url: "https://www.carmax.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      const searchTerm = displayModel ? `${displayMake} ${displayModel}` : displayMake;
      
      let url = `https://www.carmax.com/cars/all?search=${encodeURIComponent(searchTerm)}`;
      if (params.yearFrom) url += `&yearFrom=${params.yearFrom}`;
      if (params.yearTo) url += `&yearTo=${params.yearTo}`;
      if (params.maxPrice) url += `&price=${params.maxPrice}`;
      if (params.location) url += `&zip=${encodeURIComponent(params.location)}`;
      return url;
    },
    icon: Store,
    description: "No-haggle pricing"
  },
  {
    name: "TrueCar",
    url: "https://www.truecar.com",
    searchUrl: (params: { query: string; yearFrom?: string; yearTo?: string; maxPrice?: string; location?: string }) => {
      const { displayMake, displayModel } = normalizeVehicleQuery(params.query);
      
      const filters = [];
      
      // Build year filter as range if both provided, otherwise single values
      if (params.yearFrom && params.yearTo) {
        filters.push(`year=${params.yearFrom}-${params.yearTo}`);
      } else if (params.yearFrom) {
        filters.push(`year=${params.yearFrom}`);
      } else if (params.yearTo) {
        filters.push(`year=${params.yearTo}`);
      }
      
      if (params.maxPrice) filters.push(`maxPrice=${params.maxPrice}`);
      if (params.location) filters.push(`zip=${encodeURIComponent(params.location)}`);
      
      // Build hierarchical path: /make/model/ or just /make/ if no model
      const makeSlug = displayMake.toLowerCase().replace(/\s+/g, '-');
      const modelSlug = displayModel ? displayModel.toLowerCase().replace(/\s+/g, '-') : '';
      const path = modelSlug ? `${makeSlug}/${modelSlug}/` : `${makeSlug}/`;
      
      const queryString = filters.length > 0 ? `?${filters.join('&')}` : '';
      
      return `https://www.truecar.com/used-cars-for-sale/listings/${path}${queryString}`;
    },
    icon: CheckCircle2,
    description: "Transparent pricing"
  }
];

const POPULAR_MAKES = [
  "Toyota", "Honda", "Ford", "Chevrolet", "Nissan", "BMW", "Mercedes-Benz",
  "Audi", "Tesla", "Volkswagen", "Hyundai", "Kia", "Mazda", "Subaru"
];

// Comprehensive list of multi-word makes for proper parsing
const MULTI_WORD_MAKES = [
  "Alfa Romeo",
  "Aston Martin",
  "Land Rover",
  "Mercedes-Benz",
  "Mercedes-AMG",
  "Rolls-Royce",
  ...POPULAR_MAKES // Include popular makes for matching
];

// Make alias mappings for branded sub-brands (resolves Mercedes-AMG → Mercedes-Benz, etc.)
const MAKE_ALIASES: Record<string, string> = {
  'mercedesamg': 'Mercedes-Benz',
  'amg': 'Mercedes-Benz',
  'maybach': 'Mercedes-Benz',
};

// Helper function to strip all non-alphanumerics for comparison
function stripNonAlphanumeric(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Normalize vehicle query to canonical make/model with marketplace-safe keys
function normalizeVehicleQuery(query: string): {
  displayMake: string;
  displayModel: string;
  makeKey: string; // lowercase, punctuation-stripped for stable slugging
  modelKey: string;
} {
  const result = parseMakeModel(query);
  const normalizedMake = stripNonAlphanumeric(result.make);
  
  // Check for make aliases (Mercedes-AMG → Mercedes-Benz)
  const canonicalMake = MAKE_ALIASES[normalizedMake] || result.make;
  
  return {
    displayMake: canonicalMake,
    displayModel: result.model,
    makeKey: stripNonAlphanumeric(canonicalMake),
    modelKey: stripNonAlphanumeric(result.model),
  };
}

// Helper function to parse make and model from query
function parseMakeModel(query: string): { make: string; model: string} {
  const queryLower = query.toLowerCase().trim();
  const queryStripped = stripNonAlphanumeric(queryLower);
  
  // Try to match multi-word makes first (longest match wins)
  const sortedMakes = [...MULTI_WORD_MAKES].sort((a, b) => b.length - a.length);
  
  for (const canonicalMake of sortedMakes) {
    const makeStripped = stripNonAlphanumeric(canonicalMake);
    
    // Check if stripped query starts with stripped make
    if (queryStripped.startsWith(makeStripped)) {
      // Find where the make ends in the original query by matching character count
      let charCount = 0;
      let makeEndIndex = 0;
      
      for (let i = 0; i < query.length && charCount < makeStripped.length; i++) {
        if (/[a-z0-9]/i.test(query[i])) {
          charCount++;
        }
        makeEndIndex = i + 1;
      }
      
      const model = query.substring(makeEndIndex).trim();
      return { make: canonicalMake, model };
    }
  }
  
  // Fall back to first-word-is-make logic
  const queryParts = query.trim().split(/\s+/);
  const make = queryParts[0] || '';
  const model = queryParts.slice(1).join(' ');
  
  return { make, model };
}

export default function CarFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMake, setSelectedMake] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [location, setLocation] = useState("");

  const handleQuickSearch = (make: string) => {
    setSelectedMake(make);
    setSearchQuery(make);
  };

  const searchTerm = searchQuery || selectedMake;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 p-8 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <Car className="h-12 w-12 text-primary" />
              <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-primary rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
                Car Finder
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
                EvoSync-powered search across major car marketplaces
              </p>
            </div>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Search for your next vehicle across multiple trusted car marketplaces with AI-powered recommendations
          </p>
        </div>
      </div>

      {/* Best Price Dealerships Section */}
      <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Best Price Dealerships
          </CardTitle>
          <CardDescription>
            Top dealerships with the best prices for new and used vehicles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {/* New Cars */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="default" className="bg-primary text-primary-foreground">
                  New Cars
                </Badge>
              </div>
              <div className="space-y-2">
                {[
                  { name: "CarMax", price: "Best no-haggle pricing", savings: "Avg. $2,500 below MSRP", rating: 4.8 },
                  { name: "AutoNation", price: "Price match guarantee", savings: "Up to $3,000 off", rating: 4.7 },
                  { name: "Costco Auto Program", price: "Member-only pricing", savings: "Avg. $1,200 savings", rating: 4.9 },
                ].map((dealer) => (
                  <div
                    key={dealer.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-primary/10 hover-elevate"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-primary" />
                        <span className="font-semibold">{dealer.name}</span>
                        <Badge variant="outline" className="ml-auto">
                          <Star className="h-3 w-3 mr-1 fill-chart-2 text-chart-2" />
                          {dealer.rating}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{dealer.price}</p>
                      <p className="text-xs text-primary mt-0.5">{dealer.savings}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Used Cars */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="bg-accent/20 text-accent-foreground">
                  Used Cars
                </Badge>
              </div>
              <div className="space-y-2">
                {[
                  { name: "Carvana", price: "7-day return policy", savings: "Below market avg.", rating: 4.6 },
                  { name: "Vroom", price: "Certified vehicles", savings: "Avg. $1,800 savings", rating: 4.5 },
                  { name: "CarMax Used", price: "30-day warranty", savings: "Price transparency", rating: 4.8 },
                ].map((dealer) => (
                  <div
                    key={dealer.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-accent/10 hover-elevate"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-accent" />
                        <span className="font-semibold">{dealer.name}</span>
                        <Badge variant="outline" className="ml-auto">
                          <Star className="h-3 w-3 mr-1 fill-chart-2 text-chart-2" />
                          {dealer.rating}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{dealer.price}</p>
                      <p className="text-xs text-accent mt-0.5">{dealer.savings}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Recommendation Alert */}
      <Alert className="border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-primary/10">
        <Bot className="h-4 w-4 text-purple-500" />
        <AlertDescription className="text-sm">
          <span className="font-semibold text-purple-500">EvoSync Tip:</span> Based on your maintenance history, 
          we recommend vehicles with proven reliability and lower long-term costs. Check ratings on each platform!
        </AlertDescription>
      </Alert>

      {/* Search Filters */}
      <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Search Filters
          </CardTitle>
          <CardDescription>
            Customize your search across all marketplaces
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Make/Model */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Make / Model</label>
              <Select value={selectedMake} onValueChange={(value) => { setSelectedMake(value); setSearchQuery(value); }}>
                <SelectTrigger data-testid="select-make">
                  <SelectValue placeholder="Select make" />
                </SelectTrigger>
                <SelectContent>
                  {POPULAR_MAKES.map((make) => (
                    <SelectItem key={make} value={make}>{make}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Or Custom Search</label>
              <Input
                placeholder="e.g., Infiniti G37"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-query"
                className="bg-background/50"
              />
            </div>

            {/* Year Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Year Range</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="From"
                  value={yearFrom}
                  onChange={(e) => setYearFrom(e.target.value)}
                  className="bg-background/50"
                />
                <Input
                  type="number"
                  placeholder="To"
                  value={yearTo}
                  onChange={(e) => setYearTo(e.target.value)}
                  className="bg-background/50"
                />
              </div>
            </div>

            {/* Max Price */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Max Price</label>
              <Input
                type="number"
                placeholder="e.g., 25000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                data-testid="input-max-price"
                className="bg-background/50"
              />
            </div>

            {/* Location - Square shape */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Location
              </label>
              <Input
                placeholder="e.g., New York, NY"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                data-testid="input-location"
                className="bg-background/50 rounded-md"
              />
            </div>
          </div>

          {/* Quick Search Buttons */}
          <div className="pt-4 border-t border-border">
            <p className="text-sm font-medium mb-3">Quick Search:</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_MAKES.slice(0, 8).map((make) => (
                <Button
                  key={make}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickSearch(make)}
                  className="hover-elevate border-primary/20"
                  data-testid={`button-quick-search-${make.toLowerCase()}`}
                >
                  {make}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results - External Links */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CAR_WEBSITES.map((site) => {
          const hasSearch = searchTerm.length > 0;
          const searchUrl = hasSearch ? site.searchUrl({
            query: searchTerm,
            yearFrom,
            yearTo,
            maxPrice,
            location
          }) : site.url;
          const SiteIcon = site.icon;
          
          return (
            <Card
              key={site.name}
              className="hover-elevate border-primary/10 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <CardHeader className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                      <SiteIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{site.name}</CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {site.description}
                      </CardDescription>
                    </div>
                  </div>
                  {hasSearch && (
                    <Badge variant="outline" className="border-primary/30 text-xs">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Search
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="relative z-10">
                <Button
                  asChild
                  className="w-full hover-elevate"
                  variant={hasSearch ? "default" : "outline"}
                  data-testid={`button-visit-${site.name.toLowerCase().replace(/\./g, '')}`}
                >
                  <a href={searchUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    {hasSearch ? `Search ${searchTerm}` : `Browse ${site.name}`}
                  </a>
                </Button>
                
                {hasSearch && (
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    Opens in new tab with your search filters
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tips Section */}
      <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            EvoSync Shopping Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <DollarSign className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Compare Prices</p>
              <p className="text-xs text-muted-foreground">Check the same vehicle across multiple sites to find the best deal</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Gauge className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Check Vehicle History</p>
              <p className="text-xs text-muted-foreground">Always request a CARFAX or AutoCheck report before buying</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Consider Timing</p>
              <p className="text-xs text-muted-foreground">End of month/year often brings better deals as dealers meet quotas</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Expand Your Search Radius</p>
              <p className="text-xs text-muted-foreground">Sometimes traveling further can save you thousands</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
