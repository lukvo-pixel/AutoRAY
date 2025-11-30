import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus, MapPin, Gauge, AlertCircle } from "lucide-react";

type MarketplaceTab = "used" | "new";

interface CarListing {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  price: number;
  mileage: number;
  location: string;
  condition: string;
  image?: string;
}

const USED_CARS: CarListing[] = [
  { id: "1", year: 2018, make: "BMW", model: "3 Series", trim: "Sport Line", price: 24900, mileage: 45000, location: "Los Angeles, CA", condition: "Verified Owner" },
  { id: "2", year: 2020, make: "Toyota", model: "Camry", trim: "LE", price: 19500, mileage: 32000, location: "San Francisco, CA", condition: "Private Seller" },
  { id: "3", year: 2017, make: "Honda", model: "Civic", trim: "EX", price: 16800, mileage: 58000, location: "San Diego, CA", condition: "Certified" },
  { id: "4", year: 2019, make: "Tesla", model: "Model 3", trim: "Standard", price: 35200, mileage: 28000, location: "Oakland, CA", condition: "Verified Owner" },
  { id: "5", year: 2021, make: "Hyundai", model: "Elantra", trim: "SEL", price: 18900, mileage: 15000, location: "Santa Ana, CA", condition: "Private Seller" },
  { id: "6", year: 2016, make: "Ford", model: "F-150", trim: "XLT", price: 22500, mileage: 72000, location: "Fresno, CA", condition: "Verified Owner" },
];

const NEW_CARS: CarListing[] = [
  { id: "n1", year: 2025, make: "BMW", model: "3 Series", trim: "330i", price: 45000, mileage: 0, location: "Los Angeles, CA", condition: "AutoRAY Partner" },
  { id: "n2", year: 2025, make: "Tesla", model: "Model Y", trim: "Long Range", price: 58000, mileage: 0, location: "San Francisco, CA", condition: "AutoRAY Partner" },
  { id: "n3", year: 2025, make: "Toyota", model: "Camry", trim: "LE", price: 28000, mileage: 0, location: "San Diego, CA", condition: "AutoRAY Partner" },
  { id: "n4", year: 2025, make: "Honda", model: "Accord", trim: "EX", price: 32000, mileage: 0, location: "Oakland, CA", condition: "AutoRAY Partner" },
];

