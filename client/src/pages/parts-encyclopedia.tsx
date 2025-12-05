import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Search, BookOpen, AlertTriangle, DollarSign, Wrench, MapPin, Activity, 
  Clock, ChevronRight, ChevronDown, Settings, Zap, 
  Wind, Gauge, CircuitBoard, Droplets, CloudRain, Disc, Car, 
  Battery, Cpu, TrendingUp, Sparkles, Target, Rocket, ArrowUp, Flame, Wifi,
  Link as LinkIcon, Lightbulb, Navigation, CameraIcon, Package, Armchair, Filter,
  Dumbbell, Hammer, Calendar, Database, Layers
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { partsDatabase, type PartInfo, performanceMetrics, type PerformanceMetric } from "@/data/parts";

// Modification Categories Data
const modificationCategories = [
  {
    id: "engine-performance",
    title: "Engine Performance Mods",
    description: "Boost horsepower and torque with turbo, supercharger, and ECU tuning",
    icon: Flame,
    items: ["Cold Air Intake", "Performance Exhaust", "Turbocharger Kits", "Supercharger Kits", "ECU Tune (Stage 1–3)", "Intercooler Upgrades", "Fuel Injector / Pump Upgrades"]
  },
  {
    id: "drivetrain",
    title: "Drivetrain Mods",
    description: "Improve handling and power delivery through drivetrain upgrades",
    icon: Navigation,
    items: ["Short-Throw Shifter", "Upgraded Clutch", "Lightweight Flywheel", "Limited Slip Differential", "Carbon Driveshaft"]
  },
  {
    id: "wheels-tires",
    title: "Wheels & Tires Mods",
    description: "Enhance grip and appearance with performance wheels and tires",
    icon: CircuitBoard,
    items: ["Performance Tires", "Forged Wheels", "Wheel Spacers", "Staggered Wheel Setup"]
  },
  {
    id: "brakes",
    title: "Brake Mods",
    description: "Upgrade stopping power and braking performance",
    icon: Zap,
    items: ["Big Brake Kit", "Performance Brake Pads", "Drilled / Slotted Rotors", "Stainless Brake Lines"]
  },
  {
    id: "suspension",
    title: "Suspension Mods",
    description: "Lower ride height and improve handling dynamics",
    icon: Navigation,
    items: ["Lowering Springs", "Coilovers", "Air Suspension", "Camber Kits", "Sway Bars"]
  },
  {
    id: "aerodynamics",
    title: "Aerodynamics Mods",
    description: "Add downforce and aggressive styling with aero parts",
    icon: Wind,
    items: ["Front Splitter", "Rear Diffuser", "Side Skirts", "Ducktail / Lip Spoiler", "GT Wing", "Widebody Kit"]
  },
  {
    id: "interior-driver",
    title: "Interior / Driver Mods",
    description: "Enhance driving experience and interior styling",
    icon: Armchair,
    items: ["Racing Seats", "Roll Cage", "Digital Gauges", "Steering Wheel Upgrade"]
  },
  {
    id: "specialty",
    title: "Specialty Mods",
    description: "Advanced modifications for serious enthusiasts",
    icon: Rocket,
    items: ["Engine Swaps (LS, K-series, 2JZ)", "E85 Ethanol Conversion", "Weight Reduction Packages", "Built Engine Internals"]
  }
];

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
  "Diagnostics & Vehicle Electronics": {
    icon: Database,
    description: "OBD-II, ECU, control modules, and diagnostic systems",
    color: "from-cyan-500/20 to-blue-500/20",
    borderColor: "border-cyan-500/30"
  },
  "Exhaust & Emissions System": {
    icon: CloudRain,
    description: "Emissions control and exhaust flow",
    color: "from-gray-500/20 to-zinc-500/20",
    borderColor: "border-gray-500/30"
  }
};

