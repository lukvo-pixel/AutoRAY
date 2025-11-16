import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import type { PartSearchResponse, PartListing } from "@shared/schema";
import { 
  MapPin, 
  Navigation, 
  Search, 
  ExternalLink,
  ShoppingCart,
  Wrench,
  Settings,
  DollarSign,
  Store,
  Car,
  Star,
  Book,
  Phone,
  MapPinned,
  Sparkles,
  TrendingUp,
  Globe,
  Zap,
  Package
} from "lucide-react";
import { CostCalculator } from "@/components/cost-calculator";
import autoZoneImage from "@assets/stock_images/autozone_auto_parts__bf062f66.jpg";
import oReillyImage from "@assets/stock_images/o'reilly_auto_parts__a7c5b1b2.jpg";
import napaImage from "@assets/stock_images/napa_auto_parts_stor_43216400.jpg";
import advanceImage from "@assets/stock_images/advance_auto_parts_s_6d4194e5.jpg";
import pepBoysImage from "@assets/stock_images/pep_boys_auto_parts__01e21441.jpg";
import rockAutoImage from "@assets/stock_images/rockauto_auto_parts__763a5a0b.jpg";
import amazonImage from "@assets/stock_images/amazon_logo_brand_11a38aed.jpg";
import ebayImage from "@assets/stock_images/ebay_motors_logo_bra_5be41fe8.jpg";
import offerUpImage from "@assets/stock_images/offerup_logo_marketp_7bb9fa91.jpg";
import mechanicImage from "@assets/stock_images/auto_mechanic_shop_g_41662502.jpg";

interface RetailerLink {
  retailer: string;
  name: string;
  url: string;
  icon: string;
  description: string;
}

interface MechanicResult {
  name: string;
  address: string;
  rating?: number;
  userRatingsTotal?: number;
  phoneNumber?: string;
  isOpen?: boolean;
  latitude: number;
  longitude: number;
  placeId?: string;
}

interface MechanicsResponse {
  mechanics: MechanicResult[];
  fallbackLinks: RetailerLink[];
  source: 'api' | 'fallback';
}

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
}

const iconMap: Record<string, any> = {
  ShoppingCart,
  Wrench,
  Tool: Settings,
  DollarSign,
  Store,
  Car,
  MapPin,
  Star,
  Book,
  Package,
  TrendingUp,
  Globe
};

interface TrustedRetailer {
  id: string;
  name: string;
  type: 'physical' | 'online' | 'hybrid';
  priceTier: 'low' | 'mid' | 'competitive';
  features: string[];
  evoEndorsed: boolean;
  ctaUrl: string;
  image: string;
  icon: any;
}

