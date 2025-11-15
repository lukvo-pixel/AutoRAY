import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Car, 
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Info,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import type { Vehicle, CarComponent } from "@shared/schema";

// Car component data with positions and descriptions
const DEFAULT_COMPONENTS: CarComponent[] = [
  {
    id: "1",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Engine",
    category: "Engine & Mechanical",
    description: "The heart of your vehicle. Converts fuel into mechanical energy through controlled combustion. Regular oil changes and maintenance keep it running smoothly for years.",
    position: { x: 0, y: 0, z: 0 } as any,
    scale: { x: 1, y: 1, z: 1 } as any,
    rotation: null,
    meshUrl: null,
    color: "#00d4ff",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Transmission",
    category: "Engine & Mechanical",
    description: "Transfers power from the engine to the wheels. Automatically or manually shifts gears to optimize performance and fuel efficiency at different speeds.",
    position: { x: -20, y: 5, z: 0 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#a855f7",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Brake System",
    category: "Engine & Mechanical",
    description: "Critical safety system that slows and stops your vehicle. Uses hydraulic pressure to apply friction to wheels. Brake pads and rotors need regular inspection.",
    position: { x: 15, y: -10, z: 5 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#ff1744",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Battery",
    category: "Engine & Mechanical",
    description: "Stores electrical energy to start your engine and power accessories. Typical lifespan is 3-5 years. Watch for slow cranking or dimming lights.",
    position: { x: 20, y: 10, z: 0 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#ffd700",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Radiator",
    category: "Engine & Mechanical",
    description: "Keeps your engine cool by circulating coolant through the engine block and dissipating heat. Check coolant levels regularly to prevent overheating.",
    position: { x: 25, y: 0, z: -5 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#4ade80",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "6",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Fuel Tank",
    category: "Engine & Mechanical",
    description: "Stores gasoline or diesel fuel safely. Located away from the engine for safety. Includes fuel pump that delivers fuel to the engine at proper pressure.",
    position: { x: -25, y: -5, z: 0 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#f59e0b",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "7",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Suspension",
    category: "Engine & Mechanical",
    description: "Absorbs bumps and keeps tires in contact with the road. Includes shocks, struts, and springs. Worn suspension causes rough ride and poor handling.",
    position: { x: 0, y: -15, z: 5 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#06b6d4",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "8",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Exhaust System",
    category: "Engine & Mechanical",
    description: "Safely channels exhaust gases away from the cabin. Includes catalytic converter to reduce emissions and muffler to reduce noise. Check for leaks regularly.",
    position: { x: -15, y: -5, z: -10 } as any,
    scale: null,
    rotation: null,
    meshUrl: null,
    color: "#94a3b8",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function CarHologram() {
  const { user } = useAuth();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [selectedComponent, setSelectedComponent] = useState<CarComponent | null>(null);
  const [rotationX, setRotationX] = useState(20);
  const [rotationY, setRotationY] = useState(45);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Fetch user's vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles'],
    enabled: !!user,
  });

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  // Fetch car components from API based on selected vehicle
  const { data: fetchedComponents = [] } = useQuery<CarComponent[]>({
    queryKey: selectedVehicle 
      ? ['/api/car-components', selectedVehicle.make, selectedVehicle.model, selectedVehicle.year]
      : ['/api/car-components'],
    queryFn: async () => {
      if (!selectedVehicle) {
        // Fetch all system components
        const response = await fetch('/api/car-components', {
          credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to fetch components');
        return response.json();
      }
      
      // Fetch components for specific vehicle
      const response = await fetch(
        `/api/car-components?make=${encodeURIComponent(selectedVehicle.make)}&model=${encodeURIComponent(selectedVehicle.model)}&year=${selectedVehicle.year}`,
        { credentials: 'include' }
      );
      if (!response.ok) throw new Error('Failed to fetch components');
      return response.json();
    },
    enabled: !!user,
  });

  // Use fetched components or fall back to defaults if empty
  const components = fetchedComponents.length > 0 ? fetchedComponents : DEFAULT_COMPONENTS;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    setRotationY(prev => prev + deltaX * 0.5);
    setRotationX(prev => Math.max(-90, Math.min(90, prev - deltaY * 0.5)));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleReset = () => {
    setRotationX(20);
    setRotationY(45);
    setZoom(1);
    setSelectedComponent(null);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(2, prev + 0.2));
  const handleZoomOut = () => setZoom(prev => Math.max(0.5, prev - 0.2));

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-accent" />
            3D Car Hologram
          </h1>
          <p className="text-muted-foreground mt-2">
            Explore your vehicle's components in an interactive 3D view
          </p>
        </div>
      </div>

      {/* Vehicle Selector */}
      {user && vehicles.length > 0 && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" />
              Select Vehicle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
              <SelectTrigger data-testid="select-vehicle">
                <SelectValue placeholder="Choose a vehicle to view" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                    {vehicle.nickname && ` (${vehicle.nickname})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3D Visualization */}
        <Card className="lg:col-span-2 border-primary/20 overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Interactive 3D View</CardTitle>
                <CardDescription>
                  {selectedVehicle 
                    ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`
                    : "Generic Vehicle Model"
                  }
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleZoomOut}
                  data-testid="button-zoom-out"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleZoomIn}
                  data-testid="button-zoom-in"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  data-testid="button-reset-view"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* 3D Scene Container */}
            <div
              className="relative w-full h-[600px] bg-gradient-to-b from-background to-background/50 overflow-hidden"
              style={{ perspective: "1000px" }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              data-testid="hologram-canvas"
            >
              {/* Car body outline (simplified) */}
              <div
                className="absolute left-1/2 top-1/2 transition-transform duration-200"
                style={{
                  transform: `translate(-50%, -50%) scale(${zoom}) rotateX(${rotationX}deg) rotateY(${rotationY}deg)`,
                  transformStyle: "preserve-3d",
                  width: "400px",
                  height: "200px",
                }}
              >
                {/* Car silhouette */}
                <div
                  className="absolute inset-0 border-2 border-primary/30 rounded-3xl"
                  style={{
                    background: "linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)",
                  }}
                />

                {/* Components */}
                {components.map((component) => {
                  const position = component.position as { x: number; y: number; z: number };
                  const isSelected = selectedComponent?.id === component.id;
                  
                  return (
                    <div
                      key={component.id}
                      className={`absolute w-12 h-12 rounded-full cursor-pointer transition-all duration-300 ${
                        isSelected ? "scale-125" : "hover:scale-110"
                      }`}
                      style={{
                        left: `calc(50% + ${position.x * 2}px)`,
                        top: `calc(50% + ${position.y * 2}px)`,
                        transform: `translateZ(${position.z * 5}px)`,
                        backgroundColor: component.color || "#00d4ff",
                        boxShadow: isSelected
                          ? `0 0 30px ${component.color || "#00d4ff"}`
                          : `0 0 15px ${component.color || "#00d4ff"}66`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedComponent(component);
                      }}
                      data-testid={`component-${component.componentName.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <div className="absolute inset-0 rounded-full animate-pulse bg-white/20" />
                    </div>
                  );
                })}
              </div>

              {/* Instructions */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center text-sm text-muted-foreground">
                <p>Click and drag to rotate • Click components to view details</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Component Details Panel */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-accent" />
              Component Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedComponent ? (
              <>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-foreground">
                    {selectedComponent.componentName}
                  </h3>
                  <Badge
                    variant="outline"
                    className="border-accent/50 text-accent"
                  >
                    {selectedComponent.category}
                  </Badge>
                </div>

                <div
                  className="w-16 h-16 rounded-full mx-auto"
                  style={{
                    backgroundColor: selectedComponent.color || "#00d4ff",
                    boxShadow: `0 0 30px ${selectedComponent.color || "#00d4ff"}`,
                  }}
                />

                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">What it does:</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedComponent.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-border">
                  <h4 className="font-medium text-foreground mb-2">Position:</h4>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="text-muted-foreground">X</div>
                      <div className="text-foreground font-semibold">
                        {(selectedComponent.position as { x: number }).x}
                      </div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="text-muted-foreground">Y</div>
                      <div className="text-foreground font-semibold">
                        {(selectedComponent.position as { y: number }).y}
                      </div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="text-muted-foreground">Z</div>
                      <div className="text-foreground font-semibold">
                        {(selectedComponent.position as { z: number }).z}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                  <Info className="h-8 w-8 text-primary/50" />
                </div>
                <p className="text-muted-foreground">
                  Click on a component to view details
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Components List */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle>All Components</CardTitle>
          <CardDescription>
            Browse all available components for this vehicle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {components.map((component) => (
              <Button
                key={component.id}
                variant={selectedComponent?.id === component.id ? "default" : "outline"}
                className="justify-start h-auto py-3 px-4"
                onClick={() => setSelectedComponent(component)}
                data-testid={`button-component-${component.componentName.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{
                    backgroundColor: component.color || "#00d4ff",
                    boxShadow: `0 0 10px ${component.color || "#00d4ff"}66`,
                  }}
                />
                <span className="truncate">{component.componentName}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
