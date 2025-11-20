import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Search, BookOpen, AlertTriangle, DollarSign, Wrench, MapPin, Activity, 
  Clock, ChevronRight, ChevronDown, Settings, Zap, 
  Wind, Gauge, CircuitBoard, Droplets, CloudRain, Disc, Car, 
  Battery, Cpu, TrendingUp, Sparkles, Target, Rocket, ArrowUp, Flame, Wifi,
  Link as LinkIcon, Lightbulb, Navigation, CameraIcon, Package, Armchair, Filter
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { partsDatabase, type PartInfo, performanceMetrics, type PerformanceMetric } from "@/data/parts";

// Embedded parts database removed - now imported from @/data/parts

// System category configuration with icons and descriptions - 18 major automotive systems
const systemCategories = {
  "Engine System": {
    icon: Settings,
    description: "Core engine components and lubrication",
    color: "from-blue-500/20 to-cyan-500/20",
    borderColor: "border-blue-500/30"
  },
  "Cooling System": {
    icon: Wind,
    description: "Temperature regulation and coolant",
    color: "from-cyan-500/20 to-blue-500/20",
    borderColor: "border-cyan-500/30"
  },
  "Fuel System": {
    icon: Droplets,
    description: "Fuel delivery and injection systems",
    color: "from-amber-500/20 to-yellow-500/20",
    borderColor: "border-amber-500/30"
  },
  "Ignition System": {
    icon: Zap,
    description: "Spark plugs, coils, and ignition control",
    color: "from-purple-500/20 to-pink-500/20",
    borderColor: "border-purple-500/30"
  },
  "Transmission & Drivetrain": {
    icon: Gauge,
    description: "Power transfer and drive components",
    color: "from-red-500/20 to-orange-500/20",
    borderColor: "border-red-500/30"
  },
  "Brake System": {
    icon: Disc,
    description: "Braking components and safety systems",
    color: "from-rose-500/20 to-red-500/20",
    borderColor: "border-rose-500/30"
  },
  "Electrical & Charging System": {
    icon: Battery,
    description: "Power generation and distribution",
    color: "from-yellow-500/20 to-amber-500/20",
    borderColor: "border-yellow-500/30"
  },
  "Hybrid / EV High-Voltage System": {
    icon: Zap,
    description: "Electric and hybrid powertrain",
    color: "from-green-500/20 to-emerald-500/20",
    borderColor: "border-green-500/30"
  },
  "Performance & Sports Car Systems": {
    icon: Rocket,
    description: "Turbo, supercharger, performance upgrades",
    color: "from-red-500/20 via-orange-500/20 to-yellow-500/20",
    borderColor: "border-red-500/30"
  },
  "Suspension System": {
    icon: Activity,
    description: "Shocks, struts, springs, and ride comfort",
    color: "from-teal-500/20 to-green-500/20",
    borderColor: "border-teal-500/30"
  },
  "Steering System": {
    icon: Navigation,
    description: "Steering components and control",
    color: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-500/30"
  },
  "HVAC System": {
    icon: Flame,
    description: "Climate control and air conditioning",
    color: "from-orange-500/20 to-red-500/20",
    borderColor: "border-orange-500/30"
  },
  "Intake & Air Filtration System": {
    icon: Filter,
    description: "Air intake, filters, and airflow management",
    color: "from-sky-500/20 to-blue-500/20",
    borderColor: "border-sky-500/30"
  },
  "Lighting System": {
    icon: Lightbulb,
    description: "Headlights, taillights, and lighting control",
    color: "from-yellow-500/20 to-orange-500/20",
    borderColor: "border-yellow-500/30"
  },
  "Tires & Wheels System": {
    icon: CircuitBoard,
    description: "Tires, wheels, and TPMS sensors",
    color: "from-indigo-500/20 to-purple-500/20",
    borderColor: "border-indigo-500/30"
  },
  "Body & Exterior Components": {
    icon: Package,
    description: "Body panels, windows, mirrors, wipers",
    color: "from-slate-500/20 to-gray-500/20",
    borderColor: "border-slate-500/30"
  },
  "Interior & Controls": {
    icon: Armchair,
    description: "Interior components and control systems",
    color: "from-pink-500/20 to-rose-500/20",
    borderColor: "border-pink-500/30"
  },
  "Sensors & ADAS Safety Systems": {
    icon: CameraIcon,
    description: "Advanced safety, sensors, and driver assistance",
    color: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-500/30"
  },
  "Exhaust & Emissions System": {
    icon: CloudRain,
    description: "Emissions control and exhaust flow",
    color: "from-gray-500/20 to-zinc-500/20",
    borderColor: "border-gray-500/30"
  }
};