export default function ExploreCarFinder() {
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("used");
  const [showListModal, setShowListModal] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<string[]>([]);
  const [selectedMileage, setSelectedMileage] = useState<string[]>([]);
  const [location, setLocation] = useState("");

  const cars = activeTab === "used" ? USED_CARS : NEW_CARS;

  const yearOptions = ["2015–2018", "2019–2021", "2022+"];
  const bodyTypeOptions = ["Sedan", "Coupe", "SUV", "Truck", "EV", "Other"];
  const mileageOptions = ["<50k", "50–100k", "100k+"];

  const toggleFilter = (item: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-muted-foreground">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveTab("used")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "used"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 scale-105"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-used-cars-tab"
        >
          Used Cars Marketplace
        </button>
        <button
          onClick={() => setActiveTab("new")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "new"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 scale-105"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-new-cars-tab"
        >
          New Cars Marketplace
        </button>
      </div>

      {/* Hero Summary Bar */}
      <Card className="p-4 bg-gradient-to-r from-primary/10 via-purple-500/10 to-transparent border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Car className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {activeTab === "used"
                ? "Browse verified used vehicles or list your own car for sale."
                : "Discover brand-new vehicles from trusted dealers."}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Total Listings</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {activeTab === "used" ? "1,240" : "342"}
            </p>
          </div>
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Average Price</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {activeTab === "used" ? "$24.9K" : "$45.2K"}
            </p>
          </div>
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Top Region</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              California
            </p>
          </div>
        </div>
      </Card>

      {/* Two Column Layout: Filters + Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Panel - Left */}
        <Card className="lg:col-span-1 p-4 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 h-fit">
          <div className="space-y-4">
            <p className="font-semibold text-sm">Filters</p>

            {/* Price Range */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Price Range</p>
              <input type="range" min="0" max="100000" className="w-full" data-testid="slider-price" />
              <p className="text-xs mt-1">${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}</p>
            </div>

            {/* Year */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Year</p>
              <div className="space-y-2">
                {yearOptions.map(year => (
                  <button
                    key={year}
                    onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                    className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                      selectedYears.includes(year)
                        ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                        : "bg-background/50 border border-primary/10 text-muted-foreground"
                    }`}
                    data-testid={`button-filter-year-${year}`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            {/* Body Type */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Body Type</p>
              <div className="space-y-1">
                {bodyTypeOptions.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                    className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                      selectedBodyTypes.includes(type)
                        ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                        : "bg-background/50 border border-primary/10 text-muted-foreground"
                    }`}
                    data-testid={`button-filter-type-${type}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Mileage */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Mileage</p>
              <div className="space-y-1">
                {mileageOptions.map(m => (
                  <button
                    key={m}
                    onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                    className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                      selectedMileage.includes(m)
                        ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                        : "bg-background/50 border border-primary/10 text-muted-foreground"
                    }`}
                    data-testid={`button-filter-mileage-${m}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Location</p>
              <input
                type="text"
                placeholder="Search city..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-2 py-1 text-xs bg-background/50 border border-primary/10 rounded text-foreground placeholder:text-muted-foreground"
                data-testid="input-location"
              />
            </div>

            {/* Reset Filters */}
            <button
              onClick={() => {
                setSelectedYears([]);
                setSelectedBodyTypes([]);
                setSelectedMileage([]);
                setLocation("");
                setPriceRange([0, 100000]);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
              data-testid="button-reset-filters"
            >
              Reset Filters
            </button>
          </div>
        </Card>

        {/* Listings Grid - Right */}
        <div className="lg:col-span-3">
          {/* CTA Button */}
          <div className="flex justify-end mb-4">
            <Button
              onClick={() => setShowListModal(true)}
              className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500"
              data-testid="button-list-car"
            >
              <Plus className="h-4 w-4" />
              {activeTab === "used" ? "List Your Car for Sale" : "Contact Sales"}
            </Button>
          </div>

          {/* Listings Grid */}
          {cars.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cars.map(car => (
                <Card
                  key={car.id}
                  className="overflow-hidden bg-gradient-to-br from-card/80 to-card/40 border-primary/20 hover-elevate transition-all"
                  data-testid={`card-car-${car.id}`}
                >
                  {/* Image Placeholder */}
                  <div className="w-full h-40 bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                    <Car className="h-12 w-12 text-primary/50" />
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Title */}
                    <div>
                      <p className="font-semibold text-sm">{car.year} {car.make} {car.model}</p>
                      <p className="text-xs text-muted-foreground">{car.trim}</p>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1">
                        <Gauge className="h-3 w-3" />
                        {car.mileage > 0 ? `${car.mileage.toLocaleString()} mi` : "0 miles (New)"}
                      </p>
                      <p className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {car.location}
                      </p>
                    </div>

                    {/* Price */}
                    <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      ${car.price.toLocaleString()}
                    </p>

                    {/* Condition Badge */}
                    <div className="inline-block px-2 py-1 bg-primary/20 border border-primary/30 rounded text-xs font-medium text-primary">
                      {car.condition}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button variant="default" size="sm" className="flex-1" data-testid={`button-view-${car.id}`}>
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1" data-testid={`button-message-${car.id}`}>
                        Message
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Car className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">
                {activeTab === "used" ? "No used cars listed yet. Be the first to sell on EvoSync." : "No dealer inventory connected yet."}
              </p>
              <Button className="mt-4" data-testid="button-empty-state-cta">
                {activeTab === "used" ? "+ List Your Car for Sale" : "Contact Sales"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
