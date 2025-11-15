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
  MapPinned
} from "lucide-react";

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
  Book
};

export default function PartsFinder() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [partName, setPartName] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [zipCode, setZipCode] = useState("");
  const [locationName, setLocationName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [retailers, setRetailers] = useState<RetailerLink[]>([]);
  const [mechanics, setMechanics] = useState<MechanicsResponse | null>(null);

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
    mutationFn: async () => {
      const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);
      
      return await apiRequest("/api/parts/search", "POST", {
        partName,
        vehicleMake: selectedVehicle?.make,
        vehicleModel: selectedVehicle?.model,
        vehicleYear: selectedVehicle?.year,
        zipCode
      });
    },
    onSuccess: (data: { retailers: RetailerLink[] }) => {
      setRetailers(data.retailers);
      toast({
        title: "Search complete",
        description: `Found ${data.retailers.length} retailers`
      });
    },
    onError: () => {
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
    searchPartsMutation.mutate();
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Parts Finder</h1>
        <p className="text-muted-foreground">
          Find auto parts from top retailers and locate nearby mechanics
        </p>
      </div>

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

      {/* Retailer Results */}
      {retailers.length > 0 && (
        <Card data-testid="card-retailer-results">
          <CardHeader>
            <CardTitle>Parts Retailers</CardTitle>
            <CardDescription>
              Click to search for {partName} at these retailers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {retailers.map((retailer) => {
                const IconComponent = iconMap[retailer.icon] || Store;
                return (
                  <a
                    key={retailer.retailer}
                    href={retailer.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover-elevate active-elevate-2"
                    data-testid={`link-retailer-${retailer.retailer}`}
                  >
                    <Card className="h-full transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between text-base">
                          <span className="flex items-center gap-2">
                            <IconComponent className="h-4 w-4" />
                            {retailer.name}
                          </span>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {retailer.description}
                        </p>
                      </CardContent>
                    </Card>
                  </a>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mechanics Section */}
      <Card data-testid="card-mechanics">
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