export default function PartsEncyclopedia() {
  const [location] = useLocation();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState<PartInfo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<PerformanceMetric | null>(null);
  const [vehicleFilter, setVehicleFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [view, setView] = useState<"categories" | "performance" | "ev-tech" | "maintenance" | "modifications">("categories");

  // Reset view when component mounts and handle tab query parameter
  useEffect(() => {
    setSelectedPart(null);
    setSelectedCategory(null);
    setSelectedMetric(null);
    
    // Check for tab query parameter using window.location.search
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'performance' || tabParam === 'ev-tech' || tabParam === 'maintenance' || tabParam === 'modifications' || tabParam === 'categories') {
      setView(tabParam as "categories" | "performance" | "ev-tech" | "maintenance" | "modifications");
    }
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

  // Count total parts
  const totalParts = Object.keys(partsDatabase).length;
  const totalSystems = Object.keys(systemCategories).length;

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
            part.symptomsOfFailure.some(s => s.toLowerCase().includes(query)) ||
            part.location.toLowerCase().includes(query);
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
    setSelectedCategory(category);
    setSelectedPart(null);
    setSelectedMetric(null);
  };

  const handlePartClick = (part: PartInfo) => {
    setSelectedPart(part);
  };

  const handleMetricClick = (metric: PerformanceMetric) => {
    setSelectedMetric(metric);
  };

  // Reset to main view
  const resetView = () => {
    setSelectedCategory(null);
    setSelectedPart(null);
    setSelectedMetric(null);
    setView("categories");
  };

  // Render Part Detail View
  const renderPartDetail = () => {
    if (!selectedPart) return null;

    return (
      <div className="space-y-6">
        {/* Back Button */}
        <Button 
          variant="outline" 
          onClick={() => setSelectedPart(null)} 
          data-testid="button-back-to-list"
          className="gap-2"
        >
          <ChevronRight className="h-4 w-4 rotate-180" />
          Back to {selectedCategory}
        </Button>

        {/* Part Header */}
        <Card className="backdrop-blur-xl bg-gradient-to-br from-primary/10 via-background/50 to-purple-500/10 border-border/50">
          <CardHeader className="space-y-4">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs">
                    {selectedPart.category}
                  </Badge>
                  <Badge className={getDifficultyColor(selectedPart.difficultyLevel)}>
                    {selectedPart.difficultyLevel}
                  </Badge>
                  {selectedPart.vehicleType?.map(type => (
                    <Badge key={type} variant="outline" className="text-xs">
                      {type}
                    </Badge>
                  ))}
                </div>
                <CardTitle className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-primary to-purple-400 bg-clip-text text-transparent">
                  {selectedPart.name}
                </CardTitle>
              </div>
              <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/30">
                <DollarSign className="h-5 w-5 text-primary" />
                <span className="font-semibold text-lg">{selectedPart.averageCost.split('(')[0].trim()}</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Primary Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* What It Does */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  What It Does
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-foreground/80 leading-relaxed">{selectedPart.function}</p>
                
                <Separator />
                
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-primary" />
                    How It Works
                  </h4>
                  <p className="text-foreground/70 text-sm leading-relaxed">{selectedPart.howItWorks}</p>
                </div>
              </CardContent>
            </Card>

            {/* Symptoms of Failure */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Symptoms of Failure
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {selectedPart.symptomsOfFailure.map((symptom, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-foreground/70">{symptom}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Performance Impact */}
            {selectedPart.performanceImpact && (
              <Card className="backdrop-blur-xl bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-primary/10 border-cyan-500/30 relative overflow-hidden">
                {/* Neon glow effect */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-cyan-400">
                    <Rocket className="h-5 w-5" />
                    Performance Impact
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/80 text-sm leading-relaxed">{selectedPart.performanceImpact}</p>
                </CardContent>
              </Card>
            )}

            {/* Sports Car Variations */}
            {selectedPart.sportsCarVariations && (
              <Card className="backdrop-blur-xl bg-gradient-to-br from-orange-500/10 via-red-500/5 to-purple-500/10 border-orange-500/30 relative overflow-hidden">
                {/* Neon glow effect */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-400">
                    <Flame className="h-5 w-5" />
                    High-Performance & Sports Car Variations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/80 text-sm leading-relaxed">{selectedPart.sportsCarVariations}</p>
                </CardContent>
              </Card>
            )}

            {/* Safety Warnings */}
            {selectedPart.safetyWarnings && (
              <Card className="backdrop-blur-xl bg-red-500/5 border-red-500/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-500">
                    <AlertTriangle className="h-5 w-5" />
                    Safety Warnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-red-400/90 text-sm leading-relaxed">{selectedPart.safetyWarnings}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Quick Info */}
          <div className="space-y-6">
            {/* Location */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4 text-primary" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/70">{selectedPart.location}</p>
              </CardContent>
            </Card>

            {/* Maintenance Interval */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="h-4 w-4 text-primary" />
                  Maintenance Interval
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/70">{selectedPart.maintenanceInterval}</p>
              </CardContent>
            </Card>

            {/* Cost Breakdown */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <DollarSign className="h-4 w-4 text-primary" />
                  Cost Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/70">{selectedPart.averageCost}</p>
              </CardContent>
            </Card>

            {/* Difficulty */}
            <Card className="backdrop-blur-xl bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wrench className="h-4 w-4 text-primary" />
                  Repair Difficulty
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={`${getDifficultyColor(selectedPart.difficultyLevel)} text-sm px-3 py-1`}>
                  {selectedPart.difficultyLevel}
                </Badge>
              </CardContent>
            </Card>

            {/* Related Parts */}
            {selectedPart.relatedParts.length > 0 && (
              <Card className="backdrop-blur-xl bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <LinkIcon className="h-4 w-4 text-primary" />
                    Related Parts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {selectedPart.relatedParts.map((part, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {part}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render Performance Metric Detail View
  const renderMetricDetail = () => {
    if (!selectedMetric) return null;

    return (
      <div className="space-y-6">
        {/* Back Button */}
        <Button 
          variant="outline" 
          onClick={() => setSelectedMetric(null)} 
          className="gap-2"
        >
          <ChevronRight className="h-4 w-4 rotate-180" />
          Back to Performance Metrics
        </Button>

        {/* Metric Header */}
        <Card className="backdrop-blur-xl bg-gradient-to-br from-primary/10 via-background/50 to-purple-500/10 border-border/50">
          <CardHeader>
            <CardTitle className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-primary to-purple-400 bg-clip-text text-transparent">
              {selectedMetric.name}
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {selectedMetric.description}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                What It Means
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 leading-relaxed">{selectedMetric.whatItMeans}</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gauge className="h-5 w-5 text-primary" />
                Typical Values
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 leading-relaxed whitespace-pre-line">{selectedMetric.typicalValues}</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Why It Matters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 leading-relaxed">{selectedMetric.whyItMatters}</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5 text-primary" />
                Real-World Example
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 leading-relaxed">{selectedMetric.example}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className="parts-page-bg container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Header */}
      <div className="parts-finder-header space-y-4">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative mb-4">
            {/* Subtle glow backdrop */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="relative p-3 rounded-2xl bg-gradient-to-br from-primary/8 via-background/40 to-purple-500/8 border border-primary/20 backdrop-blur-sm">
              <BookOpen className="h-9 w-9 text-primary/60" />
            </div>
          </div>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-3">
              Comprehensive Knowledge
            </p>
            <h1 className="parts-finder-title text-5xl md:text-6xl">
              Parts Finder
            </h1>
            <p className="parts-finder-subtitle">
              Explore {totalParts} automotive components across {totalSystems} systems — detailed specifications, performance data, and maintenance guides
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={() => navigate("/")} 
              data-testid="button-back-dashboard"
              className="gap-2"
            >
              <ChevronRight className="h-4 w-4 rotate-180" />
              Back to Dashboard
            </Button>
            {(selectedCategory || selectedPart || selectedMetric || view !== "categories") && (
              <Button 
                variant="outline" 
                onClick={resetView} 
                data-testid="button-reset-view"
                className="gap-2"
              >
                <ChevronRight className="h-4 w-4 rotate-180" />
                Back to Categories
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      {selectedPart ? (
        renderPartDetail()
      ) : selectedMetric ? (
        renderMetricDetail()
      ) : selectedCategory ? (
        /* Category Parts List */
        <div className="space-y-6">
          <Button 
            variant="outline" 
            onClick={() => setSelectedCategory(null)} 
            data-testid="button-back-categories"
            className="gap-2"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
            Back to Categories
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedCategories[selectedCategory]?.map(({ key, part }) => (
              <Card
                key={key}
                className="cursor-pointer transition-all duration-300 backdrop-blur-md bg-card/50 border-border/50 rounded-2xl hover-elevate active-elevate-2"
                onClick={() => handlePartClick(part)}
                data-testid={`card-part-${key}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base font-semibold">{part.name}</CardTitle>
                    <Badge className={getDifficultyColor(part.difficultyLevel)} variant="outline">
                      {part.difficultyLevel[0]}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs line-clamp-2">
                    {part.function}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground/60 flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      {part.averageCost.split('(')[0].trim()}
                    </span>
                    <ChevronRight className="h-4 w-4 text-primary" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        /* Tabs View */
        <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 bg-card/50 backdrop-blur-xl border border-border/50">
            <TabsTrigger value="categories" className="gap-2" data-testid="tab-categories">
              <Layers className="h-4 w-4" />
              <span className="hidden sm:inline">Parts Categories</span>
              <span className="sm:hidden">Parts</span>
            </TabsTrigger>
            <TabsTrigger value="performance" className="gap-2" data-testid="tab-performance">
              <Rocket className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
              <span className="sm:hidden">Perf</span>
            </TabsTrigger>
            <TabsTrigger value="ev-tech" className="gap-2" data-testid="tab-ev-tech">
              <Battery className="h-4 w-4" />
              <span className="hidden sm:inline">EV Tech</span>
              <span className="sm:hidden">EV</span>
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="gap-2" data-testid="tab-maintenance">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Maintenance</span>
              <span className="sm:hidden">Maint</span>
            </TabsTrigger>
            <TabsTrigger value="modifications" className="gap-2" data-testid="tab-modifications">
              <Wrench className="h-4 w-4" />
              <span className="hidden sm:inline">Modifications</span>
              <span className="sm:hidden">Mods</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="mt-6 space-y-6">
          {/* Search and Filters */}
          <Card className="backdrop-blur-xl bg-card/50 border-border/50">
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search parts or symptoms (e.g., brake pads, car shakes, battery)..."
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
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="Performance">Performance</SelectItem>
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

          {/* Category Grid View */}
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
                    className={`relative cursor-pointer transition-all duration-300 backdrop-blur-md bg-gradient-to-br ${config.color} border ${config.borderColor} rounded-3xl hover-elevate active-elevate-2 overflow-hidden h-full`}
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
          </TabsContent>

          <TabsContent value="performance" className="mt-6 space-y-6">
          <Card className="backdrop-blur-xl bg-gradient-to-br from-orange-500/10 via-background/50 to-red-500/10 border-orange-500/30">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Rocket className="h-8 w-8 text-orange-500" />
                <div>
                  <CardTitle className="text-2xl">Performance Metrics Database</CardTitle>
                  <CardDescription>
                    Comprehensive performance data, specs, and technical explanations
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(performanceMetrics).map(([key, metric]) => (
              <Card
                key={key}
                className="cursor-pointer transition-all duration-300 backdrop-blur-md bg-card/50 border-border/50 rounded-2xl hover-elevate active-elevate-2"
                onClick={() => handleMetricClick(metric)}
                data-testid={`card-metric-${key}`}
              >
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-primary/20 border border-primary/30">
                      <Gauge className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold">{metric.name}</CardTitle>
                      <CardDescription className="text-xs mt-1 line-clamp-2">
                        {metric.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between rounded-full" size="sm">
                    <span className="text-xs">Learn More</span>
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          </TabsContent>

          <TabsContent value="ev-tech" className="mt-6 space-y-6">
          <Card className="backdrop-blur-xl bg-gradient-to-br from-green-500/10 via-background/50 to-emerald-500/10 border-green-500/30">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Battery className="h-8 w-8 text-green-500" />
                <div>
                  <CardTitle className="text-2xl">EV Performance & Technical Metrics</CardTitle>
                  <CardDescription>
                    Electric vehicle technology, battery systems, and performance characteristics
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* EV Technical Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: "Battery Chemistry Types",
                description: "NMC, LFP, NCA, and Solid State battery technologies, energy density, longevity, and performance characteristics",
                icon: Database
              },
              {
                title: "Charging Systems",
                description: "Level 1 (120V), Level 2 (240V), and DC Fast Charging curves, power delivery, and charging speeds",
                icon: Zap
              },
              {
                title: "Regenerative Braking",
                description: "Energy recovery mechanics, one-pedal driving, brake blend systems, and efficiency optimization",
                icon: ArrowUp
              },
              {
                title: "Electric Motor Torque",
                description: "Instant torque delivery, motor types (AC induction, permanent magnet), power curves, and performance advantages",
                icon: Gauge
              },
              {
                title: "Power Electronics",
                description: "Inverters, DC-DC converters, onboard chargers, and voltage management systems",
                icon: Cpu
              },
              {
                title: "Battery Thermal Management",
                description: "Active cooling/heating systems, temperature optimization, and battery longevity protection",
                icon: Wind
              },
              {
                title: "Range & Efficiency",
                description: "EPA range ratings, real-world factors, aerodynamics, rolling resistance, and energy consumption",
                icon: TrendingUp
              },
              {
                title: "High-Voltage Safety",
                description: "Electrical safety systems, insulation monitoring, emergency disconnect, and service precautions",
                icon: AlertTriangle
              },
              {
                title: "Battery Degradation",
                description: "Capacity fade over time, cycle life, depth of discharge effects, and warranty coverage",
                icon: Clock
              }
            ].map((topic, idx) => {
              const Icon = topic.icon;
              return (
                <Card
                  key={idx}
                  className="backdrop-blur-md bg-card/50 border-border/50 rounded-2xl hover-elevate"
                  data-testid={`card-ev-topic-${idx}`}
                >
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-full bg-green-500/20 border border-green-500/30">
                        <Icon className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-base font-semibold">{topic.title}</CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {topic.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
          </TabsContent>

          <TabsContent value="maintenance" className="mt-6 space-y-6">
          <Card className="backdrop-blur-xl bg-gradient-to-br from-blue-500/10 via-background/50 to-cyan-500/10 border-blue-500/30">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-blue-500" />
                <div>
                  <CardTitle className="text-2xl">Maintenance Interval Database</CardTitle>
                  <CardDescription>
                    Recommended service schedules by vehicle type and component
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Maintenance Categories */}
          <div className="space-y-4">
            {[
              {
                category: "Engine & Fluids",
                items: [
                  { task: "Engine Oil & Filter", gas: "5,000-7,500 miles", hybrid: "10,000 miles", ev: "N/A", sports: "3,000-5,000 miles" },
                  { task: "Air Filter", gas: "15,000-30,000 miles", hybrid: "30,000 miles", ev: "N/A", sports: "15,000 miles" },
                  { task: "Coolant Flush", gas: "30,000-50,000 miles", hybrid: "50,000 miles", ev: "50,000 miles", sports: "30,000 miles" },
                  { task: "Transmission Fluid", gas: "30,000-60,000 miles", hybrid: "60,000 miles", ev: "N/A", sports: "30,000 miles" }
                ]
              },
              {
                category: "Brake System",
                items: [
                  { task: "Brake Pads", gas: "30,000-70,000 miles", hybrid: "50,000-100,000 miles (regen)", ev: "60,000-120,000 miles (regen)", sports: "20,000-40,000 miles" },
                  { task: "Brake Fluid", gas: "Every 2-3 years", hybrid: "Every 3 years", ev: "Every 3 years", sports: "Every 1-2 years" },
                  { task: "Brake Rotors", gas: "50,000-70,000 miles", hybrid: "70,000-100,000 miles", ev: "80,000-120,000 miles", sports: "40,000-60,000 miles" }
                ]
              },
              {
                category: "Tires & Wheels",
                items: [
                  { task: "Tire Rotation", gas: "5,000-7,500 miles", hybrid: "7,500 miles", ev: "6,000-7,500 miles (heavier)", sports: "5,000 miles" },
                  { task: "Tire Replacement", gas: "25,000-60,000 miles", hybrid: "40,000-60,000 miles", ev: "25,000-40,000 miles (heavier)", sports: "15,000-30,000 miles" },
                  { task: "Wheel Alignment", gas: "Annually or as needed", hybrid: "Annually", ev: "Every 10,000 miles", sports: "Twice yearly" }
                ]
              },
              {
                category: "Electrical & Battery",
                items: [
                  { task: "12V Battery", gas: "3-5 years", hybrid: "4-6 years", ev: "5-7 years", sports: "3-4 years" },
                  { task: "EV Battery Health Check", gas: "N/A", hybrid: "Annually", ev: "Annually", sports: "N/A" },
                  { task: "Spark Plugs", gas: "30,000-100,000 miles", hybrid: "60,000-100,000 miles", ev: "N/A", sports: "15,000-30,000 miles" }
                ]
              }
            ].map((section, idx) => (
              <Card key={idx} className="backdrop-blur-xl bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-primary" />
                    {section.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 pr-4 font-semibold">Component</th>
                          <th className="text-left py-2 px-2 font-semibold">Gas</th>
                          <th className="text-left py-2 px-2 font-semibold">Hybrid</th>
                          <th className="text-left py-2 px-2 font-semibold">EV</th>
                          <th className="text-left py-2 pl-2 font-semibold">Sports/Performance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {section.items.map((item, itemIdx) => (
                          <tr key={itemIdx} className="border-b border-border/50 hover:bg-primary/5">
                            <td className="py-3 pr-4 font-medium">{item.task}</td>
                            <td className="py-3 px-2 text-foreground/70">{item.gas}</td>
                            <td className="py-3 px-2 text-foreground/70">{item.hybrid}</td>
                            <td className="py-3 px-2 text-foreground/70">{item.ev}</td>
                            <td className="py-3 pl-2 text-foreground/70">{item.sports}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Important Notes */}
          <Card className="backdrop-blur-xl bg-yellow-500/5 border-yellow-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-500">
                <AlertTriangle className="h-5 w-5" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-foreground/70">
              <p>• Always consult your vehicle's owner manual for manufacturer-specific recommendations</p>
              <p>• Severe driving conditions (towing, extreme weather, short trips) may require more frequent service</p>
              <p>• EV vehicles require less maintenance overall due to fewer moving parts</p>
              <p>• Performance vehicles typically require more frequent maintenance due to higher stress components</p>
              <p>• Hybrid vehicles benefit from regenerative braking, extending brake component life significantly</p>
            </CardContent>
          </Card>
          </TabsContent>

          <TabsContent value="modifications" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {modificationCategories.map((category, idx) => (
                <Card
                  key={idx}
                  className="cursor-pointer transition-all duration-300 backdrop-blur-md bg-card/50 border-border/50 rounded-2xl hover-elevate active-elevate-2 group"
                  onClick={() => navigate(`/modifications?category=${category.id}`)}
                  data-testid={`card-modification-${category.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <category.icon className="h-8 w-8 text-primary group-hover:text-accent transition-colors" />
                      <ChevronRight className="h-4 w-4 text-primary/50 group-hover:text-primary transition-colors" />
                    </div>
                    <CardTitle className="text-base font-semibold">{category.title}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2">
                      {category.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {category.items.slice(0, 3).map((item, i) => (
                        <li key={i} className="text-xs text-foreground/60 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-primary/40"></span>
                          {item}
                        </li>
                      ))}
                      {category.items.length > 3 && (
                        <li className="text-xs text-primary/60 font-medium pt-1">+{category.items.length - 3} more</li>
                      )}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button 
              onClick={() => navigate('/modifications')}
              variant="outline"
              className="w-full mt-4"
              data-testid="button-view-modifications-hub"
            >
              View Full Modifications Hub with Calculator
            </Button>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