const trustedRetailers: TrustedRetailer[] = [
  {
    id: 'autozone',
    name: 'AutoZone',
    type: 'hybrid',
    priceTier: 'mid',
    features: ['Lifetime Warranties', 'Same-Day Pickup', 'Free Testing'],
    evoEndorsed: true,
    ctaUrl: 'https://www.autozone.com',
    image: autoZoneImage,
    icon: Store
  },
  {
    id: 'oreilly',
    name: "O'Reilly Auto Parts",
    type: 'hybrid',
    priceTier: 'mid',
    features: ['5,800+ Stores', 'Expert Staff', 'Price Match'],
    evoEndorsed: true,
    ctaUrl: 'https://www.oreillyauto.com',
    image: oReillyImage,
    icon: Wrench
  },
  {
    id: 'napa',
    name: 'NAPA Auto Parts',
    type: 'hybrid',
    priceTier: 'mid',
    features: ['6,000+ Locations', 'Quality Parts', 'Expert Advice'],
    evoEndorsed: true,
    ctaUrl: 'https://www.napaonline.com',
    image: napaImage,
    icon: Star
  },
  {
    id: 'advance',
    name: 'Advance Auto Parts',
    type: 'hybrid',
    priceTier: 'mid',
    features: ['Speed Perks Rewards', 'Free Store Pickup', 'Pro Member Discounts'],
    evoEndorsed: true,
    ctaUrl: 'https://www.advanceautoparts.com',
    image: advanceImage,
    icon: Car
  },
  {
    id: 'pepboys',
    name: 'Pep Boys',
    type: 'hybrid',
    priceTier: 'mid',
    features: ['Service & Parts', '1,000+ Locations', 'Tires & Installation'],
    evoEndorsed: true,
    ctaUrl: 'https://www.pepboys.com',
    image: pepBoysImage,
    icon: Settings
  },
  {
    id: 'rockauto',
    name: 'RockAuto',
    type: 'online',
    priceTier: 'low',
    features: ['Lowest Prices', 'Huge Catalog', 'Parts Since 1920s'],
    evoEndorsed: true,
    ctaUrl: 'https://www.rockauto.com',
    image: rockAutoImage,
    icon: TrendingUp
  },
  {
    id: 'amazon',
    name: 'Amazon Automotive',
    type: 'online',
    priceTier: 'competitive',
    features: ['Prime Shipping', 'Easy Returns', 'Confirmed Fit'],
    evoEndorsed: true,
    ctaUrl: 'https://www.amazon.com/automotive',
    image: amazonImage,
    icon: ShoppingCart
  },
  {
    id: 'ebay',
    name: 'eBay Motors',
    type: 'online',
    priceTier: 'competitive',
    features: ['Used & New Parts', 'Rare Finds', 'Auction Format'],
    evoEndorsed: false,
    ctaUrl: 'https://www.ebay.com/motors',
    image: ebayImage,
    icon: Globe
  },
  {
    id: 'offerup',
    name: 'OfferUp',
    type: 'online',
    priceTier: 'low',
    features: ['Local Marketplace', 'Meet Locally', 'Great Deals on Used Parts'],
    evoEndorsed: false,
    ctaUrl: 'https://offerup.com',
    image: offerUpImage,
    icon: Package
  }
];

