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
  ChevronLeft,
  ChevronRight,
  Layers,
  Cog
} from "lucide-react";
import type { Vehicle, CarComponent } from "@shared/schema";
import * as THREE from "three";

// Comprehensive car parts with detailed descriptions
const DEFAULT_COMPONENTS: CarComponent[] = [
  // Engine & Powertrain
  {
    id: "engine",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Engine Block",
    category: "Engine",
    description: "The core of the powertrain. Contains cylinders where fuel combustion occurs, converting chemical energy into mechanical power. Modern engines use advanced materials and precision engineering for efficiency and longevity.",
    position: { x: 0, y: 0, z: 2 } as any,
    scale: { x: 1.8, y: 1.5, z: 2 } as any,
    color: "#00d4ff",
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
    category: "Engine",
    description: "Manages power delivery from the engine to the wheels through gear ratios. Automatic transmissions use hydraulic systems, while manual units require driver input. Critical for fuel efficiency and performance.",
    position: { x: 0, y: -1, z: 0.5 } as any,
    scale: { x: 1.2, y: 1, z: 1.5 } as any,
    color: "#a855f7",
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
    description: "Generates electrical power while the engine runs, charging the battery and powering all electrical systems. A failing alternator causes battery drain and electrical failures.",
    position: { x: 1.5, y: 0.5, z: 2 } as any,
    scale: { x: 0.6, y: 0.6, z: 0.6 } as any,
    color: "#fbbf24",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Brake System
  {
    id: "brake-front-left",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Brake Assembly",
    category: "Brakes",
    description: "Hydraulic disc brake system with caliper, rotor, and pads. Provides primary stopping power through friction. Front brakes handle 70% of braking force due to weight transfer.",
    position: { x: -2.5, y: 0, z: -3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.3 } as any,
    color: "#ef4444",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-front-right",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Right Brake Assembly",
    category: "Brakes",
    description: "Mirror of the left side brake assembly. Works in tandem to provide balanced braking. Contains brake pads that should be replaced every 25,000-50,000 miles depending on driving style.",
    position: { x: 2.5, y: 0, z: -3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.3 } as any,
    color: "#ef4444",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-rear-left",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Left Brake Assembly",
    category: "Brakes",
    description: "Rear brake providing supplementary stopping power. May use disc or drum design. Includes parking brake mechanism on many vehicles.",
    position: { x: -2.5, y: 0, z: 3 } as any,
    scale: { x: 0.7, y: 0.7, z: 0.3 } as any,
    color: "#dc2626",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "brake-rear-right",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Rear Right Brake Assembly",
    category: "Brakes",
    description: "Rear brake system completing the four-wheel braking setup. Critical for stable, safe stops under all conditions.",
    position: { x: 2.5, y: 0, z: 3 } as any,
    scale: { x: 0.7, y: 0.7, z: 0.3 } as any,
    color: "#dc2626",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Suspension
  {
    id: "suspension-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Suspension",
    category: "Suspension",
    description: "MacPherson strut or control arm assembly providing ride comfort and handling. Includes shock absorber, coil spring, and control arms. Worn suspension causes poor handling and uneven tire wear.",
    position: { x: -2.5, y: -0.5, z: -3 } as any,
    scale: { x: 0.5, y: 1.2, z: 0.5 } as any,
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
    description: "Front suspension system matching the left side. Critical for vehicle stability and tire contact with the road surface. Should be inspected annually or every 12,000 miles.",
    position: { x: 2.5, y: -0.5, z: -3 } as any,
    scale: { x: 0.5, y: 1.2, z: 0.5 } as any,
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
    description: "Rear suspension assembly with shock absorber and spring system. May use different design than front (multi-link, torsion beam, etc.). Provides smooth ride over bumps.",
    position: { x: -2.5, y: -0.5, z: 3 } as any,
    scale: { x: 0.5, y: 1.2, z: 0.5 } as any,
    color: "#6366f1",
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
    description: "Completes the four-corner suspension system. Works with the left side to maintain proper vehicle posture and handling dynamics.",
    position: { x: 2.5, y: -0.5, z: 3 } as any,
    scale: { x: 0.5, y: 1.2, z: 0.5 } as any,
    color: "#6366f1",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Cooling System
  {
    id: "radiator",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Radiator",
    category: "Cooling",
    description: "Heat exchanger that dissipates engine heat into the atmosphere. Coolant flows through tubes while air passes through fins. Crucial for preventing engine overheating and damage.",
    position: { x: 0, y: 0.5, z: -3.5 } as any,
    scale: { x: 2, y: 1.5, z: 0.3 } as any,
    color: "#10b981",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "water-pump",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Water Pump",
    category: "Cooling",
    description: "Circulates coolant through the engine and radiator. Belt or chain-driven from the engine. Failure causes overheating and potential catastrophic engine damage.",
    position: { x: 0.8, y: 0, z: 1.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.5 } as any,
    color: "#14b8a6",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Fuel System
  {
    id: "fuel-tank",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Fuel Tank",
    category: "Fuel System",
    description: "Stores fuel safely with built-in vapor recovery and anti-slosh baffles. Includes fuel pump and sending unit for gauge. Typically located under rear seats or trunk for safety.",
    position: { x: 0, y: -0.8, z: 4 } as any,
    scale: { x: 1.5, y: 0.8, z: 1 } as any,
    color: "#f97316",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "fuel-injectors",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Fuel Injectors",
    category: "Fuel System",
    description: "Precisely spray atomized fuel into engine cylinders. Computer-controlled for optimal fuel delivery at all engine speeds. Clean injectors improve fuel economy and performance.",
    position: { x: 0, y: 0.5, z: 2 } as any,
    scale: { x: 0.4, y: 0.4, z: 0.4 } as any,
    color: "#fb923c",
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
    description: "Collects exhaust gases from engine cylinders and routes them to the catalytic converter. Made from cast iron or stainless steel to withstand extreme heat.",
    position: { x: -1.2, y: -0.3, z: 1.5 } as any,
    scale: { x: 0.6, y: 0.5, z: 1 } as any,
    color: "#92400e",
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
    description: "Reduces harmful emissions by converting toxic gases into less harmful substances through chemical reactions. Contains precious metals (platinum, palladium, rhodium). Required by emissions regulations.",
    position: { x: 0, y: -0.5, z: 1 } as any,
    scale: { x: 0.5, y: 0.4, z: 0.8 } as any,
    color: "#78350f",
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
    description: "Reduces exhaust noise through sound-dampening chambers and baffles. Also affects engine back pressure and performance. Rust and corrosion are common failure points.",
    position: { x: 0, y: -0.6, z: 3.5 } as any,
    scale: { x: 0.6, y: 0.5, z: 1 } as any,
    color: "#57534e",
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
    description: "Provides electrical power to start the engine and run accessories when engine is off. Lead-acid or AGM technology. Typical lifespan is 3-5 years. Cold weather reduces capacity significantly.",
    position: { x: 1.8, y: 0.2, z: -2 } as any,
    scale: { x: 0.6, y: 0.5, z: 0.4 } as any,
    color: "#eab308",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "starter-motor",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Starter Motor",
    category: "Electrical",
    description: "High-torque electric motor that cranks the engine to start it. Engages flywheel through a gear mechanism. Draws heavy current from battery during cranking.",
    position: { x: -0.8, y: -0.2, z: 1.5 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.7 } as any,
    color: "#ca8a04",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Steering System
  {
    id: "steering-rack",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Steering Rack & Pinion",
    category: "Steering",
    description: "Converts steering wheel rotation into lateral wheel movement. Power steering assistance (hydraulic or electric) reduces effort needed to turn wheels. Critical for vehicle control.",
    position: { x: 0, y: -0.3, z: -2 } as any,
    scale: { x: 2, y: 0.4, z: 0.4 } as any,
    color: "#818cf8",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "power-steering-pump",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Power Steering Pump",
    category: "Steering",
    description: "Provides hydraulic pressure for power steering assist. Belt-driven from engine. Low fluid or pump failure makes steering extremely difficult. Electric systems use motor instead of pump.",
    position: { x: 1.5, y: 0.2, z: 1 } as any,
    scale: { x: 0.5, y: 0.5, z: 0.5 } as any,
    color: "#6366f1",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // HVAC System
  {
    id: "ac-compressor",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "A/C Compressor",
    category: "HVAC",
    description: "Pressurizes refrigerant to enable air conditioning. Belt-driven from engine. Most expensive component of the A/C system. Regular use actually extends component life.",
    position: { x: 1.2, y: -0.2, z: -1 } as any,
    scale: { x: 0.7, y: 0.6, z: 0.6 } as any,
    color: "#60a5fa",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "heater-core",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Heater Core",
    category: "HVAC",
    description: "Miniature radiator that heats cabin air using engine coolant. Located in dashboard. Failures cause coolant leaks inside cabin and sweet smell.",
    position: { x: 0, y: 0.8, z: -1.5 } as any,
    scale: { x: 0.8, y: 0.5, z: 0.3 } as any,
    color: "#f87171",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  // Wheels & Tires
  {
    id: "wheel-fl",
    make: "Generic",
    model: "Car",
    year: 2024,
    componentName: "Front Left Wheel & Tire",
    category: "Wheels",
    description: "Tire mounted on alloy or steel wheel. Provides traction, cushioning, and steering control. Tire pressure, tread depth, and alignment critical for safety and fuel economy.",
    position: { x: -2.8, y: -0.8, z: -3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.4 } as any,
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
    componentName: "Front Right Wheel & Tire",
    category: "Wheels",
    description: "Front passenger side wheel and tire assembly. Should match driver side specifications exactly. Rotate tires every 5,000-7,500 miles for even wear.",
    position: { x: 2.8, y: -0.8, z: -3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.4 } as any,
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
    componentName: "Rear Left Wheel & Tire",
    category: "Wheels",
    description: "Rear driver side wheel and tire. May have different size than front on some vehicles. Check tire pressure monthly for optimal performance and safety.",
    position: { x: -2.8, y: -0.8, z: 3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.4 } as any,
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
    componentName: "Rear Right Wheel & Tire",
    category: "Wheels",
    description: "Rear passenger side wheel and tire assembly. Complete four-wheel system critical for balanced handling and braking.",
    position: { x: 2.8, y: -0.8, z: 3 } as any,
    scale: { x: 0.8, y: 0.8, z: 0.4 } as any,
    color: "#1f2937",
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
      scene.background = new THREE.Color(0x0a0a0a);
      scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);

      // Setup camera
      const camera = new THREE.PerspectiveCamera(
        60,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(8, 6, 8);
      camera.lookAt(0, 0, 0);

      // Setup renderer with error handling
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: true,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Add ambient light
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
      scene.add(ambientLight);

      // Add point light (cyan glow)
      const cyanLight = new THREE.PointLight(0x00d4ff, 1.5, 30);
      cyanLight.position.set(5, 5, -5);
      scene.add(cyanLight);

      // Add purple light
      const purpleLight = new THREE.PointLight(0xa855f7, 1, 25);
      purpleLight.position.set(-5, 5, 5);
      scene.add(purpleLight);

      // Add grid helper for reference
      const gridHelper = new THREE.GridHelper(20, 20, 0x00d4ff, 0x333333);
      gridHelper.position.y = -2;
      scene.add(gridHelper);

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
          rotation += 0.005;
          camera.position.x = Math.cos(rotation) * 10;
          camera.position.z = Math.sin(rotation) * 10;
          camera.lookAt(0, 0, 0);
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
      setWebglError('WebGL is not available in this environment. The 3D visualization requires WebGL support.');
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
      
      // Use different shapes for different component types
      if (component.category === "Engine" || component.category === "Electrical") {
        geometry = new THREE.BoxGeometry(scale.x, scale.y, scale.z);
      } else if (component.category === "Wheels") {
        geometry = new THREE.CylinderGeometry(scale.x / 2, scale.x / 2, scale.z, 32);
      } else if (component.category === "Brakes" || component.category === "Suspension") {
        geometry = new THREE.CylinderGeometry(scale.x / 3, scale.x / 2, scale.y, 16);
      } else {
        geometry = new THREE.BoxGeometry(scale.x, scale.y, scale.z);
      }

      // Create material with glow effect
      const color = new THREE.Color(component.color || "#00d4ff");
      const material = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.3,
        shininess: 100,
        transparent: true,
        opacity: 0.85,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(pos.x, pos.y, pos.z);
      
      // Special rotation for wheels
      if (component.category === "Wheels") {
        mesh.rotation.z = Math.PI / 2;
      }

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
        
        // Highlight effect
        if (clickedMesh.material instanceof THREE.MeshPhongMaterial) {
          clickedMesh.material.emissiveIntensity = 0.8;
          setTimeout(() => {
            if (clickedMesh.material instanceof THREE.MeshPhongMaterial) {
              clickedMesh.material.emissiveIntensity = 0.3;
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
      sceneRef.current.camera.position.set(8, 6, 8);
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
            Explore your vehicle's components in an interactive 3D visualization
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
                Interactive 3D Model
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
              Click any component to view detailed information • {autoRotate ? 'Auto-rotating' : 'Paused'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-primary/10 bg-gradient-to-br from-black to-primary/5">
              <canvas
                ref={canvasRef}
                className="h-full w-full"
                data-testid="canvas-3d-hologram"
              />
              <div className="absolute bottom-4 left-4 flex gap-2 flex-wrap">
                {categories.slice(0, 5).map((category) => (
                  <Badge key={category} variant="outline" className="backdrop-blur-sm bg-background/50">
                    {category}
                  </Badge>
                ))}
                {categories.length > 5 && (
                  <Badge variant="outline" className="backdrop-blur-sm bg-background/50">
                    +{categories.length - 5} more
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Component Details */}
        <Card>
          <CardHeader className="gap-1 space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              {selectedComponent ? 'Component Details' : 'Component Analysis'}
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
                      className="h-4 w-4 rounded-full border-2 border-primary/50"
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
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Position X:</span>
                      <span className="font-mono">{(selectedComponent.position as any).x.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Position Y:</span>
                      <span className="font-mono">{(selectedComponent.position as any).y.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Position Z:</span>
                      <span className="font-mono">{(selectedComponent.position as any).z.toFixed(2)}</span>
                    </div>
                  </div>
                </ScrollArea>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSelectedComponent(null)}
                  data-testid="button-close-details"
                >
                  Close Details
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">No Component Selected</p>
                  <p className="text-xs text-muted-foreground max-w-[200px]">
                    Click any glowing component in the 3D model to view its detailed analysis and specifications
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Components List */}
      <Card>
        <CardHeader>
          <CardTitle>All Components ({components.length})</CardTitle>
          <CardDescription>Complete parts inventory for this vehicle</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
