import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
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
  Package,
  Facebook,
  MessageSquare,
  Recycle
} from "lucide-react";
import { CostCalculator } from "@/components/cost-calculator";
import autoZoneImage from "@assets/stock_images/autozone_official_st_ce7460cf.jpg";
import oReillyImage from "@assets/stock_images/o'reilly_auto_parts__7248f763.jpg";
import napaImage from "@assets/stock_images/napa_auto_parts_offi_b70cf1d5.jpg";
import advanceImage from "@assets/stock_images/advance_auto_parts_o_05418053.jpg";
import pepBoysImage from "@assets/stock_images/pep_boys_official_lo_4648c51d.jpg";
import rockAutoImage from "@assets/stock_images/rockauto_official_lo_6cbf2a77.jpg";
import amazonImage from "@assets/stock_images/amazon_logo_brand_of_a8706c86.jpg";
import ebayImage from "@assets/stock_images/ebay_motors_official_15712116.jpg";
import offerUpImage from "@assets/stock_images/offerup_official_log_e47337f2.jpg";
import mechanicImage from "@assets/stock_images/auto_mechanic_shop_g_41662502.jpg";
import walmartImage from "@assets/stock_images/walmart_logo_brand_o_58a85655.jpg";
import carquestImage from "@assets/stock_images/carquest_auto_parts__5a58a715.jpg";
import tireRackImage from "@assets/stock_images/tire_rack_official_l_ad9ef8ef.jpg";
import summitImage from "@assets/stock_images/summit_racing_offici_73589ce1.jpg";
import jegsImage from "@assets/stock_images/jegs_performance_off_a774cfda.jpg";
import partsGeekImage from "@assets/stock_images/partsgeek_official_l_94a9bb24.jpg";
import fourWheelPartsImage from "@assets/stock_images/4_wheel_parts_offici_7837fee0.jpg";
import caridImage from "@assets/stock_images/carid_official_logo__bbe8cd2e.jpg";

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
  Globe,
  Facebook,
  MessageSquare,
  Recycle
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
  },
  {
    id: 'walmart',
    name: 'Walmart Automotive',
    type: 'hybrid',
    priceTier: 'low',
    features: ['Everyday Low Prices', '4,700+ Stores', 'Free Pickup'],
    evoEndorsed: true,
    ctaUrl: 'https://www.walmart.com/auto',
    image: walmartImage,
    icon: Store
  },
  {
    id: 'carquest',
    name: 'CarQuest Auto Parts',
    type: 'hybrid',
    priceTier: 'mid',
    features: ['Professional Quality', 'Technical Support', '3,000+ Stores'],
    evoEndorsed: true,
    ctaUrl: 'https://www.carquest.com',
    image: carquestImage,
    icon: Wrench
  },
  {
    id: 'tirerack',
    name: 'Tire Rack',
    type: 'online',
    priceTier: 'competitive',
    features: ['Tire Specialists', 'Expert Reviews', 'Installation Network'],
    evoEndorsed: true,
    ctaUrl: 'https://www.tirerack.com',
    image: tireRackImage,
    icon: Globe
  },
  {
    id: 'summit',
    name: 'Summit Racing',
    type: 'online',
    priceTier: 'competitive',
    features: ['Performance Parts', 'Fast Shipping', 'Expert Staff'],
    evoEndorsed: true,
    ctaUrl: 'https://www.summitracing.com',
    image: summitImage,
    icon: TrendingUp
  },
  {
    id: 'jegs',
    name: 'JEGS',
    type: 'online',
    priceTier: 'competitive',
    features: ['Racing Performance', 'Guaranteed Fitment', 'Tech Support'],
    evoEndorsed: true,
    ctaUrl: 'https://www.jegs.com',
    image: jegsImage,
    icon: Star
  },
  {
    id: 'partsgeek',
    name: 'PartsGeek',
    type: 'online',
    priceTier: 'low',
    features: ['Discount Prices', 'Huge Inventory', 'Fast Delivery'],
    evoEndorsed: true,
    ctaUrl: 'https://www.partsgeek.com',
    image: partsGeekImage,
    icon: DollarSign
  },
  {
    id: '4wheelparts',
    name: '4 Wheel Parts',
    type: 'hybrid',
    priceTier: 'competitive',
    features: ['Truck & SUV Specialist', 'Lift Kits', '75+ Stores'],
    evoEndorsed: false,
    ctaUrl: 'https://www.4wheelparts.com',
    image: fourWheelPartsImage,
    icon: Car
  },
  {
    id: 'carid',
    name: 'CARiD',
    type: 'online',
    priceTier: 'competitive',
    features: ['Custom Accessories', 'Virtual Fitment', '1M+ Products'],
    evoEndorsed: false,
    ctaUrl: 'https://www.carid.com',
    image: caridImage,
    icon: ShoppingCart
  },
  {
    id: 'facebook',
    name: 'Facebook Marketplace',
    type: 'online',
    priceTier: 'low',
    features: ['Local Sellers', 'Free Listings', 'Chat Directly'],
    evoEndorsed: false,
    ctaUrl: 'https://www.facebook.com/marketplace/category/vehicles',
    image: mechanicImage,
    icon: Facebook
  },
  {
    id: 'craigslist',
    name: 'Craigslist',
    type: 'online',
    priceTier: 'low',
    features: ['Free Classifieds', 'Local Only', 'Negotiate Price'],
    evoEndorsed: false,
    ctaUrl: 'https://www.craigslist.org',
    image: mechanicImage,
    icon: MessageSquare
  },
  {
    id: 'carpart',
    name: 'Car-Part.com',
    type: 'online',
    priceTier: 'low',
    features: ['OEM Used Parts', '7,000+ Yards', 'VIN Search'],
    evoEndorsed: true,
    ctaUrl: 'https://www.car-part.com',
    image: mechanicImage,
    icon: Recycle
  },
  {
    id: 'lkq',
    name: 'LKQ Pick Your Part',
    type: 'hybrid',
    priceTier: 'low',
    features: ['Self-Service', 'Pull Your Own', 'Cheap OEM'],
    evoEndorsed: true,
    ctaUrl: 'https://www.lkqonline.com',
    image: mechanicImage,
    icon: Recycle
  }
];

