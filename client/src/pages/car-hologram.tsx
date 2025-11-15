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
  Cpu
} from "lucide-react";
import type { Vehicle, CarComponent } from "@shared/schema";
import * as THREE from "three";

// Comprehensive car parts positioned to form an actual car shape
const DEFAULT_COMPONENTS: CarComponent[] = [
  // Car Body/Frame - Center
  {
    id: "chassis",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Chassis & Frame",
    category: "Body",
    description: "The structural backbone of your vehicle. Provides rigidity and safety, connects all components together. Made from high-strength steel or aluminum alloys.",
    position: { x: 0, y: -0.5, z: 0 } as any,
    scale: { x: 4, y: 0.3, z: 8 } as any,
    color: "#1e293b",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Engine Bay - Front Center
  {
    id: "engine",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Engine Block",
    category: "Engine",
    description: "The heart of your vehicle. Multi-cylinder powerplant converting fuel into mechanical energy. Contains pistons, crankshaft, and combustion chambers working in harmony.",
    position: { x: 0, y: 0.5, z: -3 } as any,
    scale: { x: 2, y: 1.8, z: 2.5 } as any,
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
    position: { x: 0, y: 0, z: -0.5 } as any,
    scale: { x: 1.5, y: 1.2, z: 1.8 } as any,
    color: "#a855f7",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Cooling System - Front
  {
    id: "radiator",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Radiator",
    category: "Cooling",
    description: "Heat exchanger keeping your engine at optimal temperature. Coolant flows through aluminum fins, dissipating heat into the air. Essential for preventing engine damage.",
    position: { x: 0, y: 0.8, z: -4.5 } as any,
    scale: { x: 2.5, y: 2, z: 0.4 } as any,
    color: "#10b981",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Wheels - All 4 Corners
  {
    id: "wheel-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Wheel",
    category: "Wheels",
    description: "Tire and wheel assembly providing traction and steering control. Contains brake rotor, caliper, and wheel bearing. Check tire pressure monthly.",
    position: { x: -1.8, y: -0.8, z: -2.5 } as any,
    scale: { x: 1, y: 1, z: 0.5 } as any,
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
    position: { x: 1.8, y: -0.8, z: -2.5 } as any,
    scale: { x: 1, y: 1, z: 0.5 } as any,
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
    position: { x: -1.8, y: -0.8, z: 2.5 } as any,
    scale: { x: 1, y: 1, z: 0.5 } as any,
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
    position: { x: 1.8, y: -0.8, z: 2.5 } as any,
    scale: { x: 1, y: 1, z: 0.5 } as any,
    color: "#1f2937",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Brake System
  {
    id: "brake-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Brake",
    category: "Brakes",
    description: "Disc brake assembly with caliper and rotor. Hydraulic pressure forces pads against rotor to create friction. Replace pads every 25,000-50,000 miles.",
    position: { x: -1.8, y: -0.6, z: -2.5 } as any,
    scale: { x: 0.6, y: 0.6, z: 0.3 } as any,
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
    position: { x: 1.8, y: -0.6, z: -2.5 } as any,
    scale: { x: 0.6, y: 0.6, z: 0.3 } as any,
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
    position: { x: -1.8, y: -0.6, z: 2.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.3 } as any,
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
    position: { x: 1.8, y: -0.6, z: 2.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.3 } as any,
    color: "#b91c1c",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Suspension - All 4 Corners
  {
    id: "suspension-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Suspension",
    category: "Suspension",
    description: "MacPherson strut or control arm assembly. Shock absorber and spring work together to absorb bumps while maintaining tire contact with road.",
    position: { x: -1.8, y: -0.2, z: -2.5 } as any,
    scale: { x: 0.4, y: 1.5, z: 0.4 } as any,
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
    position: { x: 1.8, y: -0.2, z: -2.5 } as any,
    scale: { x: 0.4, y: 1.5, z: 0.4 } as any,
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
    position: { x: -1.8, y: -0.2, z: 2.5 } as any,
    scale: { x: 0.4, y: 1.5, z: 0.4 } as any,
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
    position: { x: 1.8, y: -0.2, z: 2.5 } as any,
    scale: { x: 0.4, y: 1.5, z: 0.4 } as any,
    color: "#4f46e5",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Electrical System
  {
    id: "battery",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "12V Battery",
    category: "Electrical",
    description: "Stores electrical energy for starting and powering accessories. Lead-acid or AGM technology. Typical lifespan 3-5 years. Cold weather reduces capacity.",
    position: { x: 1.5, y: 0.3, z: -3.5 } as any,
    scale: { x: 0.8, y: 0.6, z: 0.5 } as any,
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
    position: { x: -1.2, y: 0.8, z: -3 } as any,
    scale: { x: 0.6, y: 0.6, z: 0.6 } as any,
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
    position: { x: 0.8, y: 0.2, z: -2.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.8 } as any,
    color: "#d97706",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Fuel System - Rear
  {
    id: "fuel-tank",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Fuel Tank",
    category: "Fuel",
    description: "Stores gasoline safely with anti-slosh baffles and vapor recovery. Includes fuel pump and sending unit. Located away from engine for safety.",
    position: { x: 0, y: -0.6, z: 3 } as any,
    scale: { x: 1.8, y: 0.8, z: 1.2 } as any,
    color: "#f97316",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Exhaust System
  {
    id: "exhaust-manifold",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Exhaust Manifold",
    category: "Exhaust",
    description: "Collects exhaust gases from cylinders and routes to catalytic converter. Made from cast iron or stainless steel to withstand extreme heat.",
    position: { x: -1, y: 0.1, z: -2.8 } as any,
    scale: { x: 0.6, y: 0.5, z: 1 } as any,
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
    position: { x: 0, y: -0.4, z: -1 } as any,
    scale: { x: 0.6, y: 0.5, z: 1 } as any,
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
    position: { x: 0.5, y: -0.5, z: 2 } as any,
    scale: { x: 0.7, y: 0.5, z: 1.2 } as any,
    color: "#57534e",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Steering System - Front Center
  {
    id: "steering-rack",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Steering Rack",
    category: "Steering",
    description: "Rack and pinion system converting steering wheel rotation to lateral wheel movement. Power assist (hydraulic or electric) reduces effort.",
    position: { x: 0, y: -0.3, z: -3 } as any,
    scale: { x: 2.5, y: 0.3, z: 0.4 } as any,
    color: "#818cf8",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // HVAC
  {
    id: "ac-compressor",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "A/C Compressor",
    category: "HVAC",
    description: "Pressurizes refrigerant enabling air conditioning. Belt-driven from engine. Most expensive A/C component. Regular use extends component life.",
    position: { x: 1.2, y: 0, z: -3.8 } as any,
    scale: { x: 0.7, y: 0.7, z: 0.7 } as any,
    color: "#60a5fa",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Dashboard/Interior - Front Center Top
  {
    id: "dashboard",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Dashboard & Instruments",
    category: "Interior",
    description: "Command center containing gauges, controls, and infotainment. Displays vital information: speed, RPM, fuel, temperature, warnings.",
    position: { x: 0, y: 1, z: -1.5 } as any,
    scale: { x: 2.5, y: 0.3, z: 0.8 } as any,
    color: "#3b82f6",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Cooling Additional
  {
    id: "water-pump",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Water Pump",
    category: "Cooling",
    description: "Circulates coolant through engine and radiator. Belt or chain-driven. Failure causes overheating and potential catastrophic engine damage.",
    position: { x: 0.7, y: 0.3, z: -3.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.5 } as any,
    color: "#14b8a6",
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    components: Map<string, THREE.Mesh>;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
  } | null>(null);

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
      scene.fog = new THREE.FogExp2(0x000000, 0.02);

      // Setup camera
      const camera = new THREE.PerspectiveCamera(
        45,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(15, 7, 15);
      camera.lookAt(0, 0, 0);

      // Setup renderer with error handling
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: false,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Add strong ambient light
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      // Add directional light from top
      const topLight = new THREE.DirectionalLight(0xffffff, 0.8);
      topLight.position.set(0, 10, 0);
      scene.add(topLight);

      // Add cyan point lights (futuristic glow)
      const cyanLight1 = new THREE.PointLight(0x00d4ff, 2, 50);
      cyanLight1.position.set(10, 5, -10);
      scene.add(cyanLight1);

      const cyanLight2 = new THREE.PointLight(0x00d4ff, 1.5, 40);
      cyanLight2.position.set(-10, 5, 10);
      scene.add(cyanLight2);

      // Add purple accent light
      const purpleLight = new THREE.PointLight(0xa855f7, 1.5, 45);
      purpleLight.position.set(0, 8, 0);
      scene.add(purpleLight);

      // Add grid helper for ground reference
      const gridHelper = new THREE.GridHelper(30, 30, 0x00d4ff, 0x1a1a1a);
      gridHelper.position.y = -1.5;
      scene.add(gridHelper);

      // Create detailed car body wireframe
      const carBodyGroup = new THREE.Group();
      
      // Main body/cabin
      const cabinGeometry = new THREE.BoxGeometry(3.5, 1.5, 4);
      const cabinEdges = new THREE.EdgesGeometry(cabinGeometry);
      const cabinWireframe = new THREE.LineSegments(
        cabinEdges,
        new THREE.LineBasicMaterial({ color: 0x00d4ff, opacity: 0.6, transparent: true })
      );
      cabinWireframe.position.set(0, 0.7, -0.5);
      carBodyGroup.add(cabinWireframe);
      
      // Hood
      const hoodGeometry = new THREE.BoxGeometry(3, 0.5, 2.5);
      const hoodEdges = new THREE.EdgesGeometry(hoodGeometry);
      const hoodWireframe = new THREE.LineSegments(
        hoodEdges,
        new THREE.LineBasicMaterial({ color: 0x00d4ff, opacity: 0.6, transparent: true })
      );
      hoodWireframe.position.set(0, 0.3, -3.2);
      carBodyGroup.add(hoodWireframe);
      
      // Trunk
      const trunkGeometry = new THREE.BoxGeometry(3, 0.6, 2);
      const trunkEdges = new THREE.EdgesGeometry(trunkGeometry);
      const trunkWireframe = new THREE.LineSegments(
        trunkEdges,
        new THREE.LineBasicMaterial({ color: 0x00d4ff, opacity: 0.6, transparent: true })
      );
      trunkWireframe.position.set(0, 0.4, 2.8);
      carBodyGroup.add(trunkWireframe);
      
      // Roof
      const roofGeometry = new THREE.BoxGeometry(3, 0.1, 3.5);
      const roofEdges = new THREE.EdgesGeometry(roofGeometry);
      const roofWireframe = new THREE.LineSegments(
        roofEdges,
        new THREE.LineBasicMaterial({ color: 0x00d4ff, opacity: 0.7, transparent: true })
      );
      roofWireframe.position.set(0, 1.5, -0.5);
      carBodyGroup.add(roofWireframe);
      
      // Windshield (angled)
      const windshieldGeometry = new THREE.PlaneGeometry(3, 1.2);
      const windshieldEdges = new THREE.EdgesGeometry(windshieldGeometry);
      const windshieldWireframe = new THREE.LineSegments(
        windshieldEdges,
        new THREE.LineBasicMaterial({ color: 0x60a5fa, opacity: 0.8, transparent: true })
      );
      windshieldWireframe.position.set(0, 1.2, -2);
      windshieldWireframe.rotation.x = -0.3;
      carBodyGroup.add(windshieldWireframe);
      
      // Rear window (angled)
      const rearWindowGeometry = new THREE.PlaneGeometry(3, 1);
      const rearWindowEdges = new THREE.EdgesGeometry(rearWindowGeometry);
      const rearWindowWireframe = new THREE.LineSegments(
        rearWindowEdges,
        new THREE.LineBasicMaterial({ color: 0x60a5fa, opacity: 0.8, transparent: true })
      );
      rearWindowWireframe.position.set(0, 1.2, 1.2);
      rearWindowWireframe.rotation.x = 0.3;
      carBodyGroup.add(rearWindowWireframe);
      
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
      };

      // Animation loop
      let animationId: number;
      let rotation = 0;

      const animate = () => {
        animationId = requestAnimationFrame(animate);

        if (autoRotate) {
          rotation += 0.003;
          // Keep camera at fixed height and distance, rotate around car
          const radius = 15;
          camera.position.x = Math.cos(rotation) * radius;
          camera.position.y = 7; // Fixed height
          camera.position.z = Math.sin(rotation) * radius;
          camera.lookAt(0, 0, 0); // Always look at center of car
        }

        // Pulse the purple light
        if (purpleLight) {
          purpleLight.intensity = 1.5 + Math.sin(Date.now() * 0.001) * 0.3;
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
  }, [autoRotate]);

  // Add/update components when data changes
  useEffect(() => {
    if (!sceneRef.current) return;

    const { scene, components: meshMap } = sceneRef.current;

    // Clear existing meshes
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
        // Cylinders for wheels
        geometry = new THREE.CylinderGeometry(scale.x / 2, scale.x / 2, scale.z, 32);
      } else if (component.category === "Suspension") {
        // Thin cylinders for suspension
        geometry = new THREE.CylinderGeometry(scale.x / 3, scale.x / 2.5, scale.y, 16);
      } else {
        // Boxes for everything else
        geometry = new THREE.BoxGeometry(scale.x, scale.y, scale.z);
      }

      // Create material with strong glow effect
      const color = new THREE.Color(component.color || "#00d4ff");
      const material = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.6,
        shininess: 100,
        transparent: true,
        opacity: 0.9,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(pos.x, pos.y, pos.z);
      
      // Rotate wheels to correct orientation
      if (component.category === "Wheels") {
        mesh.rotation.x = Math.PI / 2;
      }

      // Add wireframe edges for holographic effect
      const edges = new THREE.EdgesGeometry(geometry);
      const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0xffffff,
        transparent: true,
        opacity: 0.3
      });
      const wireframe = new THREE.LineSegments(edges, lineMaterial);
      mesh.add(wireframe);

      mesh.userData = { component };
      scene.add(mesh);
      meshMap.set(component.id, mesh);
    });
  }, [components]);

  // Handle component click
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
        setSelectedComponent(component);
        
        // Pulse effect on click
        if (clickedMesh.material instanceof THREE.MeshPhongMaterial) {
          const originalIntensity = clickedMesh.material.emissiveIntensity;
          clickedMesh.material.emissiveIntensity = 1.2;
          setTimeout(() => {
            if (clickedMesh.material instanceof THREE.MeshPhongMaterial) {
              clickedMesh.material.emissiveIntensity = originalIntensity;
            }
          }, 300);
        }
      }
    };

    canvasRef.current.addEventListener('click', handleClick);
    const currentCanvas = canvasRef.current;

    return () => {
      currentCanvas?.removeEventListener('click', handleClick);
    };
  }, []);

  const handleReset = () => {
    if (sceneRef.current) {
      sceneRef.current.camera.position.set(15, 7, 15);
      sceneRef.current.camera.lookAt(0, 0, 0);
    }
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
        {/* 3D Visualization */}
        <Card className="lg:col-span-2">
          <CardHeader className="gap-1 space-y-0 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                Holographic Car Model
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
              Click any glowing component to view detailed information • {autoRotate ? 'Auto-rotating' : 'Rotation paused'}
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
                <div className="absolute top-4 left-4 flex gap-2 flex-wrap">
                  {categories.slice(0, 6).map((category) => (
                    <Badge key={category} variant="outline" className="backdrop-blur-sm bg-background/60 border-primary/30">
                      {category}
                    </Badge>
                  ))}
                  {categories.length > 6 && (
                    <Badge variant="outline" className="backdrop-blur-sm bg-background/60 border-primary/30">
                      +{categories.length - 6} more
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-4 right-4">
                  <Badge variant="outline" className="backdrop-blur-sm bg-primary/20 border-primary/50 text-primary-foreground">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Holographic Mode
                  </Badge>
                </div>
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
                  onClick={() => setSelectedComponent(null)}
                  data-testid="button-close-details"
                >
                  Close Analysis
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
                    Click any glowing component in the 3D hologram to initiate detailed system analysis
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
                onClick={() => setSelectedComponent(component)}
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
