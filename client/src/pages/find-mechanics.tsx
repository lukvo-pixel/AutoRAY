// Find Local Mechanics - Directory for verified auto shops
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Globe, Star, Plus, Search } from "lucide-react";

interface Mechanic {
  id: string;
  businessName: string;
  address: string;
  phone?: string;
  website?: string;
  services: string[];
  rating?: number;
  subscriptionTier?: "free" | "pro" | "premium";
  messagingPriority?: boolean;
}

// Mock data for demonstration
const mockMechanics: Mechanic[] = [
  {
    id: "1",
    businessName: "Downtown Auto Repair",
    address: "123 Main St, Springfield, IL 62701",
    phone: "(217) 555-0100",
    website: "https://downtownauto.com",
    services: ["Oil Change", "Tire Rotation", "Brake Service", "Engine Diagnostics"],
    rating: 4.8,
    subscriptionTier: "premium",
    messagingPriority: true,
  },
  {
    id: "2",
    businessName: "EverGreen Automotive",
    address: "456 Oak Ave, Springfield, IL 62702",
    phone: "(217) 555-0101",
    website: "https://evergreeenauto.com",
    services: ["Transmission Repair"],
    rating: 4.6,
    subscriptionTier: "pro",
  },
  {
    id: "3",
    businessName: "Tesla & EV Specialist",
    address: "789 Tech Blvd, Springfield, IL 62703",
    phone: "(217) 555-0102",
    services: ["Battery Service"],
    rating: 4.9,
    subscriptionTier: "free",
  },
];

export default function FindMechanics() {
  const [searchQuery, setSearchQuery] = useState("");
  const [mechanics, setMechanics] = useState<Mechanic[]>(mockMechanics);

  const filteredMechanics = mechanics.filter(
    (m) =>
      m.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.services.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find Local Mechanics</h1>
        <p className="text-muted-foreground">
          Discover verified auto shops and mechanics in your area
        </p>
      </div>

      {/* CTA for Shop Owners */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">Are you a shop owner?</h3>
              <p className="text-sm text-muted-foreground">
                List your shop and connect with customers looking for trusted mechanics
              </p>
            </div>
            <Button size="lg" className="bg-primary hover:bg-primary/90" data-testid="button-list-shop">
              <Plus className="h-4 w-4 mr-2" />
              List Your Shop
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by shop name or services (e.g., 'Oil Change', 'Hybrid')..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-mechanic-search"
        />
      </div>

      {/* Mechanics Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Nearby Verified Mechanics
        </h2>

        {filteredMechanics.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center">
              <p className="text-muted-foreground mb-4">No mechanics found matching your search</p>
              <Button variant="outline" onClick={() => setSearchQuery("")}>
                Clear Search
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMechanics.map((mechanic) => (
              <Card
                key={mechanic.id}
                className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm hover:border-primary/20 transition-all"
                data-testid={`card-mechanic-${mechanic.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">{mechanic.businessName}</CardTitle>
                        {mechanic.subscriptionTier === "premium" && (
                          <Badge className="bg-accent text-accent-foreground text-xs" data-testid={`badge-premium-${mechanic.id}`}>
                            Premium
                          </Badge>
                        )}
                        {mechanic.subscriptionTier === "pro" && (
                          <Badge variant="secondary" className="text-xs" data-testid={`badge-pro-${mechanic.id}`}>
                            Featured
                          </Badge>
                        )}
                      </div>
                      {mechanic.rating && (
                        <div className="flex items-center gap-1 mt-1">
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < Math.floor(mechanic.rating || 0)
                                    ? "fill-accent text-accent"
                                    : "text-muted"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {mechanic.rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Address */}
                  <div className="flex gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{mechanic.address}</span>
                  </div>

                  {/* Services */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">Services</p>
                    <div className="flex flex-wrap gap-1">
                      {mechanic.services.map((service, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="text-xs"
                          data-testid={`badge-service-${mechanic.id}-${i}`}
                        >
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="space-y-2 pt-2 border-t border-border/50">
                    {mechanic.phone && (
                      <a
                        href={`tel:${mechanic.phone}`}
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                        data-testid={`link-phone-${mechanic.id}`}
                      >
                        <Phone className="h-4 w-4" />
                        {mechanic.phone}
                      </a>
                    )}
                    {mechanic.website && (
                      <a
                        href={mechanic.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                        data-testid={`link-website-${mechanic.id}`}
                      >
                        <Globe className="h-4 w-4" />
                        Visit Website
                      </a>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      data-testid={`button-contact-${mechanic.id}`}
                    >
                      Contact
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      data-testid={`button-directions-${mechanic.id}`}
                    >
                      Directions
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-base">Why Choose Verified Mechanics?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Trusted shops verified by our community</p>
          <p>• Real customer reviews and ratings</p>
          <p>• Transparent pricing and service details</p>
          <p>• Easy scheduling and contact information</p>
        </CardContent>
      </Card>
    </div>
  );
}
