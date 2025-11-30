import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const COMPREHENSIVE_SERVICES = [
  // General Maintenance
  { name: "Oil Change", category: "General Maintenance", priceMin: 65, priceMax: 120, laborMin: 0.3, laborMax: 0.5 },
  { name: "Smog / Emissions Test", category: "General Maintenance", priceMin: 50, priceMax: 80, laborMin: 0.5, laborMax: 0.5 },
  { name: "Air Filter", category: "General Maintenance", priceMin: 25, priceMax: 45, laborMin: 0.2, laborMax: 0.2 },
  { name: "Cabin Filter", category: "General Maintenance", priceMin: 40, priceMax: 85, laborMin: 0.3, laborMax: 0.3 },
  { name: "Tire Rotation", category: "General Maintenance", priceMin: 25, priceMax: 50, laborMin: 0.3, laborMax: 0.3 },
  { name: "Multi-Point Safety Inspection", category: "General Maintenance", priceMin: 50, priceMax: 120, laborMin: 0.5, laborMax: 1.0 },
  { name: "Pre-Purchase Inspection", category: "General Maintenance", priceMin: 120, priceMax: 250, laborMin: 1.0, laborMax: 1.5 },
  
  // Brakes
  { name: "Brake Pads", category: "Brakes", priceMin: 150, priceMax: 350, laborMin: 1.0, laborMax: 1.5 },
  { name: "Rotors + Pads", category: "Brakes", priceMin: 280, priceMax: 550, laborMin: 1.5, laborMax: 2.0 },
  { name: "Brake Fluid Flush", category: "Brakes", priceMin: 90, priceMax: 160, laborMin: 0.6, laborMax: 1.0 },
  
  // Engine
  { name: "Diagnostic Scan", category: "Engine", priceMin: 120, priceMax: 160, laborMin: 0.5, laborMax: 0.5 },
  { name: "Spark Plugs", category: "Engine", priceMin: 180, priceMax: 320, laborMin: 1.0, laborMax: 2.5 },
  { name: "Timing Belt", category: "Engine", priceMin: 650, priceMax: 1200, laborMin: 4.0, laborMax: 7.0 },
  { name: "Water Pump", category: "Engine", priceMin: 450, priceMax: 900, laborMin: 2.0, laborMax: 4.0 },
  { name: "Valve Cover Gasket", category: "Engine", priceMin: 350, priceMax: 750, laborMin: 1.5, laborMax: 3.0 },
  { name: "Engine Replacement", category: "Engine", priceMin: 3500, priceMax: 7500, laborMin: 15.0, laborMax: 25.0 },
  
  // HVAC / Cooling
  { name: "A/C Recharge R134a", category: "HVAC / Cooling", priceMin: 180, priceMax: 350, laborMin: 1.0, laborMax: 1.0 },
  { name: "A/C Recharge 1234yf", category: "HVAC / Cooling", priceMin: 350, priceMax: 600, laborMin: 1.0, laborMax: 1.0 },
  { name: "Radiator Replacement", category: "HVAC / Cooling", priceMin: 500, priceMax: 1100, laborMin: 1.5, laborMax: 3.0 },
  { name: "Thermostat", category: "HVAC / Cooling", priceMin: 180, priceMax: 350, laborMin: 1.0, laborMax: 2.0 },
  { name: "Coolant Flush", category: "HVAC / Cooling", priceMin: 120, priceMax: 200, laborMin: 0.5, laborMax: 1.0 },
  
  // Suspension & Steering
  { name: "Wheel Alignment", category: "Suspension & Steering", priceMin: 80, priceMax: 150, laborMin: 1.0, laborMax: 1.5 },
  { name: "Struts/Shocks", category: "Suspension & Steering", priceMin: 450, priceMax: 1200, laborMin: 2.0, laborMax: 3.0 },
  { name: "Tie Rod", category: "Suspension & Steering", priceMin: 180, priceMax: 450, laborMin: 1.0, laborMax: 1.5 },
  { name: "Ball Joint", category: "Suspension & Steering", priceMin: 250, priceMax: 550, laborMin: 1.0, laborMax: 2.0 },
  { name: "Control Arm", category: "Suspension & Steering", priceMin: 350, priceMax: 850, laborMin: 1.5, laborMax: 3.0 },
  { name: "Power Steering Flush", category: "Suspension & Steering", priceMin: 80, priceMax: 150, laborMin: 0.5, laborMax: 0.5 },
  
  // Transmission / Drivetrain
  { name: "Transmission Fluid Change", category: "Transmission / Drivetrain", priceMin: 180, priceMax: 350, laborMin: 1.0, laborMax: 1.5 },
  { name: "Transmission Flush", category: "Transmission / Drivetrain", priceMin: 250, priceMax: 480, laborMin: 1.5, laborMax: 2.0 },
  { name: "Clutch Replacement", category: "Transmission / Drivetrain", priceMin: 900, priceMax: 1900, laborMin: 5.0, laborMax: 8.0 },
  { name: "CV Axle", category: "Transmission / Drivetrain", priceMin: 300, priceMax: 600, laborMin: 1.0, laborMax: 1.5 },
  { name: "Differential Service", category: "Transmission / Drivetrain", priceMin: 110, priceMax: 250, laborMin: 0.5, laborMax: 1.0 },
  
  // Electrical
  { name: "Alternator", category: "Electrical", priceMin: 450, priceMax: 850, laborMin: 1.0, laborMax: 2.0 },
  { name: "Starter", category: "Electrical", priceMin: 300, priceMax: 650, laborMin: 1.0, laborMax: 2.0 },
  { name: "Battery Replacement", category: "Electrical", priceMin: 180, priceMax: 350, laborMin: 0.5, laborMax: 0.5 },
  { name: "Key Fob Programming", category: "Electrical", priceMin: 90, priceMax: 180, laborMin: 0.5, laborMax: 0.5 },
  
  // Exhaust & Emissions
  { name: "Catalytic Converter", category: "Exhaust & Emissions", priceMin: 900, priceMax: 2700, laborMin: 1.0, laborMax: 3.0 },
  { name: "Muffler", category: "Exhaust & Emissions", priceMin: 250, priceMax: 500, laborMin: 1.0, laborMax: 1.5 },
  { name: "Exhaust Leak Repair", category: "Exhaust & Emissions", priceMin: 80, priceMax: 200, laborMin: 0.5, laborMax: 1.0 },
  
  // Additional Services
  { name: "Wheel Balancing", category: "Additional Services", priceMin: 50, priceMax: 100, laborMin: 0.5, laborMax: 1.0 },
  { name: "Car Detailing", category: "Additional Services", priceMin: 120, priceMax: 300, laborMin: 2.0, laborMax: 4.0 },
  { name: "Window Tint", category: "Additional Services", priceMin: 180, priceMax: 350, laborMin: 1.0, laborMax: 2.0 },
];

