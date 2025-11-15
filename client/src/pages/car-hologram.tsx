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
  Move3d,
  Bot,
  Activity
} from "lucide-react";
import type { Vehicle, CarComponent } from "@shared/schema";
import * as THREE from "three";
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as TWEEN from "@tweenjs/tween.js";

// Comprehensive car parts positioned to form an actual Infiniti car shape
const DEFAULT_COMPONENTS: CarComponent[] = [
  {
    id: "chassis",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Chassis & Frame",
    category: "Body",
    description: "The structural backbone of your Infiniti G37. Provides rigidity and safety, connects all components together. Made from high-strength steel alloys with aluminum reinforcements for weight reduction.",
    position: { x: 0, y: -1.2, z: 0 } as any,
    scale: { x: 10, y: 0.8, z: 20 } as any,
    color: "#0a0a0a",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "engine",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "VQ37VHR V6 Engine",
    category: "Engine",
    description: "The legendary 3.7L VQ37VHR V6 engine - Infiniti's award-winning powerplant delivering 328 horsepower and 269 lb-ft of torque. Features Variable Valve Event and Lift (VVEL) technology for optimal performance across all RPM ranges.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "7-Speed Automatic Transmission",
    category: "Drivetrain",
    description: "Advanced 7-speed automatic transmission with manual shift mode and Adaptive Shift Control (ASC). Provides smooth, responsive shifts and optimal power delivery. Sport mode enhances throttle response and holds gears longer.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Performance Radiator",
    category: "Cooling",
    description: "High-capacity aluminum radiator designed for the VQ37VHR engine. Maintains optimal operating temperature even under spirited driving. Features dual electric cooling fans with variable speed control.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Front Left 18\" Sport Wheel",
    category: "Wheels",
    description: "18-inch forged aluminum-alloy sport wheel with 225/50R18 high-performance tire. Features 4-piston aluminum front brake calipers with vented rotors for exceptional stopping power.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Front Right 18\" Sport Wheel",
    category: "Wheels",
    description: "Matching front right 18-inch sport wheel. Part of Infiniti's performance wheel package, designed for optimal handling and braking performance. Rotate every 5,000-7,500 miles.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Rear Left 18\" Sport Wheel",
    category: "Wheels",
    description: "Rear driver side 18-inch wheel with performance tire. Slightly wider than front for enhanced rear-wheel-drive traction and stability. Critical for balanced handling dynamics.",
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
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Rear Right 18\" Sport Wheel",
    category: "Wheels",
    description: "Rear passenger wheel completing the four-wheel performance package. Engineered to handle the G37's rear-wheel-drive power delivery and sport-tuned suspension.",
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
    id: "sport-brakes",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Sport Brake System",
    category: "Brakes",
    description: "High-performance brake system featuring 4-piston aluminum front calipers with 14-inch vented rotors, and 2-piston rear calipers. Delivers confident, fade-resistant stopping power.",
    position: { x: 0, y: -1.5, z: -6.2 } as any,
    scale: { x: 2, y: 2, z: 1 } as any,
    color: "#dc2626",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "suspension",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Sport-Tuned Suspension",
    category: "Suspension",
    description: "Double-wishbone front and multi-link rear suspension system. Sport-tuned springs, dampers, and stabilizer bars provide exceptional handling balance while maintaining ride comfort.",
    position: { x: 0, y: -0.5, z: 0 } as any,
    scale: { x: 2, y: 4, z: 2 } as any,
    color: "#6366f1",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "battery",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "12V AGM Battery",
    category: "Electrical",
    description: "Premium Absorbent Glass Mat (AGM) battery providing reliable starting power and supporting the G37's advanced electrical systems. Enhanced cold-weather performance.",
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
    id: "vvel-system",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "VVEL System",
    category: "Engine",
    description: "Variable Valve Event and Lift system - Infiniti's innovative technology continuously adjusting valve timing and lift. Optimizes power delivery, fuel efficiency, and emissions across entire RPM range.",
    position: { x: -2, y: 2.5, z: -7.5 } as any,
    scale: { x: 2, y: 1.5, z: 2 } as any,
    color: "#f59e0b",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "exhaust",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Dual Exhaust System",
    category: "Exhaust",
    description: "Performance dual exhaust system with signature Infiniti sound. Stainless steel construction with tuned mufflers producing the iconic VQ37 exhaust note. Twin chrome-tipped outlets.",
    position: { x: 0, y: -1, z: 5 } as any,
    scale: { x: 3, y: 1.5, z: 4 } as any,
    color: "#78350f",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "hid-headlights",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Bi-Xenon HID Headlights",
    category: "Lighting",
    description: "High-intensity discharge (HID) bi-xenon headlights producing brilliant white light for superior nighttime visibility. Features adaptive lighting technology and auto-leveling.",
    position: { x: 0, y: 1.5, z: -11 } as any,
    scale: { x: 5, y: 1.2, z: 0.8 } as any,
    color: "#60a5fa",
    isSystem: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    rotation: null,
    meshUrl: null,
  },
  {
    id: "trunk-spoiler",
    make: "Infiniti",
    model: "G37",
    year: 2012,
    componentName: "Sport Rear Spoiler",
    category: "Aerodynamics",
    description: "Integrated rear decklid spoiler enhancing high-speed stability and adding aggressive sport styling. Carefully designed to complement the G37's sleek coupe silhouette.",
    position: { x: 0, y: 2, z: 9.5 } as any,
    scale: { x: 6, y: 0.4, z: 1.2 } as any,
    color: "#0a0a0a",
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
  const autoRotateRef = useRef(true);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    components: Map<string, THREE.Mesh>;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
    carBodyGroup: THREE.Group;
    particles: THREE.Points;
    scanLines: THREE.Line[];
  } | null>(null);
  
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles'],
    enabled: !!user,
  });

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  const { data: fetchedComponents = [] } = useQuery<CarComponent[]>({
    queryKey: selectedVehicle 
      ? ['/api/car-components', selectedVehicle.make, selectedVehicle.model, selectedVehicle.year]
      : ['/api/car-components'],
    enabled: !!user,
  });

  const components = fetchedComponents.length > 0 ? fetchedComponents : DEFAULT_COMPONENTS;

  // Initialize Three.js scene with enhanced visuals
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.FogExp2(0x000000, 0.012);

      const camera = new THREE.PerspectiveCamera(
        45,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(40, 20, 40);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: false,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      // Enhanced lighting setup
      const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
      scene.add(ambientLight);

      // Primary cyan accent lights (Infiniti brand color)
      const cyanLight1 = new THREE.PointLight(0x00d4ff, 4, 120);
      cyanLight1.position.set(25, 12, -25);
      scene.add(cyanLight1);

      const cyanLight2 = new THREE.PointLight(0x00d4ff, 3.5, 100);
      cyanLight2.position.set(-25, 12, 25);
      scene.add(cyanLight2);

      // Purple accent light (AI theme)
      const purpleLight = new THREE.PointLight(0xa855f7, 3, 110);
      purpleLight.position.set(0, 18, 0);
      scene.add(purpleLight);

      // Front key light
      const keyLight = new THREE.SpotLight(0xffffff, 2.5);
      keyLight.position.set(0, 25, -35);
      keyLight.target.position.set(0, 0, 0);
      keyLight.angle = Math.PI / 5;
      keyLight.penumbra = 0.4;
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      scene.add(keyLight);
      scene.add(keyLight.target);

      // Rim lights for depth
      const rimLight1 = new THREE.DirectionalLight(0x00d4ff, 1.5);
      rimLight1.position.set(-30, 10, 0);
      scene.add(rimLight1);

      const rimLight2 = new THREE.DirectionalLight(0xa855f7, 1.2);
      rimLight2.position.set(30, 10, 0);
      scene.add(rimLight2);

      // Holographic grid
      const gridHelper = new THREE.GridHelper(100, 100, 0x00d4ff, 0x0a1a2a);
      gridHelper.position.y = -4.5;
      gridHelper.material.opacity = 0.3;
      gridHelper.material.transparent = true;
      scene.add(gridHelper);

      // Add particle system for holographic effect
      const particleCount = 2000;
      const particleGeometry = new THREE.BufferGeometry();
      const particlePositions = new Float32Array(particleCount * 3);
      const particleColors = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        particlePositions[i3] = (Math.random() - 0.5) * 100;
        particlePositions[i3 + 1] = Math.random() * 40 - 5;
        particlePositions[i3 + 2] = (Math.random() - 0.5) * 100;

        const color = Math.random() > 0.5 ? new THREE.Color(0x00d4ff) : new THREE.Color(0xa855f7);
        particleColors[i3] = color.r;
        particleColors[i3 + 1] = color.g;
        particleColors[i3 + 2] = color.b;
      }

      particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
      particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

      const particleMaterial = new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      });

      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      // Create high-quality luxury sedan inspired by Infiniti G37
      // Real proportions: Length 4.85m, Width 1.82m, Height 1.45m (scaled 3x for visibility)
      const carBodyGroup = new THREE.Group();
      
      // Premium automotive materials with realistic properties
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x101820, // Deep midnight blue (premium luxury color)
        metalness: 0.98,
        roughness: 0.08,
        emissive: 0x00a0d4,
        emissiveIntensity: 0.02,
        envMapIntensity: 2.0,
      });

      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x0a1a2a,
        metalness: 0,
        roughness: 0.01,
        transparent: true,
        opacity: 0.25,
        transmission: 0.98,
        thickness: 0.5,
        ior: 1.5,
        emissive: 0x60a5fa,
        emissiveIntensity: 0.08,
      });

      const chromeMaterial = new THREE.MeshStandardMaterial({
        color: 0xe8e8e8,
        metalness: 1,
        roughness: 0.02,
        emissive: 0xffffff,
        emissiveIntensity: 0.03,
      });

      const tireMaterial = new THREE.MeshStandardMaterial({
        color: 0x0f0f0f,
        metalness: 0.2,
        roughness: 0.9,
      });

      const grilleMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.9,
        roughness: 0.3,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.2,
      });

      // MAIN BODY - Sculpted sedan body using smooth curved surfaces
      // Create main body shell with realistic curves using LatheGeometry approach
      
      // Lower body with sculpted sides (using smooth spheres for organic shape)
      const lowerBodyCenterGeom = new THREE.SphereGeometry(1, 64, 32);
      const lowerBodyCenter = new THREE.Mesh(lowerBodyCenterGeom, bodyMaterial);
      lowerBodyCenter.position.set(0, -0.3, 0);
      lowerBodyCenter.scale.set(4.5, 0.65, 10);
      lowerBodyCenter.castShadow = true;
      lowerBodyCenter.receiveShadow = true;
      carBodyGroup.add(lowerBodyCenter);

      // Upper body panels with character lines
      const upperBodyGeom = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2.2);
      const upperBody = new THREE.Mesh(upperBodyGeom, bodyMaterial);
      upperBody.position.set(0, 0.8, 0);
      upperBody.scale.set(4.3, 0.8, 9.5);
      upperBody.castShadow = true;
      carBodyGroup.add(upperBody);

      // Roof/Cabin - smooth dome with proper rake
      const cabinGeom = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
      const cabin = new THREE.Mesh(cabinGeom, bodyMaterial);
      cabin.position.set(0, 2.3, -0.3);
      cabin.scale.set(3.8, 1.3, 5.5);
      cabin.castShadow = true;
      carBodyGroup.add(cabin);

      // A-Pillar rakes (front windshield angle)
      const pillarGeom = new THREE.CylinderGeometry(0.15, 0.15, 1.8, 16);
      [-1.9, 1.9].forEach(xPos => {
        const pillar = new THREE.Mesh(pillarGeom, bodyMaterial);
        pillar.position.set(xPos, 2, -3);
        pillar.rotation.z = xPos < 0 ? -0.3 : 0.3;
        pillar.rotation.x = -0.2;
        carBodyGroup.add(pillar);
      });

      // Hood - realistic contoured shape
      const hoodGeom = new THREE.BoxGeometry(4.2, 0.15, 3.8, 32, 8, 32);
      const hood = new THREE.Mesh(hoodGeom, bodyMaterial);
      hood.position.set(0, 1.2, -6.5);
      hood.castShadow = true;
      carBodyGroup.add(hood);

      // Front fenders - wheel arches
      const fenderGeom = new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI, 0, Math.PI / 2);
      [-2.2, 2.2].forEach(xPos => {
        const fender = new THREE.Mesh(fenderGeom, bodyMaterial);
        fender.position.set(xPos, 0.3, -6);
        fender.scale.set(1.2, 1, 1.5);
        fender.rotation.x = -Math.PI / 2;
        fender.castShadow = true;
        carBodyGroup.add(fender);
      });

      // Rear fenders
      [-2.2, 2.2].forEach(xPos => {
        const fender = new THREE.Mesh(fenderGeom, bodyMaterial);
        fender.position.set(xPos, 0.3, 5.5);
        fender.scale.set(1.2, 1, 1.5);
        fender.rotation.x = -Math.PI / 2;
        fender.castShadow = true;
        carBodyGroup.add(fender);
      });

      // Trunk - clean sedan deck
      const trunkGeom = new THREE.BoxGeometry(4.2, 0.15, 2.8, 32, 8, 32);
      const trunk = new THREE.Mesh(trunkGeom, bodyMaterial);
      trunk.position.set(0, 1.3, 7.2);
      trunk.castShadow = true;
      carBodyGroup.add(trunk);

      // Front bumper - sculpted G37 style
      const bumperGeom = new THREE.BoxGeometry(4.5, 0.6, 0.8, 32, 16, 16);
      const frontBumper = new THREE.Mesh(bumperGeom, bodyMaterial);
      frontBumper.position.set(0, -0.2, -8.8);
      frontBumper.castShadow = true;
      carBodyGroup.add(frontBumper);

      // Rear bumper
      const rearBumper = new THREE.Mesh(bumperGeom, bodyMaterial);
      rearBumper.position.set(0, -0.2, 9);
      rearBumper.castShadow = true;
      carBodyGroup.add(rearBumper);

      // GLASS & WINDOWS
      // Windshield - proper rake angle
      const windshieldGeom = new THREE.BoxGeometry(4, 0.05, 2.5, 32, 1, 32);
      const windshield = new THREE.Mesh(windshieldGeom, glassMaterial);
      windshield.position.set(0, 2.5, -4);
      windshield.rotation.x = -0.35; // Realistic windshield angle
      carBodyGroup.add(windshield);

      // Rear window
      const rearWindowGeom = new THREE.BoxGeometry(4, 0.05, 2, 32, 1, 32);
      const rearWindow = new THREE.Mesh(rearWindowGeom, glassMaterial);
      rearWindow.position.set(0, 2.5, 3.2);
      rearWindow.rotation.x = 0.3;
      carBodyGroup.add(rearWindow);

      // Side windows - driver and passenger
      const sideWindowGeom = new THREE.BoxGeometry(0.05, 0.9, 3.2, 1, 16, 32);
      [-2.2, 2.2].forEach(xPos => {
        const window = new THREE.Mesh(sideWindowGeom, glassMaterial);
        window.position.set(xPos, 2.2, -1);
        carBodyGroup.add(window);
      });

      // FRONT END
      // Infiniti signature grille - distinctive double-arch
      const grilleGeom = new THREE.BoxGeometry(2.8, 0.8, 0.15, 32, 32, 4);
      const grille = new THREE.Mesh(grilleGeom, grilleMaterial);
      grille.position.set(0, 0.4, -9.2);
      grille.castShadow = true;
      carBodyGroup.add(grille);

      // Grille mesh pattern
      for (let i = 0; i < 12; i++) {
        const barGeom = new THREE.BoxGeometry(0.08, 0.7, 0.1);
        const bar = new THREE.Mesh(barGeom, chromeMaterial);
        bar.position.set(-1.3 + i * 0.24, 0.4, -9.25);
        carBodyGroup.add(bar);
      }

      // HID Headlights - boomerang shaped (G37 signature)
      const headlightGeom = new THREE.BoxGeometry(1.2, 0.5, 0.3, 16, 16, 8);
      const headlightMaterial = new THREE.MeshStandardMaterial({
        color: 0xaad4ff,
        metalness: 0.4,
        roughness: 0.05,
        emissive: 0x6699ff,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.95,
      });

      [-1.8, 1.8].forEach(xPos => {
        const headlight = new THREE.Mesh(headlightGeom, headlightMaterial);
        headlight.position.set(xPos, 0.7, -9.15);
        carBodyGroup.add(headlight);
      });

      // LED Tail lights - G37 distinctive C-shape
      const tailLightGeom = new THREE.BoxGeometry(0.9, 0.8, 0.2, 16, 16, 4);
      const tailLightMaterial = new THREE.MeshStandardMaterial({
        color: 0xff2200,
        metalness: 0.3,
        roughness: 0.1,
        emissive: 0xff0000,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.95,
      });

      [-1.8, 1.8].forEach(xPos => {
        const tailLight = new THREE.Mesh(tailLightGeom, tailLightMaterial);
        tailLight.position.set(xPos, 1, 8.85);
        carBodyGroup.add(tailLight);
      });

      // WHEELS & TIRES - 18" Sport Package
      const wheelPositions = [
        { x: -2.2, z: -5.5, name: 'fl' },
        { x: 2.2, z: -5.5, name: 'fr' },
        { x: -2.2, z: 5.5, name: 'rl' },
        { x: 2.2, z: 5.5, name: 'rr' },
      ];

      wheelPositions.forEach(pos => {
        // Tire - 225/50R18
        const tireGeometry = new THREE.TorusGeometry(1.15, 0.35, 24, 48);
        const tire = new THREE.Mesh(tireGeometry, tireMaterial);
        tire.rotation.y = Math.PI / 2;
        tire.position.set(pos.x, -0.8, pos.z);
        carBodyGroup.add(tire);

        // Wheel rim - 18" forged aluminum
        const rimGeometry = new THREE.CylinderGeometry(0.85, 0.85, 0.4, 64);
        const rim = new THREE.Mesh(rimGeometry, chromeMaterial);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(pos.x, -0.8, pos.z);
        carBodyGroup.add(rim);

        // 10-spoke design (G37 Sport)
        for (let i = 0; i < 10; i++) {
          const spokeGeometry = new THREE.BoxGeometry(0.08, 0.7, 0.12, 8, 16, 4);
          const spoke = new THREE.Mesh(spokeGeometry, chromeMaterial);
          spoke.rotation.z = Math.PI / 2;
          spoke.position.set(pos.x, -0.8, pos.z);
          spoke.rotation.y = (i * Math.PI * 2) / 10;
          carBodyGroup.add(spoke);
        }

        // Brake calipers - Sport package
        const caliperGeom = new THREE.BoxGeometry(0.3, 0.15, 0.5);
        const caliperMat = new THREE.MeshStandardMaterial({
          color: 0xff1a1a,
          metalness: 0.8,
          roughness: 0.3,
        });
        const caliper = new THREE.Mesh(caliperGeom, caliperMat);
        caliper.position.set(pos.x > 0 ? pos.x - 0.5 : pos.x + 0.5, -0.8, pos.z + 0.5);
        carBodyGroup.add(caliper);
      });

      // DETAILS
      // Side mirrors - power folding with integrated turn signals
      const mirrorBaseGeom = new THREE.BoxGeometry(0.25, 0.15, 0.3);
      const mirrorGlassGeom = new THREE.BoxGeometry(0.4, 0.6, 0.15);
      [-2.3, 2.3].forEach(xPos => {
        const base = new THREE.Mesh(mirrorBaseGeom, bodyMaterial);
        base.position.set(xPos, 1.8, -3.5);
        carBodyGroup.add(base);
        
        const glass = new THREE.Mesh(mirrorGlassGeom, chromeMaterial);
        glass.position.set(xPos < 0 ? xPos - 0.3 : xPos + 0.3, 1.9, -3.5);
        carBodyGroup.add(glass);
      });

      // Door handles - flush mounted chrome
      const doorHandleGeometry = new THREE.BoxGeometry(0.5, 0.08, 0.12);
      [-2.2, 2.2].forEach(xPos => {
        [{ z: -2.5 }, { z: 2.5 }].forEach(pos => {
          const handle = new THREE.Mesh(doorHandleGeometry, chromeMaterial);
          handle.position.set(xPos, 0.9, pos.z);
          carBodyGroup.add(handle);
        });
      });

      // Dual exhaust tips - 3.5" stainless steel
      const exhaustGeometry = new THREE.CylinderGeometry(0.22, 0.25, 0.6, 32);
      [-0.9, 0.9].forEach(xPos => {
        const exhaust = new THREE.Mesh(exhaustGeometry, chromeMaterial);
        exhaust.rotation.z = Math.PI / 2;
        exhaust.position.set(xPos, -0.6, 9.3);
        carBodyGroup.add(exhaust);
      });

      // Rear deck lid spoiler - subtle sport
      const spoilerGeom = new THREE.BoxGeometry(4, 0.08, 0.4, 32, 4, 8);
      const spoiler = new THREE.Mesh(spoilerGeom, bodyMaterial);
      spoiler.position.set(0, 1.45, 8.6);
      spoiler.rotation.x = -0.1;
      spoiler.castShadow = true;
      carBodyGroup.add(spoiler);

      // Antenna - shark fin style
      const antennaGeometry = new THREE.ConeGeometry(0.15, 0.25, 8);
      const antenna = new THREE.Mesh(antennaGeometry, bodyMaterial);
      antenna.position.set(0, 3.1, 4);
      carBodyGroup.add(antenna);

      scene.add(carBodyGroup);

      // Add scan lines effect
      const scanLines: THREE.Line[] = [];
      for (let i = 0; i < 5; i++) {
        const points = [];
        for (let j = 0; j <= 50; j++) {
          points.push(new THREE.Vector3((j - 25) * 1.5, 0, 0));
        }
        const scanGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const scanMaterial = new THREE.LineBasicMaterial({
          color: 0x00d4ff,
          transparent: true,
          opacity: 0.3,
          blending: THREE.AdditiveBlending,
        });
        const scanLine = new THREE.Line(scanGeometry, scanMaterial);
        scanLine.position.y = -3 + i * 1.5;
        scanLines.push(scanLine);
        scene.add(scanLine);
      }

      // Component meshes - smooth organic shapes
      const componentMeshes = new Map<string, THREE.Mesh>();
      components.forEach((comp) => {
        const pos = comp.position as { x: number; y: number; z: number };
        const scale = comp.scale as { x: number; y: number; z: number };
        
        // Create smooth geometry based on component type
        let geometry: THREE.BufferGeometry;
        const avgScale = (scale.x + scale.y + scale.z) / 3;
        
        // Use different smooth geometries for variety
        if (comp.category === 'Wheels' || comp.category === 'Brakes') {
          geometry = new THREE.TorusGeometry(avgScale * 0.4, avgScale * 0.15, 16, 32);
        } else if (comp.category === 'Engine' || comp.category === 'Electrical') {
          geometry = new THREE.SphereGeometry(avgScale * 0.5, 32, 24);
        } else if (comp.category === 'Exhaust') {
          geometry = new THREE.CapsuleGeometry(avgScale * 0.2, avgScale * 0.8, 16, 32);
        } else if (comp.category === 'Lighting') {
          geometry = new THREE.SphereGeometry(avgScale * 0.4, 32, 24);
          geometry.scale(scale.x / avgScale, scale.y / avgScale, scale.z / avgScale);
        } else {
          // Default to smooth capsule/ellipsoid
          geometry = new THREE.SphereGeometry(1, 32, 24);
        }
        
        const material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(comp.color || "#00d4ff"),
          metalness: 0.85,
          roughness: 0.25,
          emissive: new THREE.Color(comp.color || "#00d4ff"),
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0.7,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(pos.x, pos.y, pos.z);
        
        // Scale for non-scaled geometries
        if (comp.category !== 'Lighting') {
          mesh.scale.set(scale.x / 2, scale.y / 2, scale.z / 2);
        }
        
        // Rotate wheels/torus shapes appropriately
        if (comp.category === 'Wheels' || comp.category === 'Brakes') {
          mesh.rotation.y = Math.PI / 2;
        }
        
        mesh.userData.component = comp;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        scene.add(mesh);
        componentMeshes.set(comp.id, mesh);
      });

      sceneRef.current = {
        scene,
        camera,
        renderer,
        components: componentMeshes,
        raycaster: new THREE.Raycaster(),
        mouse: new THREE.Vector2(),
        carBodyGroup,
        particles,
        scanLines,
      };

      // Animation loop
      let animationId: number;
      let time = 0;
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        time += 0.01;

        TWEEN.update();

        // Animate particles
        const positions = particles.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 1] += Math.sin(time + positions[i]) * 0.01;
          if (positions[i + 1] > 40) positions[i + 1] = -5;
        }
        particles.geometry.attributes.position.needsUpdate = true;
        particles.rotation.y = time * 0.05;

        // Animate scan lines
        scanLines.forEach((line, index) => {
          line.position.z = Math.sin(time * 2 + index) * 15;
          const material = line.material as THREE.LineBasicMaterial;
          material.opacity = 0.2 + Math.sin(time * 3 + index) * 0.1;
        });

        // Auto rotate
        if (autoRotateRef.current) {
          camera.position.x = Math.cos(time * 0.15) * 40;
          camera.position.z = Math.sin(time * 0.15) * 40;
          camera.lookAt(0, 0, 0);
        }

        // Pulse component emissive
        componentMeshes.forEach((mesh) => {
          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.emissiveIntensity = 0.6 + Math.sin(time * 2) * 0.2;
          }
        });

        renderer.render(scene, camera);
      };
      animate();

      const handleResize = () => {
        if (!canvasRef.current) return;
        camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        renderer.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });
      };
    } catch (error) {
      console.error('WebGL Error:', error);
      setWebglError('Unable to initialize 3D rendering. Your browser may not support WebGL.');
    }
  }, []); // Empty dependency array - run once

  // Click and hover handlers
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
        setAutoRotate(false);

        const pos = component.position as { x: number; y: number; z: number };
        const camera = sceneRef.current.camera;
        const targetPosition = {
          x: pos.x + 12,
          y: pos.y + 7,
          z: pos.z + 12
        };

        new TWEEN.Tween(camera.position)
          .to(targetPosition, 1500)
          .easing(TWEEN.Easing.Cubic.InOut)
          .onUpdate(() => {
            camera.lookAt(pos.x, pos.y, pos.z);
          })
          .start();

        // Pulse effect on click
        if (clickedMesh.material instanceof THREE.MeshStandardMaterial) {
          new TWEEN.Tween({ intensity: clickedMesh.material.emissiveIntensity })
            .to({ intensity: 2 }, 300)
            .easing(TWEEN.Easing.Quadratic.Out)
            .onUpdate(({ intensity }) => {
              if (clickedMesh.material instanceof THREE.MeshStandardMaterial) {
                clickedMesh.material.emissiveIntensity = intensity;
              }
            })
            .yoyo(true)
            .repeat(2)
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
        
        if (hoveredMesh.material instanceof THREE.MeshStandardMaterial) {
          hoveredMesh.material.emissiveIntensity = 1.5;
        }
      } else {
        setHoveredComponent(null);
        canvasRef.current.style.cursor = 'default';
        
        meshes.forEach(mesh => {
          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.emissiveIntensity = 0.6;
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
        .to({ x: 40, y: 20, z: 40 }, 1200)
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

  const categories = Array.from(new Set(components.map(c => c.category)));

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 p-6 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Bot className="h-10 w-10 text-purple-500" />
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                  3D Car Hologram
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
                  Interactive holographic visualization powered by EVO AI
                </p>
              </div>
            </div>
          </div>

          {vehicles.length > 0 && (
            <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
              <SelectTrigger className="w-[280px] border-primary/30" data-testid="select-vehicle">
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
      </div>

      {selectedVehicle && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-purple-500/5 hover-elevate">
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
        <Card className="lg:col-span-2 border-primary/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5" />
          <CardHeader className="gap-1 space-y-0 pb-3 relative z-10">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Move3d className="h-5 w-5 text-primary" />
                Interactive Infiniti Hologram
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setAutoRotate(!autoRotate)}
                  className="hover-elevate border-primary/30"
                  data-testid="button-auto-rotate"
                >
                  <RotateCcw className={`h-4 w-4 ${autoRotate ? 'animate-spin' : ''}`} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleReset}
                  className="hover-elevate border-primary/30"
                  data-testid="button-reset-view"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardDescription className="flex items-center gap-2">
              {hoveredComponent ? (
                <>
                  <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                  Click to zoom and analyze
                </>
              ) : (
                'Hover over glowing components'
              )}
              <span className="text-muted-foreground/60">•</span>
              {autoRotate ? 'Auto-rotating' : 'Manual view'}
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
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
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 border-primary/30 bg-black shadow-2xl shadow-primary/20">
                <canvas
                  ref={canvasRef}
                  className="h-full w-full"
                  data-testid="canvas-3d-hologram"
                />
                <div className="absolute top-4 left-4 flex gap-2 flex-wrap max-w-[50%]">
                  {categories.slice(0, 5).map((category) => (
                    <Badge key={category} variant="outline" className="backdrop-blur-md bg-background/40 border-primary/40 text-xs hover-elevate">
                      <Layers className="h-2.5 w-2.5 mr-1" />
                      {category}
                    </Badge>
                  ))}
                  {categories.length > 5 && (
                    <Badge variant="outline" className="backdrop-blur-md bg-background/40 border-primary/40 text-xs">
                      +{categories.length - 5}
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-4 right-4">
                  <Badge className="backdrop-blur-md bg-primary/30 border-primary/50 text-primary-foreground shadow-lg shadow-primary/30 animate-pulse">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Click to Zoom In
                  </Badge>
                </div>
                {hoveredComponent && (
                  <div className="absolute top-4 right-4">
                    <Badge className="backdrop-blur-md bg-purple-500/80 text-white shadow-lg shadow-purple-500/50 animate-pulse">
                      <Cpu className="h-3 w-3 mr-1 animate-spin" />
                      {components.find(c => c.id === hoveredComponent)?.componentName}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Component Details */}
        <Card className="border-primary/20 bg-gradient-to-br from-purple-500/5 to-background hover-elevate">
          <CardHeader className="gap-1 space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-purple-500" />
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
                      className="h-4 w-4 rounded-full border-2 border-primary/50 animate-pulse shadow-lg"
                      style={{ 
                        backgroundColor: selectedComponent.color || "#00d4ff",
                        boxShadow: `0 0 10px ${selectedComponent.color || "#00d4ff"}`
                      }}
                    />
                    <h3 className="font-mono font-semibold text-lg">
                      {selectedComponent.componentName}
                    </h3>
                  </div>
                  <Badge variant="secondary" className="mb-3 border-primary/20">
                    <Cog className="h-3 w-3 mr-1" />
                    {selectedComponent.category}
                  </Badge>
                </div>

                <ScrollArea className="h-[300px] pr-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedComponent.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-primary/20 pt-4">
                    <div className="text-xs font-semibold text-primary mb-2 flex items-center gap-2">
                      <Activity className="h-3 w-3 animate-pulse" />
                      3D POSITION COORDINATES
                    </div>
                    <div className="flex justify-between text-sm font-mono bg-primary/5 p-2 rounded">
                      <span className="text-muted-foreground">X-AXIS:</span>
                      <span className="text-primary font-bold">{(selectedComponent.position as any).x.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-mono bg-primary/5 p-2 rounded">
                      <span className="text-muted-foreground">Y-AXIS:</span>
                      <span className="text-primary font-bold">{(selectedComponent.position as any).y.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-mono bg-primary/5 p-2 rounded">
                      <span className="text-muted-foreground">Z-AXIS:</span>
                      <span className="text-primary font-bold">{(selectedComponent.position as any).z.toFixed(2)}</span>
                    </div>
                  </div>
                </ScrollArea>

                <Button
                  variant="outline"
                  className="w-full hover-elevate border-primary/30"
                  onClick={handleReset}
                  data-testid="button-close-details"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset View
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-r from-primary/20 to-purple-500/20 flex items-center justify-center relative">
                    <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                  </div>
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
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            All Components ({components.length})
          </CardTitle>
          <CardDescription>Complete parts inventory for this Infiniti vehicle</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {components.map((component) => (
              <Button
                key={component.id}
                variant="outline"
                className="h-auto flex-col items-start p-4 hover-elevate border-primary/20 bg-gradient-to-br from-background to-primary/5"
                onClick={() => {
                  setSelectedComponent(component);
                  setAutoRotate(false);
                  
                  if (sceneRef.current) {
                    const pos = component.position as { x: number; y: number; z: number };
                    const camera = sceneRef.current.camera;
                    const targetPosition = {
                      x: pos.x + 12,
                      y: pos.y + 7,
                      z: pos.z + 12
                    };
                    
                    new TWEEN.Tween(camera.position)
                      .to(targetPosition, 1500)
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
                    className="h-3 w-3 rounded-full border border-primary/50 shadow-lg"
                    style={{ 
                      backgroundColor: component.color || "#00d4ff",
                      boxShadow: `0 0 6px ${component.color || "#00d4ff"}`
                    }}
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
