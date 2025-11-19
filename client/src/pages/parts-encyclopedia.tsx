import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, AlertTriangle, DollarSign, Wrench, MapPin, Activity, Clock, Link as LinkIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface PartInfo {
  name: string;
  category: string;
  function: string;
  location: string;
  howItWorks: string;
  symptomsOfFailure: string[];
  maintenanceInterval: string;
  averageCost: string;
  difficultyLevel: "Beginner" | "Intermediate" | "Advanced";
  relatedParts: string[];
  safetyWarnings?: string;
}

const partsDatabase: Record<string, PartInfo> = {
  "catalytic converter": {
    name: "Catalytic Converter",
    category: "Exhaust & Emissions System",
    function: "Converts harmful exhaust gases (carbon monoxide, hydrocarbons, and nitrogen oxides) into less harmful substances (carbon dioxide, water vapor, and nitrogen) before they exit the tailpipe.",
    location: "Located in the exhaust system between the engine and the muffler, typically underneath the vehicle.",
    howItWorks: "Contains precious metals (platinum, palladium, rhodium) that act as catalysts. As hot exhaust gases pass through a honeycomb structure coated with these metals, chemical reactions occur that break down toxic pollutants into safer compounds.",
    symptomsOfFailure: [
      "Check Engine Light illuminated (P0420/P0430 codes)",
      "Reduced engine performance and acceleration",
      "Rattling noise from underneath the vehicle",
      "Failed emissions test",
      "Sulfur or rotten egg smell from exhaust",
      "Decreased fuel efficiency"
    ],
    maintenanceInterval: "Typically lasts 100,000-150,000 miles. No regular maintenance required, but can fail due to engine issues or contamination.",
    averageCost: "$1,000-$2,500 (Parts: $400-$1,800, Labor: $100-$700) - varies significantly by vehicle type and catalytic converter type (direct-fit vs. universal).",
    difficultyLevel: "Intermediate",
    relatedParts: ["Oxygen Sensors", "Exhaust Manifold", "Muffler", "Exhaust Pipes"],
    safetyWarnings: "A clogged catalytic converter can cause engine overheating and potential fire risk. Do not ignore symptoms. Thieves often target catalytic converters for their precious metals."
  },
  "brake pads": {
    name: "Brake Pads",
    category: "Brake System",
    function: "Create friction against the brake rotors to slow down and stop the vehicle when the brake pedal is pressed.",
    location: "Located inside the brake caliper assembly, positioned on both sides of the brake rotor at each wheel.",
    howItWorks: "When you press the brake pedal, hydraulic pressure forces the brake caliper pistons to squeeze the brake pads against the spinning rotor. The friction material on the pads grips the rotor, converting kinetic energy into heat and slowing the vehicle.",
    symptomsOfFailure: [
      "Squealing or grinding noise when braking",
      "Reduced braking performance or longer stopping distances",
      "Brake pedal vibration",
      "Brake warning light on dashboard",
      "Visible wear indicator (metal tab scraping rotor)",
      "Vehicle pulling to one side when braking"
    ],
    maintenanceInterval: "Every 25,000-70,000 miles depending on driving style and conditions. Inspect every oil change; replace when pad thickness is 3mm or less.",
    averageCost: "$150-$300 per axle (Parts: $50-$150, Labor: $80-$150). Premium or performance pads can cost more.",
    difficultyLevel: "Beginner",
    relatedParts: ["Brake Rotors", "Brake Calipers", "Brake Fluid", "Brake Lines"],
    safetyWarnings: "Worn brake pads can damage rotors and severely compromise braking ability. Metal-on-metal grinding indicates dangerous wear. Replace immediately if grinding occurs."
  },
  "alternator": {
    name: "Alternator",
    category: "Electrical & Charging System",
    function: "Generates electrical power to charge the battery and supply electricity to all vehicle electrical systems while the engine is running.",
    location: "Mounted on the front of the engine, driven by a serpentine belt or V-belt.",
    howItWorks: "As the engine runs, the belt spins the alternator's pulley, which rotates a magnetic field inside copper windings. This generates alternating current (AC), which is converted to direct current (DC) by internal diodes to charge the 12V battery and power electrical components.",
    symptomsOfFailure: [
      "Battery warning light illuminated on dashboard",
      "Dimming headlights or interior lights",
      "Dead battery or difficulty starting",
      "Electrical accessories malfunctioning",
      "Whining or grinding noise from engine bay",
      "Burning rubber or electrical smell",
      "Flickering dashboard lights"
    ],
    maintenanceInterval: "Typically lasts 80,000-150,000 miles. Have charging system tested during routine maintenance. Serpentine belt should be inspected regularly.",
    averageCost: "$500-$1,000 (Parts: $300-$600, Labor: $150-$400). High-output alternators cost more.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Battery", "Serpentine Belt", "Voltage Regulator", "Battery Cables"],
    safetyWarnings: "A failing alternator can leave you stranded. If the battery light comes on, have it tested immediately. Continuing to drive can drain the battery completely."
  },
  "oxygen sensor": {
    name: "Oxygen Sensor (O2 Sensor)",
    category: "Exhaust & Emissions System",
    function: "Monitors the amount of oxygen in the exhaust gases to help the engine computer optimize the air-fuel mixture for efficient combustion and emissions control.",
    location: "Most vehicles have 2-4 oxygen sensors: at least one before the catalytic converter (upstream) and one after (downstream), mounted in the exhaust pipe or manifold.",
    howItWorks: "The sensor contains a chemical element that generates voltage based on oxygen content in exhaust. It compares oxygen levels in exhaust versus ambient air, sending signals to the ECU (engine control unit) which adjusts fuel injection timing and amount for optimal efficiency.",
    symptomsOfFailure: [
      "Check Engine Light (codes P0130-P0167)",
      "Decreased fuel economy",
      "Rough idle or engine hesitation",
      "Failed emissions test",
      "Black smoke from exhaust",
      "Engine misfires or poor acceleration"
    ],
    maintenanceInterval: "Upstream sensors: 60,000-100,000 miles. Downstream sensors: 100,000-150,000 miles. No regular maintenance, but should be inspected during tune-ups.",
    averageCost: "$200-$500 per sensor (Parts: $50-$300, Labor: $75-$200). Some vehicles have 4+ sensors.",
    difficultyLevel: "Beginner",
    relatedParts: ["Catalytic Converter", "Air-Fuel Ratio Sensor", "Mass Airflow Sensor", "Exhaust System"],
    safetyWarnings: "While a failed O2 sensor won't prevent driving, it reduces fuel efficiency significantly and can damage the catalytic converter over time, leading to expensive repairs."
  },
  "water pump": {
    name: "Water Pump",
    category: "Cooling System",
    function: "Circulates coolant (antifreeze) through the engine block, cylinder head, radiator, and heater core to maintain optimal engine temperature and prevent overheating.",
    location: "Typically mounted on the front of the engine, driven by the serpentine belt or timing belt. Some vehicles have electric water pumps.",
    howItWorks: "The pump's impeller (fan-like blades) spins as the engine runs, creating pressure that pushes coolant through the cooling system passages. Hot coolant from the engine flows to the radiator where it's cooled by airflow, then cycles back through the engine.",
    symptomsOfFailure: [
      "Coolant leak near front of engine",
      "Engine overheating",
      "Steam from under the hood",
      "Grinding or whining noise from front of engine",
      "Coolant level dropping frequently",
      "Temperature gauge reading hot",
      "Heater not working properly"
    ],
    maintenanceInterval: "60,000-100,000 miles. Often replaced with timing belt service if belt-driven. Inspect for leaks during routine maintenance.",
    averageCost: "$300-$750 (Parts: $100-$350, Labor: $200-$450). Can be more if timing belt must be removed.",
    difficultyLevel: "Intermediate",
    relatedParts: ["Thermostat", "Radiator", "Coolant Hoses", "Timing Belt", "Radiator Cap"],
    safetyWarnings: "A failed water pump can cause catastrophic engine damage from overheating. Never continue driving if temperature gauge shows hot. Pull over immediately and turn off engine."
  },
  "spark plugs": {
    name: "Spark Plugs",
    category: "Ignition System",
    function: "Ignite the compressed air-fuel mixture in the combustion chamber by creating an electrical spark, initiating the power stroke that drives the engine.",
    location: "Screwed into the cylinder head, one spark plug per cylinder (4-cylinder = 4 plugs, V6 = 6 plugs, etc.). Accessible from top of engine.",
    howItWorks: "The ignition coil sends high-voltage electricity (15,000-40,000 volts) through the spark plug wire or coil-on-plug to the spark plug. The electricity jumps across a small gap between the center and ground electrode, creating a spark that ignites the fuel mixture at precisely the right moment.",
    symptomsOfFailure: [
      "Engine misfires (rough running)",
      "Check Engine Light (misfire codes P0300-P0312)",
      "Difficulty starting the engine",
      "Poor acceleration or sluggish performance",
      "Increased fuel consumption",
      "Rough idle",
      "Engine hesitation under load"
    ],
    maintenanceInterval: "Conventional: 30,000-50,000 miles. Platinum: 60,000-100,000 miles. Iridium: 100,000-120,000 miles. Check owner's manual for specific recommendations.",
    averageCost: "$100-$400 for a set (Parts: $40-$200, Labor: $40-$200). Varies by plug type and engine accessibility.",
    difficultyLevel: "Beginner",
    relatedParts: ["Ignition Coils", "Spark Plug Wires", "Distributor (older vehicles)", "Engine Control Module"],
    safetyWarnings: "Worn spark plugs can cause catalytic converter damage and poor fuel economy. Always replace all plugs at once, not individually. Use proper gap specification."
  }
};

