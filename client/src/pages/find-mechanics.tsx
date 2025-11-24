// Find Local Mechanics - Directory for verified auto shops
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MapPin, Phone, Globe, Star, Plus, Search, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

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

const mechanicListingSchema = z.object({
  businessName: z.string().min(1, "Business name required"),
  address: z.string().min(1, "Address required"),
  phone: z.string().optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  serviceCategory: z.string().min(1, "Select a service category"),
  yearsInBusiness: z.coerce.number().optional(),
  subscriptionTier: z.enum(["free", "pro", "premium"]).default("free"),
});

type MechanicListingForm = z.infer<typeof mechanicListingSchema>;

const SERVICE_CATEGORIES = [
  "Oil Change",
  "Tire Services",
  "Brake Service",
  "Engine Diagnostics",
  "Transmission Repair",
  "Suspension",
  "Electrical",
  "Hybrid Service",
  "EV Battery Service",
  "Custom Work"
];

const PRICING = {
  free: { price: 0, features: ["1 service category", "No featured placement"] },
  pro: { price: 2900, features: ["Featured placement", "Lead notifications", "Priority messaging"] },
  premium: { price: 7900, features: ["All Pro features", "Priority support", "Custom branding"] }
};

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<MechanicListingForm>({
    resolver: zodResolver(mechanicListingSchema),
    defaultValues: {
      businessName: "",
      address: "",
      phone: "",
      website: "",
      serviceCategory: "",
      yearsInBusiness: undefined,
      subscriptionTier: "free",
    },
  });

  const selectedTier = form.watch("subscriptionTier");
  const tierPrice = PRICING[selectedTier].price;

  const onSubmit = async (data: MechanicListingForm) => {
    try {
      // If upgrading to paid tier, create payment intent
      if (tierPrice > 0) {
        const paymentRes = await fetch("/api/create-subscription-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: tierPrice,
            tier: data.subscriptionTier,
          }),
        });
        
        if (!paymentRes.ok) throw new Error("Payment setup failed");
        
        toast({
          title: "Payment Intent Created",
          description: `Ready to process ${data.subscriptionTier} subscription ($${(tierPrice / 100).toFixed(2)})`,
        });
      }
      
      // Submit listing
      const res = await fetch("/api/mechanics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: data.businessName,
          address: data.address,
          phone: data.phone || undefined,
          website: data.website || undefined,
          services: [data.serviceCategory],
          yearsInBusiness: data.yearsInBusiness,
        }),
      });
      
      if (!res.ok) throw new Error("Failed to create listing");
      
      toast({
        title: "Success!",
        description: `Your shop listing has been created on the ${data.subscriptionTier} tier`,
      });
      
      form.reset();
      setIsModalOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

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
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Are you a shop owner?</h3>
                <p className="text-sm text-muted-foreground">
                  List your shop and connect with customers looking for trusted mechanics
                </p>
              </div>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-primary hover:bg-primary/90" data-testid="button-list-shop">
                  <Plus className="h-4 w-4 mr-2" />
                  List Your Shop
                </Button>
              </DialogTrigger>
            </div>
          </CardContent>
        </Card>

        {/* List Your Shop Modal */}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-list-shop">
          <DialogHeader>
            <DialogTitle>List Your Auto Shop</DialogTitle>
            <DialogDescription>
              Create your business listing and choose your subscription tier
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Business Info */}
              <div className="space-y-4">
                <h3 className="font-semibold">Business Information</h3>
                
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Auto Shop" {...field} data-testid="input-business-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St, City, State ZIP" {...field} data-testid="input-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="(555) 123-4567" {...field} data-testid="input-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://yourbusiness.com" {...field} data-testid="input-website" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="serviceCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Service Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-service">
                            <SelectValue placeholder="Select a service" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SERVICE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat} data-testid={`option-${cat}`}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="yearsInBusiness"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years in Business (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="5" {...field} data-testid="input-years" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Subscription Tier Selection */}
              <div className="space-y-4">
                <h3 className="font-semibold">Choose Your Subscription</h3>
                
                <FormField
                  control={form.control}
                  name="subscriptionTier"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-3 gap-4">
                          {(["free", "pro", "premium"] as const).map((tier) => (
                            <div
                              key={tier}
                              onClick={() => field.onChange(tier)}
                              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                selectedTier === tier
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              }`}
                              data-testid={`tier-${tier}`}
                            >
                              <div className="font-semibold capitalize mb-2">{tier}</div>
                              <div className="text-lg font-bold mb-3">
                                {tier === "free" ? "Free" : `$${(PRICING[tier].price / 100).toFixed(2)}/mo`}
                              </div>
                              <ul className="text-xs space-y-1">
                                {PRICING[tier].features.map((feature, i) => (
                                  <li key={i} className="text-muted-foreground">
                                    • {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-create-listing">
                  {tierPrice > 0 ? `Proceed to Payment` : `Create Free Listing`}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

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