function RetailerShowcaseSection({ onQuickSearch, onTriggerSearch }: { onQuickSearch?: (partName: string) => void, onTriggerSearch?: (partName: string) => void }) {
  const [filterType, setFilterType] = useState<'all' | 'online' | 'physical' | 'hybrid'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'evo'>('price');

  // Filter out mechanics - it's handled in a separate section
  const retailersOnly = trustedRetailers.filter(r => r.id !== 'mechanics');

  const filteredRetailers = retailersOnly
    .filter(r => filterType === 'all' || r.type === filterType)
    .sort((a, b) => {
      if (sortBy === 'evo') {
        if (a.evoEndorsed === b.evoEndorsed) return a.name.localeCompare(b.name);
        return a.evoEndorsed ? -1 : 1;
      }
      if (sortBy === 'price') {
        // AI-powered sorting: prioritize low prices first
        const priceOrder = { low: 0, mid: 1, competitive: 2 };
        return priceOrder[a.priceTier] - priceOrder[b.priceTier];
      }
      return a.name.localeCompare(b.name);
    });
  
  // AI Best Price recommendation - first item when sorted by price with lowest tier
  const aiBestPrice = sortBy === 'price' && filteredRetailers.length > 0 ? filteredRetailers[0] : null;

  return (
    <div className="space-y-6 mb-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-accent/10 via-background to-primary/5 p-8">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgwLDIxMiwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30" />
        
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/30 bg-accent/10 backdrop-blur-sm mb-4">
            <Sparkles className="h-4 w-4 text-accent animate-pulse-glow" />
            <span className="text-sm font-medium text-accent">EvoSync Curated</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient-x">
              Trusted Retailers
            </span>
          </h2>
          
          <p className="text-muted-foreground text-lg">
            Premium automotive parts sources recommended by EvoSync for quality, pricing, and reliability
          </p>
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <Badge 
            variant={filterType === 'all' ? 'default' : 'outline'}
            className="cursor-pointer hover-elevate"
            onClick={() => setFilterType('all')}
            data-testid="filter-all"
          >
            All ({retailersOnly.length})
          </Badge>
          <Badge 
            variant={filterType === 'hybrid' ? 'default' : 'outline'}
            className="cursor-pointer hover-elevate"
            onClick={() => setFilterType('hybrid')}
            data-testid="filter-hybrid"
          >
            Online + Store ({trustedRetailers.filter(r => r.type === 'hybrid').length})
          </Badge>
          <Badge 
            variant={filterType === 'online' ? 'default' : 'outline'}
            className="cursor-pointer hover-elevate"
            onClick={() => setFilterType('online')}
            data-testid="filter-online"
          >
            Online Only ({trustedRetailers.filter(r => r.type === 'online').length})
          </Badge>
          <Badge 
            variant={filterType === 'physical' ? 'default' : 'outline'}
            className="cursor-pointer hover-elevate"
            onClick={() => setFilterType('physical')}
            data-testid="filter-physical"
          >
            Physical ({trustedRetailers.filter(r => r.type === 'physical').length})
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-40" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="evo">EvoSync Picks First</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
              <SelectItem value="price">Price: Low to High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Retailers Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredRetailers.map((retailer) => (
          <Card 
            key={retailer.id}
            className={`hover-elevate group relative overflow-hidden ${
              retailer.evoEndorsed 
                ? "border-l-4 border-l-accent bg-gradient-to-br from-accent/5 to-transparent" 
                : "border-primary/10"
            }`}
            data-testid={`card-retailer-${retailer.id}`}
          >
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* AI Best Price Badge - Priority over EvoSync badge when sorted by price */}
            {aiBestPrice?.id === retailer.id ? (
              <div className="absolute top-3 right-3 z-20">
                <Badge className="bg-primary/90 text-primary-foreground border-primary animate-pulse-glow">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI Best Price
                </Badge>
              </div>
            ) : retailer.evoEndorsed && (
              <div className="absolute top-3 right-3 z-20">
                <Badge className="bg-accent/20 text-accent border-accent/30 animate-pulse-glow">
                  <Zap className="h-3 w-3 mr-1" />
                  EvoSync Pick
                </Badge>
              </div>
            )}

            {/* Image */}
            <div className="relative h-40 overflow-hidden">
              <img 
                src={retailer.image} 
                alt={retailer.name}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            </div>

            <CardHeader className="relative z-10 pb-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <retailer.icon className="h-4 w-4 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{retailer.name}</CardTitle>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="text-xs">
                  {retailer.type === 'hybrid' ? 'Online + Store' : retailer.type === 'online' ? 'Online Only' : 'Physical Store'}
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${
                    retailer.priceTier === 'low' 
                      ? 'border-chart-2/50 text-chart-2' 
                      : 'border-primary/50'
                  }`}
                >
                  {retailer.priceTier === 'low' ? 'Best Price' : retailer.priceTier === 'mid' ? 'Mid-Range' : 'Competitive'}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="relative z-10 space-y-4">
              <ul className="space-y-1 text-sm text-muted-foreground">
                {retailer.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-primary" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => {
                  if (retailer.id === 'mechanics') {
                    // Scroll to mechanics section
                    document.getElementById('mechanics')?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    // Trigger search with a popular part name
                    onTriggerSearch?.('brake pads');
                  }
                }}
                className="w-full glow-hover bg-primary/70 hover:bg-primary/80 border-primary/30"
                size="sm"
                data-testid={`button-visit-${retailer.id}`}
              >
                {retailer.id === 'mechanics' ? 'Find Nearby' : 'Search Parts'}
                <Search className="h-3 w-3 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function PartsFinder() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [partName, setPartName] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [zipCode, setZipCode] = useState("");
  const [locationName, setLocationName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [searchResults, setSearchResults] = useState<PartSearchResponse | null>(null);
  const [mechanics, setMechanics] = useState<MechanicsResponse | null>(null);
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'retailer'>('price');
  const [filterInStock, setFilterInStock] = useState<boolean>(false);

  // Fetch user's vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles'],
  });

  // Initialize location from user preferences
  useEffect(() => {
    if (user) {
      setLatitude(user.preferredLatitude || "");
      setLongitude(user.preferredLongitude || "");
      setLocationName(user.preferredLocationName || "");
      setZipCode(user.preferredZipCode || "");
    }
  }, [user]);

  // Get current location from browser
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation",
        variant: "destructive"
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toString();
        const lon = position.coords.longitude.toString();
        setLatitude(lat);
        setLongitude(lon);
        setLocationName("Current Location");
        
        toast({
          title: "Location detected",
          description: "Using your current location"
        });
      },
      (error) => {
        toast({
          title: "Location error",
          description: "Could not get your location. Please enter manually.",
          variant: "destructive"
        });
      }
    );
  };

  // Save location preference
  const saveLocationMutation = useMutation({
    mutationFn: async () => {
      console.log("[Save Location] Starting mutation...");
      // Build payload - only include non-empty values
      const payload: {
        latitude?: string;
        longitude?: string;
        locationName?: string;
        zipCode?: string;
      } = {};
      
      if (latitude && latitude.trim().length > 0) {
        payload.latitude = latitude.trim();
      }
      if (longitude && longitude.trim().length > 0) {
        payload.longitude = longitude.trim();
      }
      if (locationName && locationName.trim().length > 0) {
        payload.locationName = locationName.trim();
      }
      if (zipCode && zipCode.trim().length > 0) {
        payload.zipCode = zipCode.trim();
      }
      
      console.log("[Save Location] Payload:", payload);
      const result = await apiRequest("/api/users/location", "PATCH", payload);
      console.log("[Save Location] Success:", result);
      return result;
    },
    onSuccess: () => {
      console.log("[Save Location] Success handler called");
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "Location saved",
        description: "Your preferred location has been saved"
      });
    },
    onError: (error: Error) => {
      console.error("[Save Location] Error handler called:", error);
      toast({
        title: "Error",
        description: "Failed to save location",
        variant: "destructive"
      });
    }
  });

  // Search for parts
  const searchPartsMutation = useMutation({
    mutationFn: async (params?: { partName: string; vehicleMake?: string; vehicleModel?: string; vehicleYear?: number; zipCode?: string }) => {
      // Use provided params or fall back to state values
      const searchParams = params || {
        partName,
        vehicleMake: vehicles.find(v => v.id === selectedVehicleId)?.make,
        vehicleModel: vehicles.find(v => v.id === selectedVehicleId)?.model,
        vehicleYear: vehicles.find(v => v.id === selectedVehicleId)?.year,
        zipCode
      };
      
      console.log("[searchPartsMutation] Calling API with params:", searchParams);
      const response = await apiRequest("POST", "/api/parts/search", searchParams);
      const result = await response.json();
      console.log("[searchPartsMutation] API result:", result);
      return result;
    },
    onSuccess: (data: PartSearchResponse) => {
      console.log("[searchPartsMutation] Success! Data:", data);
      setSearchResults(data);
      toast({
        title: "Search complete",
        description: `Found ${data.listings.length} listings for "${partName}"`
      });
      // Scroll to results after a brief delay
      setTimeout(() => {
        document.getElementById('parts-comparison')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 300);
    },
    onError: (error) => {
      console.error("[searchPartsMutation] Error:", error);
      toast({
        title: "Search failed",
        description: "Could not search for parts",
        variant: "destructive"
      });
    }
  });

  // Find nearby mechanics
  const findMechanicsMutation = useMutation({
    mutationFn: async (): Promise<MechanicsResponse> => {
      // Build query params - only include non-empty values
      const params: Record<string, string> = {};
      
      if (latitude && latitude.trim().length > 0) {
        params.latitude = latitude.trim();
      }
      if (longitude && longitude.trim().length > 0) {
        params.longitude = longitude.trim();
      }
      if (zipCode && zipCode.trim().length > 0) {
        params.zipCode = zipCode.trim();
      }
      
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`/api/parts/nearby-mechanics?${queryString}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch mechanics');
      }
      
      return await response.json() as MechanicsResponse;
    },
    onSuccess: (data: MechanicsResponse) => {
      setMechanics(data);
      if (data.source === 'api' && data.mechanics.length > 0) {
        toast({
          title: "Mechanics found",
          description: `Found ${data.mechanics.length} nearby mechanics`
        });
      } else {
        toast({
          title: "Using search links",
          description: "Try the search links to find mechanics in your area"
        });
      }
    },
    onError: () => {
      toast({
        title: "Search failed",
        description: "Could not find nearby mechanics",
        variant: "destructive"
      });
    }
  });

  const handleSearchParts = () => {
    if (!partName.trim()) {
      toast({
        title: "Part name required",
        description: "Please enter a part name to search",
        variant: "destructive"
      });
      return;
    }
    searchPartsMutation.mutate(undefined);
  };

  const handleFindMechanics = () => {
    // Check if we have either coordinates OR ZIP code
    const hasCoordinates = latitude && longitude;
    const hasZipCode = zipCode && zipCode.trim().length > 0;

    if (!hasCoordinates && !hasZipCode) {
      toast({
        title: "Location required",
        description: "Please get your location or enter a ZIP code",
        variant: "destructive"
      });
      return;
    }

    // If coordinates are provided, validate them
    if (hasCoordinates) {
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);
      
      if (isNaN(lat) || isNaN(lon)) {
        toast({
          title: "Invalid coordinates",
          description: "Latitude and longitude must be valid numbers",
          variant: "destructive"
        });
        return;
      }

      if (Math.abs(lat) > 90) {
        toast({
          title: "Invalid latitude",
          description: "Latitude must be between -90 and 90",
          variant: "destructive"
        });
        return;
      }

      if (Math.abs(lon) > 180) {
        toast({
          title: "Invalid longitude",
          description: "Longitude must be between -180 and 180",
          variant: "destructive"
        });
        return;
      }
    }

    // If ZIP-only, the API will handle it with fallback search links
    findMechanicsMutation.mutate();
  };

  const handleTriggerSearch = (suggestedPart: string) => {
    console.log("[handleTriggerSearch] Called with part:", suggestedPart);
    setPartName(suggestedPart);
    // Trigger search with the suggested part name directly
    const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);
    
    const searchParams = {
      partName: suggestedPart,
      vehicleMake: selectedVehicle?.make,
      vehicleModel: selectedVehicle?.model,
      vehicleYear: selectedVehicle?.year,
      zipCode
    };
    console.log("[handleTriggerSearch] Search params:", searchParams);
    
    searchPartsMutation.mutate(searchParams);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Parts Finder</h1>
        <p className="text-muted-foreground">
          Find auto parts from top retailers and locate nearby mechanics
        </p>
      </div>

      {/* Trusted Retailers Showcase */}
      <RetailerShowcaseSection onQuickSearch={setPartName} onTriggerSearch={handleTriggerSearch} />

      {/* Cost Calculator */}
      <CostCalculator />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Location Section */}
        <Card data-testid="card-location">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Your Location
            </CardTitle>
            <CardDescription>
              Set your location to find local options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                onClick={getCurrentLocation}
                variant="outline"
                className="flex-1"
                data-testid="button-get-location"
              >
                <Navigation className="h-4 w-4 mr-2" />
                Use Current Location
              </Button>
              <Button
                onClick={() => saveLocationMutation.mutate()}
                variant="default"
                disabled={
                  saveLocationMutation.isPending || 
                  ((!latitude || !longitude) && !zipCode && !locationName)
                }
                data-testid="button-save-location"
              >
                Save
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location-name">Location Name</Label>
              <Input
                id="location-name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., Home, Work"
                data-testid="input-location-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="zip-code">ZIP Code</Label>
              <Input
                id="zip-code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                placeholder="90210"
                data-testid="input-zip-code"
              />
            </div>

            {latitude && longitude && (
              <div className="text-sm text-muted-foreground">
                Coordinates: {latitude}, {longitude}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Parts Search Section */}
        <Card data-testid="card-parts-search">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search for Parts
            </CardTitle>
            <CardDescription>
              Find parts across multiple retailers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="part-name">Part Name</Label>
              <Input
                id="part-name"
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                placeholder="e.g., brake pads, oil filter"
                data-testid="input-part-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicle">Vehicle (Optional)</Label>
              <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                <SelectTrigger id="vehicle" data-testid="select-vehicle">
                  <SelectValue placeholder="Select a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSearchParts}
              className="w-full"
              disabled={searchPartsMutation.isPending}
              data-testid="button-search-parts"
            >
              <Search className="h-4 w-4 mr-2" />
              {searchPartsMutation.isPending ? "Searching..." : "Search Parts"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Parts Comparison View */}
      {searchResults && searchResults.listings.length > 0 && (
        <div id="parts-comparison" className="space-y-6">
          {/* Summary Header */}
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">
                    Found {searchResults.listings.length} Options for "{partName}"
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {searchResults.summary.priceRange && (
                      <span className="text-base">
                        Price range: ${(searchResults.summary.priceRange.min / 100).toFixed(2)} - ${(searchResults.summary.priceRange.max / 100).toFixed(2)}
                        {searchResults.summary.averagePrice && ` • Average: $${(searchResults.summary.averagePrice / 100).toFixed(2)}`}
                      </span>
                    )}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium">Sort by:</Label>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="w-40" data-testid="select-sort-parts">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price">Price: Low to High</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="retailer">Retailer Name</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="filter-in-stock"
                    checked={filterInStock}
                    onChange={(e) => setFilterInStock(e.target.checked)}
                    className="h-4 w-4"
                    data-testid="checkbox-in-stock"
                  />
                  <Label htmlFor="filter-in-stock" className="text-sm cursor-pointer">
                    In Stock Only
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Listings Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {searchResults.listings
              .filter(listing => !filterInStock || listing.inStock)
              .sort((a, b) => {
                if (sortBy === 'price') return a.currentPrice - b.currentPrice;
                if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
                return a.retailerName.localeCompare(b.retailerName);
              })
              .map((listing) => {
                const isBestPrice = listing.id === searchResults.summary.bestPriceListing;
                const isBestValue = listing.id === searchResults.summary.bestValueListing;
                
                return (
                  <Card 
                    key={listing.id}
                    className={`hover-elevate relative ${
                      isBestPrice ? 'border-l-4 border-l-primary bg-gradient-to-br from-primary/10 to-transparent' : 
                      isBestValue ? 'border-l-4 border-l-accent bg-gradient-to-br from-accent/10 to-transparent' : ''
                    }`}
                    data-testid={`card-listing-${listing.retailerId}`}
                  >
                    {/* AI Badges */}
                    {isBestPrice && (
                      <div className="absolute top-3 right-3 z-20">
                        <Badge className="bg-primary/90 text-primary-foreground border-primary animate-pulse-glow">
                          <Sparkles className="h-3 w-3 mr-1" />
                          AI Best Price
                        </Badge>
                      </div>
                    )}
                    {isBestValue && !isBestPrice && (
                      <div className="absolute top-3 right-3 z-20">
                        <Badge className="bg-accent/90 text-accent-foreground border-accent animate-pulse-glow">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Best Value
                        </Badge>
                      </div>
                    )}

                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Store className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-muted-foreground">{listing.retailerName}</span>
                          </div>
                          <CardTitle className="text-lg">{listing.productName}</CardTitle>
                          {listing.partNumber && (
                            <p className="text-xs text-muted-foreground mt-1">Part #: {listing.partNumber}</p>
                          )}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="mt-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-primary">
                            ${(listing.currentPrice / 100).toFixed(2)}
                          </span>
                          {listing.originalPrice && (
                            <>
                              <span className="text-sm text-muted-foreground line-through">
                                ${(listing.originalPrice / 100).toFixed(2)}
                              </span>
                              {listing.savingsPercent && (
                                <Badge variant="secondary" className="text-xs">
                                  Save {listing.savingsPercent}%
                                </Badge>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Description */}
                      <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>

                      {/* Key Info */}
                      <div className="flex flex-wrap gap-2">
                        {listing.inStock ? (
                          <Badge variant="outline" className="border-chart-2/50 text-chart-2 text-xs">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-destructive/50 text-destructive text-xs">
                            Out of Stock
                          </Badge>
                        )}
                        {listing.shippingEta && (
                          <Badge variant="secondary" className="text-xs">
                            {listing.shippingEta}
                          </Badge>
                        )}
                        {listing.pickupAvailable && (
                          <Badge variant="secondary" className="text-xs">
                            Pickup Available
                          </Badge>
                        )}
                      </div>

                      {/* Rating */}
                      {listing.rating && (
                        <div className="flex items-center gap-2 text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-primary text-primary" />
                            <span className="font-medium">{listing.rating.toFixed(1)}</span>
                          </div>
                          {listing.reviewCount && (
                            <span className="text-muted-foreground">({listing.reviewCount.toLocaleString()} reviews)</span>
                          )}
                        </div>
                      )}

                      {/* Features */}
                      {listing.features && listing.features.length > 0 && (
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          {listing.features.slice(0, 3).map((feature, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <div className="h-1 w-1 rounded-full bg-primary" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Warranty */}
                      {listing.warranty && (
                        <p className="text-xs text-muted-foreground italic">Warranty: {listing.warranty}</p>
                      )}

                      {/* Buy Now Button */}
                      <Button
                        asChild
                        className="w-full glow-hover bg-primary/80 hover:bg-primary border-primary/30"
                        data-testid={`button-buy-${listing.retailerId}`}
                      >
                        <a 
                          href={listing.productUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          Buy Now at {listing.retailerName}
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </div>
      )}

      {/* Mechanics Section */}
      <Card id="mechanics" data-testid="card-mechanics">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Find Nearby Mechanics
          </CardTitle>
          <CardDescription>
            Locate auto repair shops in your area
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={handleFindMechanics}
            className="w-full"
            disabled={findMechanicsMutation.isPending || (!latitude && !longitude && !zipCode)}
            data-testid="button-find-mechanics"
          >
            <MapPinned className="h-4 w-4 mr-2" />
            {findMechanicsMutation.isPending ? "Searching..." : "Find Mechanics"}
          </Button>

          {mechanics && mechanics.mechanics.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Nearby Repair Shops</h3>
              {mechanics.mechanics.map((mechanic, idx) => (
                <Card key={idx} data-testid={`card-mechanic-${idx}`}>
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold">{mechanic.name || 'Auto Repair Shop'}</h4>
                      <p className="text-sm text-muted-foreground">
                        {mechanic.address || 'Address not available'}
                      </p>
                      <div className="flex items-center gap-4 text-sm flex-wrap">
                        {mechanic.rating && (
                          <span className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-primary text-primary" />
                            {mechanic.rating.toFixed(1)}
                            {mechanic.userRatingsTotal && ` (${mechanic.userRatingsTotal} reviews)`}
                          </span>
                        )}
                        {mechanic.phoneNumber && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {mechanic.phoneNumber}
                          </span>
                        )}
                        {mechanic.isOpen !== undefined && (
                          <span className={mechanic.isOpen ? "text-green-600" : "text-red-600"}>
                            {mechanic.isOpen ? "Open" : "Closed"}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {mechanics && mechanics.fallbackLinks.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">
                {mechanics.source === 'fallback' ? 'Search for Mechanics' : 'Or search on these sites'}
              </h3>
              <div className="grid gap-3 md:grid-cols-3">
                {mechanics.fallbackLinks.map((link) => {
                  const IconComponent = iconMap[link.icon] || MapPin;
                  return (
                    <a
                      key={link.retailer}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-elevate active-elevate-2"
                      data-testid={`link-mechanic-search-${link.retailer}`}
                    >
                      <Card className="h-full transition-colors">
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4" />
                              {link.name}
                            </span>
                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