const searchTermMapping: Record<string, string> = {
  "cat": "catalytic converter",
  "converter": "catalytic converter",
  "brakes": "brake pads",
  "pads": "brake pads",
  "o2": "oxygen sensor",
  "o2 sensor": "oxygen sensor",
  "sensor": "oxygen sensor",
  "pump": "water pump",
  "cooling": "water pump",
  "plugs": "spark plugs",
  "ignition": "spark plugs"
};

export default function PartsEncyclopedia() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState<PartInfo | null>(null);

  const handleSearch = () => {
    const query = searchQuery.toLowerCase().trim();
    const partKey = searchTermMapping[query] || query;
    const part = partsDatabase[partKey];
    
    if (part) {
      setSelectedPart(part);
    } else {
      setSelectedPart(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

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

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-primary/10">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Parts Encyclopedia</h1>
            <p className="text-muted-foreground">Learn about every car part and system</p>
          </div>
        </div>
      </div>

      {/* Search Card */}
      <Card className="p-6 glass border-primary/20">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Search for a car part (e.g., catalytic converter, brake pads, alternator)..."
              className="flex-1"
              data-testid="input-part-search"
            />
            <Button onClick={handleSearch} data-testid="button-search-part">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Quick suggestions */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground">Quick search:</span>
            {Object.keys(partsDatabase).map((partKey) => (
              <Button
                key={partKey}
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery(partKey);
                  setSelectedPart(partsDatabase[partKey]);
                }}
                className="text-xs"
                data-testid={`button-quick-${partKey.replace(/\s/g, '-')}`}
              >
                {partsDatabase[partKey].name}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Part Details */}
      {selectedPart ? (
        <div className="space-y-4">
          {/* Part Header */}
          <Card className="p-6 glass border-primary/20">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">{selectedPart.name}</h2>
                <Badge variant="outline" className="text-xs">
                  {selectedPart.category}
                </Badge>
              </div>
              <Badge className={getDifficultyColor(selectedPart.difficultyLevel)}>
                <Wrench className="h-3 w-3 mr-1" />
                {selectedPart.difficultyLevel}
              </Badge>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Function */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Function / What It Does</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.function}</p>
              </div>
            </Card>

            {/* Location */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Location in Vehicle</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.location}</p>
              </div>
            </Card>

            {/* How It Works */}
            <Card className="p-6 glass lg:col-span-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">How It Works</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.howItWorks}</p>
              </div>
            </Card>

            {/* Symptoms of Failure */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <h3 className="font-semibold">Symptoms of Failure</h3>
                </div>
                <ul className="space-y-2">
                  {selectedPart.symptomsOfFailure.map((symptom, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-destructive mt-1">•</span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            {/* Maintenance Interval */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-chart-2" />
                  <h3 className="font-semibold">Maintenance Interval</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.maintenanceInterval}</p>
              </div>
            </Card>

            {/* Cost */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Average Cost</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.averageCost}</p>
              </div>
            </Card>

            {/* Related Parts */}
            <Card className="p-6 glass">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Related Parts / Systems</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedPart.relatedParts.map((part, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {part}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>

            {/* Safety Warnings */}
            {selectedPart.safetyWarnings && (
              <Card className="p-6 glass lg:col-span-2 border-destructive/30 bg-destructive/5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <h3 className="font-semibold text-destructive">Safety Warnings</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.safetyWarnings}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : searchQuery && (
        <Card className="p-8 glass text-center">
          <div className="space-y-2">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="font-semibold">Part Not Found</h3>
            <p className="text-sm text-muted-foreground">
              We couldn't find information for "{searchQuery}". Try searching for common parts like brake pads, alternator, or catalytic converter.
            </p>
          </div>
        </Card>
      )}

      {!selectedPart && !searchQuery && (
        <Card className="p-8 glass text-center">
          <div className="space-y-2">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="font-semibold">Start Exploring</h3>
            <p className="text-sm text-muted-foreground">
              Search for any car part above to learn about its function, location, symptoms of failure, and maintenance recommendations.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