const CATEGORIES = [
  "General Maintenance",
  "Brakes",
  "Engine",
  "HVAC / Cooling",
  "Suspension & Steering",
  "Transmission / Drivetrain",
  "Electrical",
  "Exhaust & Emissions",
  "Additional Services",
];

interface SelectedService {
  name: string;
  category: string;
  priceMin: number;
  priceMax: number;
  laborMin: number;
  laborMax: number;
  enabled: boolean;
}

interface ServicesCatalogProps {
  selectedServices?: SelectedService[];
  onServicesChange?: (services: SelectedService[]) => void;
}

export function ServicesCatalogComponent({ selectedServices = [], onServicesChange }: ServicesCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(CATEGORIES));
  const [localServices, setLocalServices] = useState<SelectedService[]>(
    selectedServices.length > 0 
      ? selectedServices 
      : COMPREHENSIVE_SERVICES.map(s => ({ ...s, enabled: false }))
  );

  const filtered = useMemo(() => {
    return localServices.filter(service => {
      const matchesSearch = searchQuery === "" || service.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === null || service.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [localServices, searchQuery, selectedCategory]);

  const groupedByCategory = useMemo(() => {
    return CATEGORIES.map(cat => ({
      category: cat,
      services: filtered.filter(s => s.category === cat),
    })).filter(g => g.services.length > 0);
  }, [filtered]);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleToggleService = (serviceName: string) => {
    const updated = localServices.map(s =>
      s.name === serviceName ? { ...s, enabled: !s.enabled } : s
    );
    setLocalServices(updated);
    onServicesChange?.(updated);
  };

  const handlePriceChange = (serviceName: string, field: 'priceMin' | 'priceMax', value: number) => {
    const updated = localServices.map(s =>
      s.name === serviceName ? { ...s, [field]: value } : s
    );
    setLocalServices(updated);
    onServicesChange?.(updated);
  };

  const handleLaborChange = (serviceName: string, field: 'laborMin' | 'laborMax', value: number) => {
    const updated = localServices.map(s =>
      s.name === serviceName ? { ...s, [field]: value } : s
    );
    setLocalServices(updated);
    onServicesChange?.(updated);
  };

  const enabledCount = localServices.filter(s => s.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Services & Pricing Catalog</h2>
        <p className="text-slate-400">Select and configure services for your mechanic shop</p>
        <Badge className="mt-3 bg-cyan-500/20 text-cyan-400">{enabledCount} services enabled</Badge>
      </div>

      {/* Search and Filter */}
      <Card className="bg-slate-700/30 border-slate-600 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-600 border-slate-500 text-white"
              data-testid="input-search-services"
            />
          </div>
          <Select value={selectedCategory || "all"} onValueChange={(v) => setSelectedCategory(v === "all" ? null : v)}>
            <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Services by Category */}
      <div className="space-y-4">
        {groupedByCategory.map(group => (
          <div key={group.category}>
            {/* Category Header */}
            <button
              onClick={() => toggleCategory(group.category)}
              className="w-full flex items-center justify-between p-4 bg-slate-700/40 border border-slate-600 rounded-lg hover:border-cyan-500/30 transition"
              data-testid={`button-category-${group.category}`}
            >
              <h3 className="text-lg font-semibold text-white">{group.category}</h3>
              <div className="flex items-center gap-2">
                <Badge className="bg-slate-600">{group.services.length}</Badge>
                {expandedCategories.has(group.category) ? (
                  <ChevronUp className="h-5 w-5 text-cyan-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-400" />
                )}
              </div>
            </button>

            {/* Services Grid */}
            {expandedCategories.has(group.category) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 ml-2">
                {group.services.map(service => (
                  <Card
                    key={service.name}
                    className={`bg-slate-700/30 border-slate-600 p-4 transition ${
                      service.enabled ? "border-cyan-500/50 bg-cyan-500/5" : ""
                    }`}
                    data-testid={`card-service-${service.name}`}
                  >
                    <div className="space-y-3">
                      {/* Service Name + Checkbox */}
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={service.enabled}
                          onCheckedChange={() => handleToggleService(service.name)}
                          className="mt-1"
                          data-testid={`checkbox-${service.name}`}
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">{service.name}</h4>
                          <p className="text-xs text-slate-400">{service.category}</p>
                        </div>
                      </div>

                      {/* Pricing Fields */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-slate-400">Min Price</label>
                          <Input
                            type="number"
                            value={service.priceMin}
                            onChange={(e) => handlePriceChange(service.name, 'priceMin', Number(e.target.value))}
                            className="h-8 bg-slate-600 border-slate-500 text-white text-sm"
                            placeholder="Min"
                            data-testid={`input-price-min-${service.name}`}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400">Max Price</label>
                          <Input
                            type="number"
                            value={service.priceMax}
                            onChange={(e) => handlePriceChange(service.name, 'priceMax', Number(e.target.value))}
                            className="h-8 bg-slate-600 border-slate-500 text-white text-sm"
                            placeholder="Max"
                            data-testid={`input-price-max-${service.name}`}
                          />
                        </div>
                      </div>

                      {/* Labor Hours */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-slate-400">Min Hours</label>
                          <Input
                            type="number"
                            step="0.1"
                            value={service.laborMin}
                            onChange={(e) => handleLaborChange(service.name, 'laborMin', Number(e.target.value))}
                            className="h-8 bg-slate-600 border-slate-500 text-white text-sm"
                            placeholder="Min"
                            data-testid={`input-labor-min-${service.name}`}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400">Max Hours</label>
                          <Input
                            type="number"
                            step="0.1"
                            value={service.laborMax}
                            onChange={(e) => handleLaborChange(service.name, 'laborMax', Number(e.target.value))}
                            className="h-8 bg-slate-600 border-slate-500 text-white text-sm"
                            placeholder="Max"
                            data-testid={`input-labor-max-${service.name}`}
                          />
                        </div>
                      </div>

                      {/* Summary */}
                      <div className="text-xs text-slate-400 pt-2 border-t border-slate-600">
                        <p>${service.priceMin}–${service.priceMax} • {service.laborMin}–{service.laborMax} hrs</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 p-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-slate-400">Enabled Services</p>
            <p className="text-2xl font-bold text-cyan-400">{enabledCount}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Categories</p>
            <p className="text-2xl font-bold text-cyan-400">{groupedByCategory.length}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Total Available</p>
            <p className="text-2xl font-bold text-cyan-400">{COMPREHENSIVE_SERVICES.length}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
