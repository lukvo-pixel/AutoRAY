import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Search, Globe, Package, Truck, ExternalLink, Filter, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InternationalPart } from "@shared/schema";

interface InternationalPartsSearchResponse {
  parts: InternationalPart[];
  totalResults: number;
  filters: {
    manufacturers: string[];
    countries: string[];
    categories: string[];
  };
}

export default function InternationalParts() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [oemOnly, setOemOnly] = useState(false);

  const { data: countries } = useQuery<string[]>({
    queryKey: ["/api/international-parts/countries"],
  });

  const { data: manufacturers } = useQuery<string[]>({
    queryKey: selectedCountry
      ? [`/api/international-parts/manufacturers?country=${encodeURIComponent(selectedCountry)}`]
      : ["/api/international-parts/manufacturers"],
  });

  const searchMutation = useMutation<InternationalPartsSearchResponse, Error, {
    partName: string;
    country?: string;
    manufacturer?: string;
    oemOnly?: boolean;
  }>({
    mutationFn: async (params) => {
      const response = await apiRequest("POST", "/api/international-parts/search", params);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Search failed with status ${response.status}`);
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Search Complete",
        description: `Found ${data.totalResults} international ${data.totalResults === 1 ? 'part' : 'parts'}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: error.message || "Failed to search for international parts",
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Search Required",
        description: "Please enter a part name to search",
        variant: "destructive",
      });
      return;
    }

    searchMutation.mutate({
      partName: searchQuery.trim(),
      country: selectedCountry || undefined,
      manufacturer: selectedManufacturer || undefined,
      oemOnly,
    });
  };

  const formatPrice = (priceInCents: number | null | undefined) => {
    if (!priceInCents) return "N/A";
    return `$${(priceInCents / 100).toFixed(2)}`;
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Globe className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">International Parts Finder</h1>
          </div>
          <p className="text-muted-foreground">
            Search for OEM and manufacturer parts from around the world. Access genuine parts from international suppliers with direct shipping.
          </p>
        </div>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Search & Filter
            </CardTitle>
            <CardDescription>
              Search for parts and filter by country, manufacturer, and quality
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Enter part name (e.g., brake pads, alternator)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-9"
                  data-testid="input-international-parts-search"
                />
              </div>
              <Button 
                onClick={handleSearch}
                disabled={!searchQuery.trim() || searchMutation.isPending}
                data-testid="button-search-international-parts"
              >
                {searchMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Country</Label>
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger data-testid="select-country">
                    <SelectValue placeholder="All countries" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries?.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Manufacturer</Label>
                <Select value={selectedManufacturer} onValueChange={setSelectedManufacturer}>
                  <SelectTrigger data-testid="select-manufacturer">
                    <SelectValue placeholder="All manufacturers" />
                  </SelectTrigger>
                  <SelectContent>
                    {manufacturers?.map((manufacturer) => (
                      <SelectItem key={manufacturer} value={manufacturer}>
                        {manufacturer}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Quality Filter</Label>
                <div className="flex items-center space-x-2 h-9 px-3 border rounded-md">
                  <Checkbox 
                    id="oem-only" 
                    checked={oemOnly}
                    onCheckedChange={(checked) => setOemOnly(checked as boolean)}
                    data-testid="checkbox-oem-only"
                  />
                  <label
                    htmlFor="oem-only"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    OEM Parts Only
                  </label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {searchMutation.data && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                Search Results
                <span className="text-muted-foreground text-lg ml-2">
                  ({searchMutation.data.totalResults} {searchMutation.data.totalResults === 1 ? 'part' : 'parts'} found)
                </span>
              </h2>
            </div>

            {searchMutation.data.parts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No parts found matching your search criteria.</p>
                  <p className="text-sm mt-2">Try adjusting your filters or search term.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {searchMutation.data.parts.map((part) => (
                  <Card 
                    key={part.id} 
                    className="hover-elevate transition-all"
                    data-testid={`card-international-part-${part.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
                            <span className="truncate">{part.name}</span>
                            {part.isOEM === 1 && (
                              <Badge variant="default" className="bg-primary/90">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                OEM
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {part.manufacturer} • {part.manufacturerCountry}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {formatPrice(part.price)}
                          </div>
                          <div className="text-xs text-muted-foreground">{part.currency}</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {part.description}
                      </p>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="space-y-1">
                          <div className="text-muted-foreground">Part Number</div>
                          <div className="font-mono font-medium">{part.partNumber}</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-muted-foreground">Quality</div>
                          <Badge variant="outline">{part.quality}</Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="text-muted-foreground">Availability</div>
                          <div className="font-medium text-green-500">{part.availabilityStatus}</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-muted-foreground">Shipping</div>
                          <div className="flex items-center gap-1">
                            <Truck className="h-3 w-3" />
                            <span>{part.estimatedDeliveryDays} days</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t space-y-2">
                        <div className="text-sm">
                          <span className="text-muted-foreground">Supplier: </span>
                          <span className="font-medium">{part.supplierName}</span>
                          <span className="text-muted-foreground"> ({part.supplierCountry})</span>
                        </div>
                        {part.warranty && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Warranty: </span>
                            <span className="font-medium">{part.warranty}</span>
                          </div>
                        )}
                      </div>

                      {part.supplierUrl && part.supplierUrl !== '#' && (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => window.open(part.supplierUrl || '#', '_blank', 'noopener,noreferrer')}
                          data-testid={`button-view-supplier-${part.id}`}
                        >
                          View on Supplier Website
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {!searchMutation.data && (
          <Card className="border-accent/20">
            <CardContent className="py-12 text-center">
              <Globe className="h-16 w-16 mx-auto mb-4 text-primary opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Ready to find international parts</h3>
              <p className="text-muted-foreground">
                Search for genuine OEM parts and quality aftermarket components from manufacturers worldwide.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
