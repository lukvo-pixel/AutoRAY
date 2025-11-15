import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Car, 
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Info,
  Sparkles,
  Layers,
  Cog,
  Cpu,
  Move3d
} from "lucide-react";
import type { Vehicle, CarComponent } from "@shared/schema";
import * as THREE from "three";
import * as TWEEN from "@tweenjs/tween.js";

// Comprehensive car parts positioned to form an actual car shape (scaled 2.5x larger)
const DEFAULT_COMPONENTS: CarComponent[] = [
  {
    id: "chassis",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Chassis & Frame",
    category: "Body",
    description: "The structural backbone of your vehicle. Provides rigidity and safety, connects all components together. Made from high-strength steel or aluminum alloys.",
    position: { x: 0, y: -1.2, z: 0 } as any,
    scale: { x: 10, y: 0.8, z: 20 } as any,
    color: "#1e293b",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "engine",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Engine Block",
    category: "Engine",
    description: "The heart of your vehicle. Multi-cylinder powerplant converting fuel into mechanical energy. Contains pistons, crankshaft, and combustion chambers working in harmony.",
    position: { x: 0, y: 1.2, z: -7.5 } as any,
    scale: { x: 5, y: 4.5, z: 6 } as any,
    color: "#ef4444",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "transmission",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Transmission",
    category: "Drivetrain",
    description: "Power delivery system managing gear ratios. Transfers engine power to the wheels efficiently across all speed ranges. Critical for acceleration and fuel economy.",
    position: { x: 0, y: 0, z: -1.2 } as any,
    scale: { x: 3.8, y: 3, z: 4.5 } as any,
    color: "#a855f7",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "radiator",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Radiator",
    category: "Cooling",
    description: "Heat exchanger keeping your engine at optimal temperature. Coolant flows through aluminum fins, dissipating heat into the air. Essential for preventing engine damage.",
    position: { x: 0, y: 2, z: -11.2 } as any,
    scale: { x: 6.2, y: 5, z: 1 } as any,
    color: "#10b981",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "wheel-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Wheel",
    category: "Wheels",
    description: "Tire and wheel assembly providing traction and steering control. Contains brake rotor, caliper, and wheel bearing. Check tire pressure monthly.",
    position: { x: -4.5, y: -2, z: -6.2 } as any,
    scale: { x: 2.5, y: 2.5, z: 1.2 } as any,
    color: "#1f2937",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "wheel-fr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Right Wheel",
    category: "Wheels",
    description: "Front right tire and wheel assembly. Mirrors the left side for balanced handling and braking. Rotate every 5,000-7,500 miles for even wear.",
    position: { x: 4.5, y: -2, z: -6.2 } as any,
    scale: { x: 2.5, y: 2.5, z: 1.2 } as any,
    color: "#1f2937",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "wheel-rl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Left Wheel",
    category: "Wheels",
    description: "Rear driver side wheel assembly. May have different brake design than front. Critical for vehicle stability and straight-line tracking.",
    position: { x: -4.5, y: -2, z: 6.2 } as any,
    scale: { x: 2.5, y: 2.5, z: 1.2 } as any,
    color: "#1f2937",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "wheel-rr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Right Wheel",
    category: "Wheels",
    description: "Rear passenger wheel assembly completing the four-wheel system. Essential for balanced braking and cornering performance.",
    position: { x: 4.5, y: -2, z: 6.2 } as any,
    scale: { x: 2.5, y: 2.5, z: 1.2 } as any,
    color: "#1f2937",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Brake",
    category: "Brakes",
    description: "Disc brake assembly with caliper and rotor. Hydraulic pressure forces pads against rotor to create friction. Replace pads every 25,000-50,000 miles.",
    position: { x: -4.5, y: -1.5, z: -6.2 } as any,
    scale: { x: 1.5, y: 1.5, z: 0.8 } as any,
    color: "#dc2626",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-fr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Right Brake",
    category: "Brakes",
    description: "Front passenger brake assembly. Works with left side to provide balanced stopping power. Front brakes handle 70% of braking force.",
    position: { x: 4.5, y: -1.5, z: -6.2 } as any,
    scale: { x: 1.5, y: 1.5, z: 0.8 } as any,
    color: "#dc2626",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-rl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Left Brake",
    category: "Brakes",
    description: "Rear brake system providing supplementary stopping power. May include parking brake mechanism. Critical for vehicle stability during braking.",
    position: { x: -4.5, y: -1.5, z: 6.2 } as any,
    scale: { x: 1.2, y: 1.2, z: 0.8 } as any,
    color: "#b91c1c",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-rr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Right Brake",
    category: "Brakes",
    description: "Rear passenger brake completing the four-wheel braking system. Essential for safe, controlled stops under all conditions.",
    position: { x: 4.5, y: -1.5, z: 6.2 } as any,
    scale: { x: 1.2, y: 1.2, z: 0.8 } as any,
    color: "#b91c1c",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "suspension-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Suspension",
    category: "Suspension",
    description: "MacPherson strut or control arm assembly. Shock absorber and spring work together to absorb bumps while maintaining tire contact with road.",
    position: { x: -4.5, y: -0.5, z: -6.2 } as any,
    scale: { x: 1, y: 3.8, z: 1 } as any,
    color: "#6366f1",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "suspension-fr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Right Suspension",
    category: "Suspension",
    description: "Front passenger suspension assembly matching the driver side. Crucial for handling, comfort, and tire wear. Inspect annually.",
    position: { x: 4.5, y: -0.5, z: -6.2 } as any,
    scale: { x: 1, y: 3.8, z: 1 } as any,
    color: "#6366f1",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "suspension-rl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Left Suspension",
    category: "Suspension",
    description: "Rear suspension using shocks and springs or struts. May use different design than front. Maintains proper vehicle posture and ride quality.",
    position: { x: -4.5, y: -0.5, z: 6.2 } as any,
    scale: { x: 1, y: 3.8, z: 1 } as any,
    color: "#4f46e5",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "suspension-rr",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Right Suspension",
    category: "Suspension",
    description: "Rear passenger suspension completing the four-corner system. Works with other three to provide balanced ride and handling.",
    position: { x: 4.5, y: -0.5, z: 6.2 } as any,
    scale: { x: 1, y: 3.8, z: 1 } as any,
    color: "#4f46e5",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "battery",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "12V Battery",
    category: "Electrical",
    description: "Stores electrical energy for starting and powering accessories. Lead-acid or AGM technology. Typical lifespan 3-5 years. Cold weather reduces capacity.",
    position: { x: 3.8, y: 0.8, z: -8.8 } as any,
    scale: { x: 2, y: 1.5, z: 1.2 } as any,
    color: "#eab308",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "alternator",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Alternator",
    category: "Electrical",
    description: "Generates electricity while engine runs, charging battery and powering all electrical systems. Belt-driven from engine crankshaft.",
    position: { x: -3, y: 2, z: -7.5 } as any,
    scale: { x: 1.5, y: 1.5, z: 1.5 } as any,
    color: "#f59e0b",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "starter",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Starter Motor",
    category: "Electrical",
    description: "High-torque electric motor cranking the engine to start it. Engages flywheel through pinion gear. Draws heavy current during cranking.",
    position: { x: 2, y: 0.5, z: -6.2 } as any,
    scale: { x: 1.2, y: 1.2, z: 2 } as any,
    color: "#d97706",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "fuel-tank",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Fuel Tank",
    category: "Fuel",
    description: "Stores gasoline safely with anti-slosh baffles and vapor recovery. Includes fuel pump and sending unit. Located away from engine for safety.",
    position: { x: 0, y: -1.5, z: 7.5 } as any,
    scale: { x: 4.5, y: 2, z: 3 } as any,
    color: "#f97316",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "exhaust-manifold",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Exhaust Manifold",
    category: "Exhaust",
    description: "Collects exhaust gases from cylinders and routes to catalytic converter. Made from cast iron or stainless steel to withstand extreme heat.",
    position: { x: -2.5, y: 0.2, z: -7 } as any,
    scale: { x: 1.5, y: 1.2, z: 2.5 } as any,
    color: "#78350f",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "catalytic-converter",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Catalytic Converter",
    category: "Exhaust",
    description: "Reduces harmful emissions using precious metal catalysts (platinum, palladium, rhodium). Converts toxic gases to less harmful compounds. Required by law.",
    position: { x: 0, y: -1, z: -2.5 } as any,
    scale: { x: 1.5, y: 1.2, z: 2.5 } as any,
    color: "#92400e",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "muffler",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Muffler",
    category: "Exhaust",
    description: "Reduces exhaust noise through sound-dampening chambers. Affects engine back pressure and performance. Rust and corrosion are common failures.",
    position: { x: 1.2, y: -1.2, z: 5 } as any,
    scale: { x: 1.8, y: 1.2, z: 3 } as any,
    color: "#57534e",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "steering-rack",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Steering Rack",
    category: "Steering",
    description: "Rack and pinion system converting steering wheel rotation to lateral wheel movement. Power assist (hydraulic or electric) reduces effort.",
    position: { x: 0, y: -0.8, z: -7.5 } as any,
    scale: { x: 6.2, y: 0.8, z: 1 } as any,
    color: "#818cf8",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "ac-compressor",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "A/C Compressor",
    category: "HVAC",
    description: "Pressurizes refrigerant enabling air conditioning. Belt-driven from engine. Most expensive A/C component. Regular use extends component life.",
    position: { x: 3, y: 0, z: -9.5 } as any,
    scale: { x: 1.8, y: 1.8, z: 1.8 } as any,
    color: "#60a5fa",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "dashboard",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Dashboard & Instruments",
    category: "Interior",
    description: "Command center containing gauges, controls, and infotainment. Displays vital information: speed, RPM, fuel, temperature, warnings.",
    position: { x: 0, y: 2.5, z: -3.8 } as any,
    scale: { x: 6.2, y: 0.8, z: 2 } as any,
    color: "#3b82f6",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
];

export default function CarHologramPage() {
  const { user } = useAuth();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [selectedComponent, setSelectedComponent] = useState<CarComponent | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const autoRotateRef = useRef(true); // Use ref to avoid scene re-initialization
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    components: Map<string, THREE.Mesh>;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
    carBodyGroup: THREE.Group;
  } | null>(null);
  
  // Sync ref with state
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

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
    enabled: !!user,
  });

  // Use fetched components or fall back to defaults if empty
  const components = fetchedComponents.length > 0 ? fetchedComponents : DEFAULT_COMPONENTS;

  // Initialize Three.js scene
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      // Setup scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.FogExp2(0x000000, 0.015);

      // Setup camera
      const camera = new THREE.PerspectiveCamera(
        50,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(35, 18, 35);
      camera.lookAt(0, 0, 0);

      // Setup renderer with error handling
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: false,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Add strong ambient light
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      // Add directional light from top
      const topLight = new THREE.DirectionalLight(0xffffff, 1.2);
      topLight.position.set(0, 25, 0);
      topLight.castShadow = true;
      scene.add(topLight);

      // Add cyan rim lights (futuristic glow)
      const cyanLight1 = new THREE.PointLight(0x00d4ff, 3, 100);
      cyanLight1.position.set(20, 10, -20);
      scene.add(cyanLight1);

      const cyanLight2 = new THREE.PointLight(0x00d4ff, 2.5, 80);
      cyanLight2.position.set(-20, 10, 20);
      scene.add(cyanLight2);

      // Add purple accent light
      const purpleLight = new THREE.PointLight(0xa855f7, 2.5, 90);
      purpleLight.position.set(0, 15, 0);
      scene.add(purpleLight);

      // Add front spotlight
      const frontSpot = new THREE.SpotLight(0xffffff, 2);
      frontSpot.position.set(0, 20, -30);
      frontSpot.target.position.set(0, 0, 0);
      frontSpot.angle = Math.PI / 6;
      frontSpot.penumbra = 0.3;
      scene.add(frontSpot);
      scene.add(frontSpot.target);

      // Add grid helper for ground reference
      const gridHelper = new THREE.GridHelper(80, 80, 0x00d4ff, 0x1a1a1a);
      gridHelper.position.y = -4;
      scene.add(gridHelper);

      // Create realistic car body
      const carBodyGroup = new THREE.Group();
      
      // Main chassis/underbody with metallic finish
      const chassisGeometry = new THREE.BoxGeometry(10, 0.6, 20);
      const chassisMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.9,
        roughness: 0.3,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.05,
      });
      const chassis = new THREE.Mesh(chassisGeometry, chassisMaterial);
      chassis.position.set(0, -1.5, 0);
      chassis.castShadow = true;
      chassis.receiveShadow = true;
      carBodyGroup.add(chassis);
      
      // Lower body/rocker panels
      const lowerBodyGeom = new THREE.BoxGeometry(9.5, 1.2, 18);
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.95,
        roughness: 0.2,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.08,
      });
      const lowerBody = new THREE.Mesh(lowerBodyGeom, bodyMaterial);
      lowerBody.position.set(0, -0.2, 0);
      lowerBody.castShadow = true;
      carBodyGroup.add(lowerBody);
      
      // Main cabin/passenger compartment
      const cabinGeometry = new THREE.BoxGeometry(8.5, 3.5, 10);
      const cabinMaterial = new THREE.MeshStandardMaterial({
        color: 0x0d0d0d,
        metalness: 0.92,
        roughness: 0.25,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.1,
      });
      const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
      cabin.position.set(0, 1.5, -1.2);
      cabin.castShadow = true;
      carBodyGroup.add(cabin);
      
      // Hood
      const hoodGeometry = new THREE.BoxGeometry(7.5, 1.2, 6.5);
      const hood = new THREE.Mesh(hoodGeometry, bodyMaterial);
      hood.position.set(0, 0.8, -8);
      hood.castShadow = true;
      carBodyGroup.add(hood);
      
      // Trunk
      const trunkGeometry = new THREE.BoxGeometry(7.5, 1.5, 5);
      const trunk = new THREE.Mesh(trunkGeometry, bodyMaterial);
      trunk.position.set(0, 1, 7);
      trunk.castShadow = true;
      carBodyGroup.add(trunk);
      
      // Roof
      const roofGeometry = new THREE.BoxGeometry(7.5, 0.3, 8.5);
      const roof = new THREE.Mesh(roofGeometry, cabinMaterial);
      roof.position.set(0, 3.5, -1.2);
      roof.castShadow = true;
      carBodyGroup.add(roof);
      
      // Windshield (glass material)
      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x60a5fa,
        metalness: 0.1,
        roughness: 0.05,
        transparent: true,
        opacity: 0.4,
        transmission: 0.9,
        thickness: 0.5,
        emissive: 0x60a5fa,
        emissiveIntensity: 0.2,
      });
      const windshieldGeometry = new THREE.PlaneGeometry(7.5, 3);
      const windshield = new THREE.Mesh(windshieldGeometry, glassMaterial);
      windshield.position.set(0, 2.8, -5);
      windshield.rotation.x = -0.4;
      carBodyGroup.add(windshield);
      
      // Rear window
      const rearWindowGeometry = new THREE.PlaneGeometry(7.5, 2.5);
      const rearWindow = new THREE.Mesh(rearWindowGeometry, glassMaterial);
      rearWindow.position.set(0, 2.8, 3);
      rearWindow.rotation.x = 0.4;
      carBodyGroup.add(rearWindow);
      
      // Side windows (left and right)
      const sideWindowGeom = new THREE.PlaneGeometry(9, 2.2);
      const leftWindow = new THREE.Mesh(sideWindowGeom, glassMaterial);
      leftWindow.position.set(-4.3, 2, -1.2);
      leftWindow.rotation.y = Math.PI / 2;
      carBodyGroup.add(leftWindow);
      
      const rightWindow = new THREE.Mesh(sideWindowGeom, glassMaterial);
      rightWindow.position.set(4.3, 2, -1.2);
      rightWindow.rotation.y = -Math.PI / 2;
      carBodyGroup.add(rightWindow);

      // Front bumper
      const frontBumperGeom = new THREE.BoxGeometry(9, 0.8, 1.5);
      const bumperMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.8,
        roughness: 0.4,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.06,
      });
      const frontBumper = new THREE.Mesh(frontBumperGeom, bumperMaterial);
      frontBumper.position.set(0, -0.5, -11.5);
      frontBumper.castShadow = true;
      carBodyGroup.add(frontBumper);
      
      // Rear bumper
      const rearBumper = new THREE.Mesh(frontBumperGeom, bumperMaterial);
      rearBumper.position.set(0, -0.5, 10);
      rearBumper.castShadow = true;
      carBodyGroup.add(rearBumper);

      // Grille (front)
      const grilleGeometry = new THREE.PlaneGeometry(6, 1.5);
      const grilleMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.7,
        roughness: 0.6,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.15,
      });
      const grille = new THREE.Mesh(grilleGeometry, grilleMaterial);
      grille.position.set(0, 0.3, -11.9);
      carBodyGroup.add(grille);
      
      // Headlights (glowing cyan)
      const headlightGeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16);
      const headlightMaterial = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x00d4ff,
        emissiveIntensity: 1.5,
        metalness: 0.3,
        roughness: 0.1,
      });
      
      const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
      leftHeadlight.position.set(-2.8, 0.3, -11.8);
      leftHeadlight.rotation.x = Math.PI / 2;
      carBodyGroup.add(leftHeadlight);
      
      const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
      rightHeadlight.position.set(2.8, 0.3, -11.8);
      rightHeadlight.rotation.x = Math.PI / 2;
      carBodyGroup.add(rightHeadlight);
      
      // Taillights (glowing red)
      const taillightMaterial = new THREE.MeshStandardMaterial({
        color: 0xff0033,
        emissive: 0xff0033,
        emissiveIntensity: 1.2,
        metalness: 0.3,
        roughness: 0.1,
      });
      
      const leftTaillight = new THREE.Mesh(headlightGeometry, taillightMaterial);
      leftTaillight.position.set(-3, 0.8, 9.8);
      leftTaillight.rotation.x = Math.PI / 2;
      carBodyGroup.add(leftTaillight);
      
      const rightTaillight = new THREE.Mesh(headlightGeometry, taillightMaterial);
      rightTaillight.position.set(3, 0.8, 9.8);
      rightTaillight.rotation.x = Math.PI / 2;
      carBodyGroup.add(rightTaillight);

      // Add wireframe overlay for holographic effect
      const wireframeEdges = new THREE.EdgesGeometry(cabinGeometry);
      const wireframeMaterial = new THREE.LineBasicMaterial({ 
        color: 0x00d4ff, 
        transparent: true,
        opacity: 0.4
      });
      const wireframe = new THREE.LineSegments(wireframeEdges, wireframeMaterial);
      wireframe.position.copy(cabin.position);
      carBodyGroup.add(wireframe);
      
      scene.add(carBodyGroup);

      // Raycaster for mouse interactions
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      sceneRef.current = {
        scene,
        camera,
        renderer,
        components: new Map(),
        raycaster,
        mouse,
        carBodyGroup,
      };

      // Animation loop
      let animationId: number;
      let rotation = 0;

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        
        // Update TWEEN animations
        TWEEN.update();

        if (autoRotateRef.current) {
          rotation += 0.003;
          // Keep camera at fixed height and distance, rotate around car
          const radius = 35;
          camera.position.x = Math.cos(rotation) * radius;
          camera.position.y = 18; // Fixed height
          camera.position.z = Math.sin(rotation) * radius;
          camera.lookAt(0, 0, 0); // Always look at center of car
        }

        // Pulse the purple light
        if (purpleLight) {
          purpleLight.intensity = 2.5 + Math.sin(Date.now() * 0.001) * 0.5;
        }

        // Pulse headlights
        if (leftHeadlight && rightHeadlight) {
          const pulse = 1.5 + Math.sin(Date.now() * 0.002) * 0.3;
          (leftHeadlight.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
          (rightHeadlight.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
        }

        renderer.render(scene, camera);
      };
      animate();

      // Handle window resize
      const handleResize = () => {
        if (!canvasRef.current) return;
        camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', handleResize);
        renderer.dispose();
      };
    } catch (error) {
      console.error('WebGL initialization error:', error);
      setWebglError('WebGL is not available. The 3D visualization requires WebGL support.');
    }
  }, []); // Only initialize once

  // Add/update components when data changes
  useEffect(() => {
    if (!sceneRef.current) return;

    const { scene, components: meshMap } = sceneRef.current;

    // Clear existing component meshes
    meshMap.forEach((mesh) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m: THREE.Material) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    meshMap.clear();

    // Add new components
    components.forEach((component) => {
      const pos = component.position as { x: number; y: number; z: number };
      const scale = (component.scale as { x: number; y: number; z: number }) || { x: 1, y: 1, z: 1 };
      
      // Create geometry based on component type
      let geometry: THREE.BufferGeometry;
      
      if (component.category === "Wheels") {
        // Torus for wheels (realistic tire shape)
        geometry = new THREE.TorusGeometry(scale.x / 2, scale.z / 2, 16, 32);
      } else if (component.category === "Suspension") {
        // Thin cylinders for suspension
        geometry = new THREE.CylinderGeometry(scale.x / 3, scale.x / 2.5, scale.y, 16);
      } else if (component.category === "Brakes") {
        // Cylinders for brake discs
        geometry = new THREE.CylinderGeometry(scale.x / 2, scale.x / 2, scale.z, 24);
      } else {
        // Rounded boxes for everything else
        geometry = new THREE.BoxGeometry(scale.x, scale.y, scale.z);
      }

      // Create material with strong glow effect and realistic metallic finish
      const color = new THREE.Color(component.color || "#00d4ff");
      const material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.8,
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.95,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(pos.x, pos.y, pos.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      // Rotate wheels and brakes to correct orientation
      if (component.category === "Wheels" || component.category === "Brakes") {
        mesh.rotation.z = Math.PI / 2;
      }

      // Add wireframe edges for holographic effect
      const edges = new THREE.EdgesGeometry(geometry);
      const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0xffffff,
        transparent: true,
        opacity: 0.5
      });
      const wireframe = new THREE.LineSegments(edges, lineMaterial);
      mesh.add(wireframe);

      // Add pulsing glow sphere around component
      const glowGeometry = new THREE.SphereGeometry(Math.max(scale.x, scale.y, scale.z) / 1.5, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
      });
      const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
      mesh.add(glowSphere);

      mesh.userData = { component };
      scene.add(mesh);
      meshMap.set(component.id, mesh);
    });
  }, [components]);

  // Handle component click with camera zoom
  useEffect(() => {
    if (!canvasRef.current || !sceneRef.current) return;

    const handleClick = (event: MouseEvent) => {
      if (!sceneRef.current || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      sceneRef.current.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      sceneRef.current.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      sceneRef.current.raycaster.setFromCamera(sceneRef.current.mouse, sceneRef.current.camera);
      
      const meshes = Array.from(sceneRef.current.components.values());
      const intersects = sceneRef.current.raycaster.intersectObjects(meshes);

      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object as THREE.Mesh;
        const component = clickedMesh.userData.component as CarComponent;
        const pos = component.position as { x: number; y: number; z: number };
        
        setSelectedComponent(component);
        setAutoRotate(false);
        
        // Zoom camera to component position with smooth tween
        const camera = sceneRef.current.camera;
        const targetPosition = {
          x: pos.x + 8,
          y: pos.y + 5,
          z: pos.z + 8
        };
        
        new TWEEN.Tween(camera.position)
          .to(targetPosition, 1200)
          .easing(TWEEN.Easing.Cubic.InOut)
          .onUpdate(() => {
            camera.lookAt(pos.x, pos.y, pos.z);
          })
          .start();
        
        // Pulse effect on click
        if (clickedMesh.material instanceof THREE.MeshStandardMaterial) {
          const originalIntensity = clickedMesh.material.emissiveIntensity;
          new TWEEN.Tween({ intensity: originalIntensity })
            .to({ intensity: 1.5 }, 300)
            .easing(TWEEN.Easing.Quadratic.Out)
            .onUpdate(({ intensity }) => {
              if (clickedMesh.material instanceof THREE.MeshStandardMaterial) {
                clickedMesh.material.emissiveIntensity = intensity;
              }
            })
            .yoyo(true)
            .repeat(1)
            .start();
        }
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!sceneRef.current || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      sceneRef.current.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      sceneRef.current.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      sceneRef.current.raycaster.setFromCamera(sceneRef.current.mouse, sceneRef.current.camera);
      
      const meshes = Array.from(sceneRef.current.components.values());
      const intersects = sceneRef.current.raycaster.intersectObjects(meshes);

      if (intersects.length > 0) {
        const hoveredMesh = intersects[0].object as THREE.Mesh;
        const component = hoveredMesh.userData.component as CarComponent;
        setHoveredComponent(component.id);
        canvasRef.current.style.cursor = 'pointer';
        
        // Brighten on hover
        if (hoveredMesh.material instanceof THREE.MeshStandardMaterial) {
          hoveredMesh.material.emissiveIntensity = 1.2;
        }
      } else {
        setHoveredComponent(null);
        canvasRef.current.style.cursor = 'default';
        
        // Reset all intensities
        meshes.forEach(mesh => {
          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.emissiveIntensity = 0.8;
          }
        });
      }
    };

    canvasRef.current.addEventListener('click', handleClick);
    canvasRef.current.addEventListener('mousemove', handleMouseMove);
    const currentCanvas = canvasRef.current;

    return () => {
      currentCanvas?.removeEventListener('click', handleClick);
      currentCanvas?.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleReset = () => {
    if (sceneRef.current) {
      const camera = sceneRef.current.camera;
      
      new TWEEN.Tween(camera.position)
        .to({ x: 35, y: 18, z: 35 }, 1000)
        .easing(TWEEN.Easing.Cubic.InOut)
        .onUpdate(() => {
          camera.lookAt(0, 0, 0);
        })
        .onComplete(() => {
          setAutoRotate(true);
        })
        .start();
    }
    setSelectedComponent(null);
  };

  // Get unique categories
  const categories = Array.from(new Set(components.map(c => c.category)));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            3D Car Hologram
          </h1>
          <p className="text-muted-foreground">
            Interactive holographic visualization of your vehicle's components
          </p>
        </div>

        {vehicles.length > 0 && (
          <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
            <SelectTrigger className="w-[280px]" data-testid="select-vehicle">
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
        )}
      </div>

      {/* Selected Vehicle Info */}
      {selectedVehicle && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-purple-500/5">
          <CardHeader className="gap-1 space-y-0 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="h-5 w-5 text-primary" />
                <CardTitle>
                  {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
                </CardTitle>
              </div>
              <Badge variant="outline" className="border-primary/30">
                <Cpu className="h-3 w-3 mr-1" />
                {components.length} Components
              </Badge>
            </div>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 3D Visualization - BIGGER */}
        <Card className="lg:col-span-2">
          <CardHeader className="gap-1 space-y-0 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Move3d className="h-5 w-5" />
                Interactive Hologram
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setAutoRotate(!autoRotate)}
                  data-testid="button-auto-rotate"
                >
                  <RotateCcw className={`h-4 w-4 ${autoRotate ? 'animate-spin' : ''}`} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleReset}
                  data-testid="button-reset-view"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardDescription>
              {hoveredComponent ? 'Click to zoom and analyze' : 'Hover over glowing components'} • {autoRotate ? 'Auto-rotating' : 'Manual view'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {webglError ? (
              <div className="aspect-[4/3] w-full flex items-center justify-center bg-gradient-to-br from-black to-primary/5 rounded-lg border border-destructive/20 p-8">
                <div className="text-center space-y-4">
                  <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                    <Info className="h-8 w-8 text-destructive" />
                  </div>
                  <p className="text-sm text-muted-foreground max-w-md">{webglError}</p>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-primary/20">
                <canvas
                  ref={canvasRef}
                  className="h-full w-full"
                  data-testid="canvas-3d-hologram"
                />
                <div className="absolute top-4 left-4 flex gap-2 flex-wrap max-w-[50%]">
                  {categories.slice(0, 5).map((category) => (
                    <Badge key={category} variant="outline" className="backdrop-blur-sm bg-background/60 border-primary/30 text-xs">
                      {category}
                    </Badge>
                  ))}
                  {categories.length > 5 && (
                    <Badge variant="outline" className="backdrop-blur-sm bg-background/60 border-primary/30 text-xs">
                      +{categories.length - 5}
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-4 right-4">
                  <Badge variant="outline" className="backdrop-blur-sm bg-primary/20 border-primary/50 text-primary-foreground">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Press to Zoom
                  </Badge>
                </div>
                {hoveredComponent && (
                  <div className="absolute top-4 right-4">
                    <Badge className="backdrop-blur-sm bg-primary/80 animate-pulse">
                      <Cpu className="h-3 w-3 mr-1" />
                      {components.find(c => c.id === hoveredComponent)?.componentName}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Component Details */}
        <Card>
          <CardHeader className="gap-1 space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              {selectedComponent ? 'Component Analysis' : 'System Scan'}
            </CardTitle>
            <CardDescription>
              {selectedComponent ? 'Detailed specifications' : 'Click a component to analyze'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedComponent ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div 
                      className="h-4 w-4 rounded-full border-2 border-primary/50 animate-pulse"
                      style={{ backgroundColor: selectedComponent.color || "#00d4ff" }}
                    />
                    <h3 className="font-mono font-semibold text-lg">
                      {selectedComponent.componentName}
                    </h3>
                  </div>
                  <Badge variant="secondary" className="mb-3">
                    <Cog className="h-3 w-3 mr-1" />
                    {selectedComponent.category}
                  </Badge>
                </div>

                <ScrollArea className="h-[300px] pr-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedComponent.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-border/50 pt-4">
                    <div className="text-xs font-semibold text-primary mb-2">3D POSITION COORDINATES</div>
                    <div className="flex justify-between text-sm font-mono">
                      <span className="text-muted-foreground">X-AXIS:</span>
                      <span className="text-primary">{(selectedComponent.position as any).x.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-mono">
                      <span className="text-muted-foreground">Y-AXIS:</span>
                      <span className="text-primary">{(selectedComponent.position as any).y.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-mono">
                      <span className="text-muted-foreground">Z-AXIS:</span>
                      <span className="text-primary">{(selectedComponent.position as any).z.toFixed(2)}</span>
                    </div>
                  </div>
                </ScrollArea>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleReset}
                  data-testid="button-close-details"
                >
                  Reset View
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center relative">
                  <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                  <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Awaiting Component Selection</p>
                  <p className="text-xs text-muted-foreground max-w-[200px]">
                    Click any glowing component in the hologram to zoom in and view detailed analysis
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Components Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            All Components ({components.length})
          </CardTitle>
          <CardDescription>Complete parts inventory for this vehicle</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {components.map((component) => (
              <Button
                key={component.id}
                variant="outline"
                className="h-auto flex-col items-start p-4 hover-elevate"
                onClick={() => {
                  setSelectedComponent(component);
                  setAutoRotate(false);
                  
                  if (sceneRef.current) {
                    const pos = component.position as { x: number; y: number; z: number };
                    const camera = sceneRef.current.camera;
                    const targetPosition = {
                      x: pos.x + 8,
                      y: pos.y + 5,
                      z: pos.z + 8
                    };
                    
                    new TWEEN.Tween(camera.position)
                      .to(targetPosition, 1200)
                      .easing(TWEEN.Easing.Cubic.InOut)
                      .onUpdate(() => {
                        camera.lookAt(pos.x, pos.y, pos.z);
                      })
                      .start();
                  }
                }}
                data-testid={`button-component-${component.id}`}
              >
                <div className="flex items-center gap-2 w-full mb-1">
                  <div 
                    className="h-3 w-3 rounded-full border border-primary/50"
                    style={{ backgroundColor: component.color || "#00d4ff" }}
                  />
                  <span className="font-semibold text-sm truncate flex-1 text-left">
                    {component.componentName}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground text-left">
                  {component.category}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