export default function PartsEncyclopedia() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState<PartInfo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [vehicleFilter, setVehicleFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [expandedSubcategories, setExpandedSubcategories] = useState<Record<string, boolean>>({});

  // Reset view when component mounts (e.g., when navigating from sidebar)
  useEffect(() => {
    setSelectedPart(null);
    setSelectedCategory(null);
  }, []);

  // Group parts by category
  const partsByCategory = useMemo(() => {
    return Object.entries(partsDatabase).reduce((acc, [key, part]) => {
      const category = part.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({ key, part });
      return acc;
    }, {} as Record<string, Array<{ key: string; part: PartInfo }>>);
  }, []);

  // Apply filters
  const filteredCategories = useMemo(() => {
    const filtered: Record<string, Array<{ key: string; part: PartInfo }>> = {};
    
    Object.entries(partsByCategory).forEach(([category, parts]) => {
      const filteredParts = parts.filter(({ part }) => {
        // Search filter
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matchesSearch = 
            part.name.toLowerCase().includes(query) ||
            part.function.toLowerCase().includes(query) ||
            part.symptomsOfFailure.some(s => s.toLowerCase().includes(query));
          if (!matchesSearch) return false;
        }

        // Vehicle type filter
        if (vehicleFilter !== "all" && part.vehicleType) {
          if (!part.vehicleType.includes(vehicleFilter as any)) return false;
        }

        // Difficulty filter
        if (difficultyFilter !== "all") {
          if (part.difficultyLevel !== difficultyFilter) return false;
        }

        return true;
      });

      if (filteredParts.length > 0) {
        filtered[category] = filteredParts;
      }
    });

    return filtered;
  }, [partsByCategory, searchQuery, vehicleFilter, difficultyFilter]);

  // Sort parts within categories
  const sortedCategories = useMemo(() => {
    const sorted: Record<string, Array<{ key: string; part: PartInfo }>> = {};
    
    Object.entries(filteredCategories).forEach(([category, parts]) => {
      sorted[category] = [...parts].sort((a, b) => {
        if (sortBy === "name") {
          return a.part.name.localeCompare(b.part.name);
        } else if (sortBy === "cost") {
          // Extract numeric cost value for sorting
          const getCost = (cost: string) => {
            const match = cost.match(/\$(\d+)/);
            return match ? parseInt(match[1]) : 0;
          };
          return getCost(a.part.averageCost) - getCost(b.part.averageCost);
        }
        return 0;
      });
    });

    return sorted;
  }, [filteredCategories, sortBy]);

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Intermediate":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Advanced":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-primary/10 text-primary border-primary/20";
    }
  };

  const handleCategoryClick = (category: string) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
      setSelectedPart(null);
    }
  };

  const handlePartClick = (part: PartInfo) => {
    setSelectedPart(part);
  };

  const toggleSubcategory = (key: string) => {
    setExpandedSubcategories(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Reset to category view
  const resetView = () => {
    setSelectedCategory(null);
    setSelectedPart(null);
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Header - Centered Cluely-style with Cyberpunk Aesthetic */}
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            {/* Neon glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-2xl" />
            <div className="relative p-4 rounded-2xl bg-gradient-to-br from-primary/10 via-background/50 to-purple-500/10 border border-primary/30 backdrop-blur-sm">
              <BookOpen className="h-10 w-10 text-primary" />
            </div>
          </div>
          <div className="max-w-3xl space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-primary to-purple-400 bg-clip-text text-transparent">
              Parts Encyclopedia
            </h1>
            <p className="text-base text-foreground/60 max-w-2xl mx-auto">
              Comprehensive automotive knowledge base with 59+ components across 15 systems, plus detailed performance metrics
            </p>
          </div>
          {(selectedCategory || selectedPart) && (
            <Button 
              variant="outline" 
              onClick={resetView} 
              data-testid="button-back-categories"
              className="gap-2"
            >
              <ChevronRight className="h-4 w-4 rotate-180" />
              Back to Categories
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="backdrop-blur-xl bg-card/50 border-border/50">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search parts (e.g., brake pads, oxygen sensor, battery)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-parts"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-vehicle-filter">
                  <SelectValue placeholder="Vehicle Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Gas">Gas</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                  <SelectItem value="EV">Electric</SelectItem>
                </SelectContent>
              </Select>

              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-difficulty-filter">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px]" data-testid="select-sort">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                  <SelectItem value="cost">Cost (Low-High)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          <div className="flex flex-wrap gap-2">
            {searchQuery && (
              <Badge variant="secondary" className="gap-1">
                Search: {searchQuery}
                <button
                  onClick={() => setSearchQuery("")}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            )}
            {vehicleFilter !== "all" && (
              <Badge variant="secondary" className="gap-1">
                {vehicleFilter}
                <button
                  onClick={() => setVehicleFilter("all")}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            )}
            {difficultyFilter !== "all" && (
              <Badge variant="secondary" className="gap-1">
                {difficultyFilter}
                <button
                  onClick={() => setDifficultyFilter("all")}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Content Area */}
      {!selectedCategory && !selectedPart ? (
        /* Category Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Object.entries(sortedCategories).map(([category, parts]) => {
            const config = systemCategories[category as keyof typeof systemCategories];
            if (!config) return null;

            const Icon = config.icon;

            return (
              <div key={category} className="relative group">
                {/* Neon glow backdrop on hover */}
                <div className="absolute -inset-1 bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-primary/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <Card
                  className={`relative cursor-pointer transition-all duration-300 backdrop-blur-md bg-gradient-to-br ${config.color} border ${config.borderColor} rounded-3xl hover-elevate active-elevate-2 overflow-hidden`}
                  onClick={() => handleCategoryClick(category)}
                  data-testid={`card-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {/* Radial gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent pointer-events-none" />
                  <CardHeader className="relative pb-3">
                    <div className="flex items-start justify-between">
                      <div className="p-3 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 backdrop-blur-sm">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <Badge variant="secondary" className="rounded-full text-xs font-semibold px-3 bg-background/80 backdrop-blur-sm">
                        {parts.length}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg mt-4 font-semibold tracking-wide">{category}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2 text-foreground/60">
                      {config.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="relative pt-0">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-between group-hover:bg-primary/10 transition-colors rounded-full"
                      data-testid={`button-view-${category.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <span className="text-sm font-medium">View Parts</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      ) : selectedPart ? (
        /* Part Detail View */
        <Card className="backdrop-blur-xl bg-card/50 border-border/50">
          <CardHeader className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {selectedPart.category}
                  </Badge>
                  <Badge className={getDifficultyColor(selectedPart.difficultyLevel)}>
                    {selectedPart.difficultyLevel}
                  </Badge>
                </div>
                <h2 className="text-3xl font-bold">{selectedPart.name}</h2>
              </div>
              <Button variant="outline" onClick={() => setSelectedPart(null)} data-testid="button-close-detail">
                Close
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Function */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Activity className="h-4 w-4" />
                What It Does
              </div>
              <p className="text-base leading-relaxed">{selectedPart.function}</p>
            </div>

            <Separator />

            {/* Location */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Location on Vehicle
              </div>
              <p className="text-base leading-relaxed">{selectedPart.location}</p>
            </div>

            <Separator />

            {/* How It Works */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Settings className="h-4 w-4" />
                How It Works
              </div>
              <p className="text-base leading-relaxed">{selectedPart.howItWorks}</p>
            </div>

            <Separator />

            {/* Symptoms of Failure */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <AlertTriangle className="h-4 w-4" />
                Symptoms of Failure
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selectedPart.symptomsOfFailure.map((symptom, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-destructive mt-1">•</span>
                    <span className="flex-1">{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            {/* Maintenance Info */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Maintenance Interval
                </div>
                <p className="text-sm leading-relaxed">{selectedPart.maintenanceInterval}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  Average Cost
                </div>
                <p className="text-sm leading-relaxed font-semibold text-primary">
                  {selectedPart.averageCost}
                </p>
              </div>
            </div>

            <Separator />

            {/* Related Parts */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <LinkIcon className="h-4 w-4" />
                Related Parts & Systems
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedPart.relatedParts.map((part, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {part}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Safety Warnings */}
            {selectedPart.safetyWarnings && (
              <>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    Safety Warnings
                  </div>
                  <Card className="bg-destructive/5 border-destructive/20">
                    <CardContent className="p-4">
                      <p className="text-sm leading-relaxed text-destructive-foreground">
                        {selectedPart.safetyWarnings}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ) : selectedCategory ? (
        /* Parts List View for Selected Category */
        <div className="space-y-4">
          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                {(() => {
                  const config = systemCategories[selectedCategory as keyof typeof systemCategories];
                  if (config) {
                    const Icon = config.icon;
                    return (
                      <div className={`p-2.5 rounded-lg bg-gradient-to-br ${config.color} border ${config.borderColor}`}>
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                    );
                  }
                  return null;
                })()}
                <div className="flex-1">
                  <CardTitle className="text-2xl">{selectedCategory}</CardTitle>
                  <CardDescription>
                    {sortedCategories[selectedCategory]?.length || 0} components in this system
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Parts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedCategories[selectedCategory]?.map(({ key, part }) => (
              <Card
                key={key}
                className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 backdrop-blur-xl bg-card/50 border-border/50 hover-elevate active-elevate-2"
                onClick={() => handlePartClick(part)}
                data-testid={`card-part-${key}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Wrench className="h-5 w-5 text-primary" />
                    <Badge className={getDifficultyColor(part.difficultyLevel)} data-testid={`badge-difficulty-${key}`}>
                      {part.difficultyLevel}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">{part.name}</CardTitle>
                  <CardDescription className="text-xs line-clamp-3">
                    {part.function}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <DollarSign className="h-3 w-3" />
                      <span className="line-clamp-1">{part.averageCost.split('.')[0]}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-between group-hover:bg-background/50 text-xs"
                      data-testid={`button-view-details-${key}`}
                    >
                      View Details
                      <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {/* No Results Message */}
      {Object.keys(sortedCategories).length === 0 && (
        <Card className="backdrop-blur-xl bg-card/50 border-border/50">
          <CardContent className="p-12 text-center">
            <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No parts found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your search or filters
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery("");
                setVehicleFilter("all");
                setDifficultyFilter("all");
              }}
              data-testid="button-clear-filters"
            >
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