function RetailerShowcaseSection({ onQuickSearch, onTriggerSearch }: { onQuickSearch?: (partName: string) => void, onTriggerSearch?: (partName: string) => void }) {
  const { t } = useTranslation();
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
    <div className="space-y-12 py-8">
      {/* Section Header - Apple-style minimal */}
      <div className="text-center space-y-3 px-4">
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
          Trusted Retailers
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Shop from top automotive parts retailers
        </p>
      </div>

      {/* Filters & Sort - Minimal centered style */}
      <div className="space-y-4 px-4">
        {/* Type Filters */}
        <div className="flex flex-wrap gap-3 items-center justify-center">
          <button
            onClick={() => setFilterType('all')}
            className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              filterType === 'all'
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                : 'bg-muted/40 hover:bg-muted/60 text-foreground'
            }`}
            data-testid="filter-all"
          >
            {t('partsFinder.all')}
          </button>
          <button
            onClick={() => setFilterType('hybrid')}
            className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              filterType === 'hybrid'
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                : 'bg-muted/40 hover:bg-muted/60 text-foreground'
            }`}
            data-testid="filter-hybrid"
          >
            {t('partsFinder.onlineStore')}
          </button>
          <button
            onClick={() => setFilterType('online')}
            className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              filterType === 'online'
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                : 'bg-muted/40 hover:bg-muted/60 text-foreground'
            }`}
            data-testid="filter-online"
          >
            {t('partsFinder.onlineOnly')}
          </button>
          <button
            onClick={() => setFilterType('physical')}
            className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
              filterType === 'physical'
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                : 'bg-muted/40 hover:bg-muted/60 text-foreground'
            }`}
            data-testid="filter-physical"
          >
            {t('partsFinder.physical')}
          </button>
        </div>

        {/* Sort Options - Apple-style minimal pills */}
        <div className="flex flex-wrap gap-2 items-center justify-center">
          <span className="text-xs text-muted-foreground mr-1">{t('partsFinder.sortBy')}</span>
          <button
            onClick={() => setSortBy('price')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
              sortBy === 'price'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="sort-price"
          >
            {t('partsFinder.priceLowHigh')}
          </button>
          <button
            onClick={() => setSortBy('evo')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
              sortBy === 'evo'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="sort-evo"
          >
            {t('partsFinder.evoPicksFirst')}
          </button>
          <button
            onClick={() => setSortBy('name')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
              sortBy === 'name'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="sort-name"
          >
            {t('partsFinder.nameAZ')}
          </button>
        </div>
      </div>

      {/* Retailers Grid - Apple-style clean with max-width */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 px-4 max-w-7xl mx-auto">
        {filteredRetailers.map((retailer) => (
          <div 
            key={retailer.id}
            className="group relative bg-card/30 backdrop-blur-sm rounded-2xl overflow-hidden hover:bg-card/50 transition-all duration-500"
            data-testid={`card-retailer-${retailer.id}`}
          >
            {/* AI Best Price Badge - Minimal floating */}
            {aiBestPrice?.id === retailer.id && (
              <div className="absolute top-3 right-3 z-20">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-md shadow-lg shadow-primary/30">
                  <Sparkles className="h-3 w-3 text-primary-foreground" />
                  <span className="text-xs font-semibold text-primary-foreground">{t('partsFinder.aiBestPrice')}</span>
                </div>
              </div>
            )}
            {retailer.evoEndorsed && aiBestPrice?.id !== retailer.id && (
              <div className="absolute top-3 right-3 z-20">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 backdrop-blur-md border border-purple-500/30">
                  <Zap className="h-3 w-3 text-purple-400" />
                  <span className="text-xs font-semibold text-purple-300">{t('partsFinder.evoSyncPick')}</span>
                </div>
              </div>
            )}

            {/* Large Image - Apple-style clean */}
            <div className="relative h-64 overflow-hidden bg-muted/20">
              <img 
                src={retailer.image} 
                alt={retailer.name}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            </div>

            {/* Content - Minimal Apple spacing */}
            <div className="p-5 space-y-4">
              {/* Name - Clean typography */}
              <h3 className="text-2xl font-semibold tracking-tight">{retailer.name}</h3>
              
              {/* Type badge - Single minimal pill */}
              <div className="inline-flex px-3 py-1 rounded-full bg-muted/40 text-xs font-medium text-muted-foreground">
                {retailer.type === 'hybrid' ? t('partsFinder.onlineStore') : retailer.type === 'online' ? t('partsFinder.onlineOnly') : t('partsFinder.physical')}
              </div>

              {/* Features - Ultra minimal */}
              <div className="space-y-1.5 text-sm text-muted-foreground">
                {retailer.features.slice(0, 3).map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-primary/40" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button - Clean Apple style */}
              <button
                onClick={() => {
                  if (retailer.id === 'mechanics') {
                    document.getElementById('mechanics')?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onTriggerSearch?.('brake pads');
                  }
                }}
                className="w-full py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 font-medium text-sm flex items-center justify-center gap-2"
                data-testid={`button-visit-${retailer.id}`}
              >
                {retailer.id === 'mechanics' ? t('partsFinder.findNearby') : t('partsFinder.searchPartsBtn')}
                <Search className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PartsFinder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  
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
        title: t('partsFinder.geoNotSupported'),
        description: t('partsFinder.geoNotSupportedDesc'),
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
          title: t('partsFinder.locationDetected'),
          description: t('partsFinder.locationDetectedDesc')
        });
      },
      (error) => {
        toast({
          title: t('partsFinder.locationError'),
          description: t('partsFinder.locationErrorDesc'),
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
        title: t('partsFinder.locationSaved'),
        description: t('partsFinder.locationSavedDesc')
      });
    },
    onError: (error: Error) => {
      console.error("[Save Location] Error handler called:", error);
      toast({
        title: t('partsFinder.searchFailed'),
        description: t('partsFinder.searchFailedDesc'),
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
        title: t('partsFinder.searchComplete'),
        description: `${t('partsFinder.foundListings')} "${partName}": ${data.listings.length} ${t('partsFinder.listings')}`
      });
      // Scroll to results after a brief delay
      setTimeout(() => {
        document.getElementById('parts-comparison')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 300);
    },
    onError: (error) => {
      console.error("[searchPartsMutation] Error:", error);
      toast({
        title: t('partsFinder.searchFailed'),
        description: t('partsFinder.searchFailedDesc'),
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
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/5 to-transparent blur-3xl -z-10" />
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
          {t('partsFinder.title')}
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          {t('partsFinder.subtitle')}
        </p>
      </div>

      {/* Main Search Section - Top of page */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-background to-transparent shadow-lg shadow-primary/10">
        <CardHeader className="relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-br from-primary/20 to-transparent blur-3xl" />
          <CardTitle className="flex items-center gap-2 text-2xl relative z-10">
            <Search className="h-6 w-6 text-primary" />
            {t('partsFinder.searchParts')}
          </CardTitle>
          <CardDescription className="text-base relative z-10">
            {t('partsFinder.aiRecommendationsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="part-name-main" className="text-base font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              {t('partsFinder.partName')}
            </Label>
            <div className="flex gap-2">
              <Input
                id="part-name-main"
                placeholder={t('partsFinder.partNamePlaceholder')}
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchParts();
                  }
                }}
                className="text-base border-primary/20 focus:border-primary/40 focus:ring-primary/20"
                data-testid="input-part-name"
              />
              <Button
                onClick={handleSearchParts}
                className="px-6 bg-gradient-to-r from-primary to-purple-500 hover-elevate shadow-lg shadow-primary/20"
                disabled={searchPartsMutation.isPending || !partName.trim()}
                data-testid="button-search-parts"
                size="lg"
              >
                {searchPartsMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Searching...
                  </div>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    {t('partsFinder.searchPartsBtn')}
                  </>
                )}
              </Button>
            </div>
          </div>

          {vehicles.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="vehicle-select" className="text-sm flex items-center gap-2">
                <Car className="h-3.5 w-3.5 text-purple-500" />
                {t('partsFinder.selectVehicle')}
              </Label>
              <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                <SelectTrigger id="vehicle-select" data-testid="select-vehicle" className="border-primary/20">
                  <SelectValue placeholder={t('partsFinder.chooseVehicle')} />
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
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Location Section */}
        <Card data-testid="card-location" className="border-purple-500/20 shadow-lg shadow-purple-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-purple-500" />
              {t('partsFinder.location')}
            </CardTitle>
            <CardDescription>
              {t('partsFinder.aiRecommendations')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                onClick={getCurrentLocation}
                variant="outline"
                className="flex-1 hover-elevate border-primary/30"
                data-testid="button-get-location"
              >
                <Navigation className="h-4 w-4 mr-2" />
                {t('partsFinder.getCurrentLocation')}
              </Button>
              <Button
                onClick={() => saveLocationMutation.mutate()}
                variant="default"
                className="bg-purple-500 hover:bg-purple-600 hover-elevate"
                disabled={
                  saveLocationMutation.isPending || 
                  ((!latitude || !longitude) && !zipCode && !locationName)
                }
                data-testid="button-save-location"
              >
                {t('partsFinder.saveLocation')}
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location-name">{t('partsFinder.location')}</Label>
              <Input
                id="location-name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder={t('partsFinder.zipCodePlaceholder')}
                data-testid="input-location-name"
                className="border-purple-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="zip-code">{t('partsFinder.zipCodePlaceholder')}</Label>
              <Input
                id="zip-code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                placeholder={t('partsFinder.zipCodePlaceholder')}
                data-testid="input-zip-code"
                className="border-purple-500/20"
              />
            </div>

            {latitude && longitude && (
              <div className="text-sm text-muted-foreground">
                Coordinates: {latitude}, {longitude}
              </div>
            )}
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

      {/* Store Recommendation Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Store Recommendation</h2>
          <p className="text-muted-foreground">
            Premium automotive parts sources recommended by EvoSync
          </p>
        </div>
        <RetailerShowcaseSection onQuickSearch={setPartName} onTriggerSearch={handleTriggerSearch} />
      </div>

      {/* Cost Calculator */}
      <CostCalculator />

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
        </CardContent>
      </Card>
    </div>
  );
}
