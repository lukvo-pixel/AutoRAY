import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Layers, Car } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import type { Vehicle } from "@shared/schema";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useLocation } from "wouter";

type WireframeColor = "white" | "blue" | "red" | "black";
type BackgroundTheme = "void" | "neon" | "cyberpunk" | "matrix" | "sunset";
type CameraAngle = "front" | "side" | "rear";

const CAMERA_POSITIONS = {
  front: { x: 1.3, y: 1.0, z: 2.5 },
  side: { x: 3.0, y: 1.0, z: 0 },
  rear: { x: -1.3, y: 1.0, z: -2.5 }
};

export default function CarHologramPage() {
  const { t } = useTranslation();
  const [location] = useLocation();
  
  // Fetch user's vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });
  
  // Read car parameter from URL
  const urlParams = new URLSearchParams(window.location.search);
  const carParam = urlParams.get('car');
  
  const [searchQuery, setSearchQuery] = useState(carParam || "2012 Infiniti G37 Sedan");
  const [hasAutoSearched, setHasAutoSearched] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  
  // Function to generate search query from vehicle
  function getVehicleSearchQuery(vehicle: Vehicle): string {
    return `${vehicle.year || ""} ${vehicle.make || ""} ${vehicle.model || ""}`.trim();
  }
  
  // Handle vehicle selection
  function handleVehicleSelect(vehicleId: string) {
    setSelectedVehicleId(vehicleId);
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (vehicle) {
      const query = getVehicleSearchQuery(vehicle);
      setSearchQuery(query);
      requestModel(query);
    }
  }
  const [status, setStatus] = useState("idle");
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [parts, setParts] = useState<string[]>([]);
  const [visibleParts, setVisibleParts] = useState<Set<string>>(new Set());
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [wireframeColor, setWireframeColor] = useState<WireframeColor>("black");
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    return (localStorage.getItem("hologram-background") as BackgroundTheme) || "void";
  });
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("front");
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const edgeLinesRef = useRef<THREE.LineSegments[]>([]);
  const wheelEdgeLinesRef = useRef<THREE.LineSegments[]>([]);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    model: THREE.Group | null;
  } | null>(null);

  function normalizeQuery(q: string): string {
    return q.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/_+/g, "_");
  }

  function getWireframeColorHex(color: WireframeColor): number {
    switch (color) {
      case "blue":
        return 0x00d4ff; // Electric cyan
      case "red":
        return 0xff0055; // Neon pink/red
      case "black":
        return 0x000000; // Black
      case "white":
      default:
        return 0xffffff; // White
    }
  }

  function updateWireframeColors(color: WireframeColor) {
    const colorHex = getWireframeColorHex(color);
    
    // Update body edge lines only (wheels stay black)
    edgeLinesRef.current.forEach((lineSegments) => {
      if (lineSegments.material instanceof THREE.LineBasicMaterial) {
        lineSegments.material.color.setHex(colorHex);
      }
    });
  }

  function getBackgroundClasses(theme: BackgroundTheme): string {
    switch (theme) {
      case "neon":
        return "bg-gradient-to-br from-pink-950 via-purple-950 to-cyan-950";
      case "cyberpunk":
        return "bg-gradient-to-br from-purple-900 via-pink-900 to-blue-900";
      case "matrix":
        return "bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950";
      case "sunset":
        return "bg-gradient-to-br from-orange-950 via-red-950 to-purple-950";
      case "void":
      default:
        return "bg-black";
    }
  }

  function getSceneBackgroundColor(theme: BackgroundTheme): number {
    switch (theme) {
      case "neon":
        return 0x1a0a2e; // Deep purple-pink
      case "cyberpunk":
        return 0x2a1a3e; // Rich purple
      case "matrix":
        return 0x0a1a0a; // Deep green
      case "sunset":
        return 0x2a0f0a; // Deep orange-red
      case "void":
      default:
        return 0x000000; // Pure black
    }
  }

  function changeBackgroundTheme(theme: BackgroundTheme) {
    setBackgroundTheme(theme);
    localStorage.setItem("hologram-background", theme);
    
    // Update Three.js scene background if available
    if (sceneRef.current) {
      sceneRef.current.scene.background = new THREE.Color(getSceneBackgroundColor(theme));
    }
  }

  function changeCameraAngle(angle: CameraAngle) {
    setCameraAngle(angle);
    
    if (!sceneRef.current) return;
    
    const { camera, controls } = sceneRef.current;
    const targetPos = CAMERA_POSITIONS[angle];
    
    // Smoothly animate camera to new position
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z);
    const startTime = Date.now();
    const duration = 800; // ms
    
    function animateCamera() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease in-out function
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      camera.position.lerpVectors(startPos, endPos, eased);
      camera.lookAt(0, 0, 0);
      controls.update();
      
      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      }
    }
    
    animateCamera();
  }

  async function requestModel(query: string) {
    setStatus("requesting...");
    try {
      const res = await fetch("/api/hologram/request-model", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (res.status === 200 && data.status === "ready") {
        setCurrentSlug(data.slug);
        loadModelBySlug(data.slug, data.url, data.parts || []);
        setStatus("ready");
        return;
      }

      if (res.status === 202) {
        setCurrentSlug(data.slug);
        setStatus("queued");
        pollStatus(data.slug);
        return;
      }

      setStatus("error");
      console.error(data);
    } catch (error) {
      console.error("Error requesting model:", error);
      setStatus("error");
    }
  }

  async function pollStatus(slug: string) {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/hologram/status/${encodeURIComponent(slug)}`, {
          credentials: "include",
        });

        if (res.status === 404) {
          setStatus("not found");
          clearInterval(interval);
          return;
        }

        const data = await res.json();

        if (data.status === "ready" && data.url) {
          clearInterval(interval);
          setStatus("loading model");
          loadModelBySlug(slug, data.url, data.parts || []);
        } else if (data.status === "failed") {
          clearInterval(interval);
          setStatus("failed");
        } else {
          setStatus("generating...");
        }
      } catch (error) {
        console.error("Error polling status:", error);
        clearInterval(interval);
        setStatus("error");
      }
    }, 1500);
  }

  function createHologramMaterial() {
    // Glowy transparent white hologram with filled surface
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.3,
      roughness: 0.3,
      transparent: true,
      opacity: 0.4,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide,
      wireframe: false,
    });
  }

  function createWheelMaterial() {
    // Black material for wheels with filled surface
    return new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.4,
      roughness: 0.4,
      transparent: true,
      opacity: 0.7,
      emissive: 0x000000,
      emissiveIntensity: 0.2,
      side: THREE.DoubleSide,
      wireframe: false,
    });
  }

  function disposeMaterial(material: THREE.Material) {
    // Recursively dispose textures from material properties
    function disposeValue(value: any) {
      if (value instanceof THREE.Texture) {
        value.dispose();
      } else if (Array.isArray(value)) {
        value.forEach(item => disposeValue(item));
      } else if (value && typeof value === 'object') {
        // Recurse into nested objects (e.g., ShaderMaterial uniforms)
        Object.values(value).forEach(nestedValue => disposeValue(nestedValue));
      }
    }
    
    // Iterate through all material properties
    Object.values(material).forEach(value => disposeValue(value));
    
    material.dispose();
  }

  function disposeObject(object: THREE.Object3D) {
    if ((object as THREE.Mesh).isMesh) {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(mat => disposeMaterial(mat));
        } else {
          disposeMaterial(mesh.material);
        }
      }
    }
  }

  async function loadModelBySlug(slug: string, url: string, modelParts: string[]) {
    console.log("🔵 loadModelBySlug called:", { slug, url, modelParts });
    
    // Always update parts state, even if WebGL isn't available
    setParts(modelParts);
    setVisibleParts(new Set(modelParts));
    
    if (!sceneRef.current) {
      console.error("❌ sceneRef.current is null! WebGL not available, but parts UI will still show.");
      setStatus("ready (no 3D preview)");
      return;
    }

    const { scene, model: currentModel } = sceneRef.current;

    if (currentModel) {
      console.log("🗑️ Removing old model");
      scene.remove(currentModel);
      currentModel.traverse(disposeObject);
      sceneRef.current.model = null;
    }

    // Clear edge lines references
    edgeLinesRef.current = [];
    wheelEdgeLinesRef.current = [];

    setStatus("loading " + slug);
    const loader = new GLTFLoader();
    console.log("📦 Starting GLTFLoader for:", url);

    loader.load(
      url,
      (gltf) => {
        console.log("✅ Model loaded successfully!", gltf);
        if (!sceneRef.current) return;

        const model = gltf.scene;
        console.log("📐 Model scene:", model);
        
        // First pass: collect meshes and determine bounding box
        const meshes: THREE.Mesh[] = [];
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            meshes.push(obj as THREE.Mesh);
          }
        });
        
        // Calculate model bounding box to find wheels (at bottom corners)
        const modelBox = new THREE.Box3().setFromObject(model);
        const modelCenter = new THREE.Vector3();
        modelBox.getCenter(modelCenter);
        const modelSize = new THREE.Vector3();
        modelBox.getSize(modelSize);
        
        // Second pass: apply materials and categorize parts
        meshes.forEach((mesh) => {
          console.log("🎨 Processing mesh:", mesh.name);
          
          // Get mesh world position
          const meshBox = new THREE.Box3().setFromObject(mesh);
          const meshCenter = new THREE.Vector3();
          meshBox.getCenter(meshCenter);
          const meshSize = new THREE.Vector3();
          meshBox.getSize(meshSize);
          
          // Detect wheels: meshes at bottom third of model AND at corners (high X or Z distance from center)
          const isAtBottom = meshCenter.y < (modelBox.min.y + modelSize.y * 0.4);
          const distFromCenterXZ = Math.sqrt(
            Math.pow(meshCenter.x - modelCenter.x, 2) + 
            Math.pow(meshCenter.z - modelCenter.z, 2)
          );
          const isAtCorner = distFromCenterXZ > (Math.max(modelSize.x, modelSize.z) * 0.3);
          const isWheel = isAtBottom && isAtCorner;
          
          // Categorize mesh into parts based on position and name
          const categories: string[] = [];
          const meshName = (mesh.name || "").toLowerCase();
          
          // Wheels detection
          if (isWheel || meshName.includes("wheel") || meshName.includes("tire") || meshName.includes("rim")) {
            categories.push("Wheels");
          }
          
          // Engine/Interior detection (center, mid-height)
          const isInterior = !isWheel && Math.abs(meshCenter.y - modelCenter.y) < modelSize.y * 0.3 && 
                            distFromCenterXZ < Math.max(modelSize.x, modelSize.z) * 0.4;
          if (isInterior || meshName.includes("engine") || meshName.includes("motor") || 
              meshName.includes("seat") || meshName.includes("dashboard") || meshName.includes("interior")) {
            categories.push("Interior");
            if (meshName.includes("engine") || meshName.includes("motor")) {
              categories.push("Engine");
            }
          }
          
          // Chassis detection (bottom structures)
          if (isAtBottom && !isWheel || meshName.includes("chassis") || meshName.includes("frame") || 
              meshName.includes("suspension") || meshName.includes("axle")) {
            categories.push("Chassis");
          }
          
          // Lighting detection
          if (meshName.includes("light") || meshName.includes("lamp") || meshName.includes("headlight") || 
              meshName.includes("taillight") || meshName.includes("indicator")) {
            categories.push("Lighting");
          }
          
          // Exterior (body panels, default for most meshes)
          if (categories.length === 0 || meshName.includes("body") || meshName.includes("door") || 
              meshName.includes("hood") || meshName.includes("roof") || meshName.includes("fender") || 
              meshName.includes("bumper") || meshName.includes("panel")) {
            categories.push("Exterior");
          }
          
          // Store categories in mesh userData for later reference
          mesh.userData.partCategories = categories;
          
          console.log("  Position:", meshCenter, "isWheel:", isWheel, "categories:", categories);
          
          // Dispose old material before replacing
          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach(mat => disposeMaterial(mat));
            } else {
              disposeMaterial(mesh.material);
            }
          }
          
          // Apply different materials for wheels vs body
          mesh.material = isWheel ? createWheelMaterial() : createHologramMaterial();
          
          // Add bold edge lines
          const edges = new THREE.EdgesGeometry(mesh.geometry);
          const lineColor = isWheel 
            ? 0x000000  // Black edges for wheels
            : getWireframeColorHex(wireframeColor);
          const lineMaterial = new THREE.LineBasicMaterial({ 
            color: lineColor, 
            linewidth: 2,
            transparent: true,
            opacity: 0.9
          });
          const lineSegments = new THREE.LineSegments(edges, lineMaterial);
          mesh.add(lineSegments);
          
          // Store edge lines for color updates (only body, not wheels)
          if (!isWheel) {
            edgeLinesRef.current.push(lineSegments);
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const max = Math.max(size.x, size.y, size.z);
        console.log("📏 Model size:", size, "max:", max);
        
        if (max > 0) {
          const scale = 3 / max;
          model.scale.setScalar(scale);
          console.log("🔍 Scaled to:", scale);
        }

        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.sub(center);
        console.log("📍 Centered at:", model.position);

        sceneRef.current.scene.add(model);
        sceneRef.current.model = model;
        console.log("🎉 Model added to scene!");

        setStatus("ready");
      },
      (progress) => {
        console.log("⏳ Loading progress:", (progress.loaded / progress.total * 100).toFixed(0) + "%");
      },
      (error) => {
        console.error("❌ Error loading model:", error);
        setStatus("error loading model");
      }
    );
  }

  function togglePart(partName: string) {
    const newVisible = new Set(visibleParts);
    const isVisible = newVisible.has(partName);

    // Update visibility state for UI (works even without WebGL)
    if (isVisible) {
      newVisible.delete(partName);
    } else {
      newVisible.add(partName);
    }
    setVisibleParts(newVisible);

    // If WebGL is available, also toggle 3D model visibility
    if (sceneRef.current?.model) {
      sceneRef.current.model.traverse((node) => {
        if ((node as THREE.Mesh).isMesh) {
          const mesh = node as THREE.Mesh;
          const categories = mesh.userData.partCategories as string[] | undefined;
          
          if (categories && categories.includes(partName)) {
            mesh.visible = !isVisible;
            
            // Also toggle visibility of edge lines (children of the mesh)
            mesh.children.forEach((child) => {
              if (child instanceof THREE.LineSegments) {
                child.visible = !isVisible;
              }
            });
          }
        }
      });
    }
  }

  // Update wireframe colors when selection changes
  useEffect(() => {
    updateWireframeColors(wireframeColor);
  }, [wireframeColor]);

  // Auto-search when car parameter is present in URL
  useEffect(() => {
    if (carParam && !hasAutoSearched) {
      setHasAutoSearched(true);
      // Small delay to ensure the scene is initialized
      setTimeout(() => {
        requestModel(carParam);
      }, 500);
    }
  }, [carParam, hasAutoSearched]);

  useEffect(() => {
    if (!canvasContainerRef.current) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        console.error('WebGL not supported');
        setWebGLSupported(false);
        canvasContainerRef.current.innerHTML = '<div class="flex items-center justify-center h-full text-muted-foreground">WebGL is not supported in your browser</div>';
        return;
      }
    } catch (e) {
      console.error('WebGL check failed:', e);
      setWebGLSupported(false);
      canvasContainerRef.current.innerHTML = '<div class="flex items-center justify-center h-full text-muted-foreground">WebGL initialization failed</div>';
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(getSceneBackgroundColor(backgroundTheme));

    const camera = new THREE.PerspectiveCamera(
      50,
      canvasContainerRef.current.clientWidth / canvasContainerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(1.3, 1.0, 2.5);

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(canvasContainerRef.current.clientWidth, canvasContainerRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      canvasContainerRef.current.appendChild(renderer.domElement);
    } catch (error) {
      console.error('Failed to create WebGL renderer:', error);
      canvasContainerRef.current.innerHTML = '<div class="flex items-center justify-center h-full text-muted-foreground p-4">Failed to initialize 3D renderer. Please try refreshing the page.</div>';
      return;
    }

    // Professional studio lighting setup
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    
    // Key light (main)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(8, 10, 5);
    scene.add(keyLight);
    
    // Fill light (soften shadows)
    const fillLight = new THREE.DirectionalLight(0xaaccff, 0.6);
    fillLight.position.set(-8, 5, -5);
    scene.add(fillLight);
    
    // Rim light (highlight edges)
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
    rimLight.position.set(0, -5, -10);
    scene.add(rimLight);
    
    // Add holographic platform grid
    const gridHelper = new THREE.GridHelper(8, 20, 0x444444, 0x222222);
    gridHelper.position.y = -1;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    scene.add(gridHelper);
    
    // Add circular platform glow
    const platformGeometry = new THREE.CircleGeometry(3, 64);
    const platformMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.rotation.x = -Math.PI / 2;
    platform.position.y = -0.99;
    scene.add(platform);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 2;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2;

    sceneRef.current = { scene, camera, renderer, controls, model: null };

    function animate() {
      animationFrameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    const handleResize = () => {
      if (!canvasContainerRef.current || !sceneRef.current) return;
      const width = canvasContainerRef.current.clientWidth;
      const height = canvasContainerRef.current.clientHeight;
      sceneRef.current.camera.aspect = width / height;
      sceneRef.current.camera.updateProjectionMatrix();
      sceneRef.current.renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      // Cancel animation frame
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      window.removeEventListener("resize", handleResize);
      
      if (sceneRef.current) {
        // Dispose current model
        if (sceneRef.current.model) {
          sceneRef.current.model.traverse(disposeObject);
        }
        
        sceneRef.current.controls.dispose();
        sceneRef.current.renderer.dispose();
        sceneRef.current = null;
      }
    };
  }, []);

  return (
    <div className={`min-h-screen ${getBackgroundClasses(backgroundTheme)} p-6 transition-colors duration-500`}>
      <div className="max-w-7xl mx-auto space-y-4">
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Layers className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  {t("hologram.title", "3D Hologram Viewer")}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {t("hologram.subtitle", "Search and visualize any vehicle in 3D holographic detail")}
                </p>
              </div>
            </div>

            {/* Vehicle Selector - Show only if user has 2+ vehicles */}
            {vehicles.length >= 2 && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <Car className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">My Vehicles:</span>
                <Select value={selectedVehicleId || ""} onValueChange={handleVehicleSelect}>
                  <SelectTrigger className="flex-1" data-testid="select-my-vehicle">
                    <SelectValue placeholder="Select your vehicle to view in 3D" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem 
                        key={vehicle.id} 
                        value={vehicle.id}
                        data-testid={`option-vehicle-${vehicle.id}`}
                      >
                        {vehicle.year} {vehicle.make} {vehicle.model} 
                        {vehicle.nickname ? ` (${vehicle.nickname})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("hologram.searchPlaceholder", "Search car (e.g., 2012 Infiniti G37 Sedan)")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    requestModel(searchQuery);
                  }
                }}
                className="flex-1"
                data-testid="input-hologram-search"
              />
              <Button
                onClick={() => requestModel(searchQuery)}
                disabled={!searchQuery.trim() || status === "generating..." || status === "queued"}
                data-testid="button-search-hologram"
              >
                {status === "generating..." || status === "queued" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">Quick Options</span>
                <div className="h-px flex-1 bg-primary/20" />
              </div>
              
              {/* Scrollable container */}
              <div className="max-h-48 overflow-y-auto pr-2 space-y-3 scrollbar-thin">
                {/* Acura Models */}
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground font-medium">Acura</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Acura ILX");
                        requestModel("Acura ILX");
                      }}
                      className="text-xs"
                      data-testid="button-preset-ilx"
                    >
                      ILX
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Acura TLX");
                        requestModel("Acura TLX");
                      }}
                      className="text-xs"
                      data-testid="button-preset-tlx"
                    >
                      TLX
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Acura RLX");
                        requestModel("Acura RLX");
                      }}
                      className="text-xs"
                      data-testid="button-preset-rlx"
                    >
                      RLX
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Acura MDX");
                        requestModel("Acura MDX");
                      }}
                      className="text-xs"
                      data-testid="button-preset-mdx"
                    >
                      MDX
                    </Button>
                  </div>
                </div>

                {/* Toyota Models */}
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground font-medium">Toyota</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("2021 Toyota Corolla");
                        requestModel("2021 Toyota Corolla");
                      }}
                      className="text-xs"
                      data-testid="button-preset-corolla"
                    >
                      Corolla
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Toyota Prius");
                        requestModel("Toyota Prius");
                      }}
                      className="text-xs"
                      data-testid="button-preset-prius"
                    >
                      Prius
                    </Button>
                  </div>
                </div>

                {/* Infiniti Models */}
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground font-medium">Infiniti</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("2012 Infiniti G37 Sedan");
                        requestModel("2012 Infiniti G37 Sedan");
                      }}
                      className="text-xs"
                      data-testid="button-preset-g37"
                    >
                      G37 Sedan
                    </Button>
                  </div>
                </div>

                {/* Performance/Sports */}
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground font-medium">Performance</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Ferrari SF90");
                        requestModel("Ferrari SF90");
                      }}
                      className="text-xs"
                      data-testid="button-preset-ferrari"
                    >
                      Ferrari SF90
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Lamborghini Huracan");
                        requestModel("Lamborghini Huracan");
                      }}
                      className="text-xs"
                      data-testid="button-preset-lamborghini"
                    >
                      Lamborghini
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Porsche 911");
                        requestModel("Porsche 911");
                      }}
                      className="text-xs"
                      data-testid="button-preset-porsche"
                    >
                      Porsche 911
                    </Button>
                  </div>
                </div>

                {/* Trucks */}
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground font-medium">Trucks</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Ford F-150");
                        requestModel("Ford F-150");
                      }}
                      className="text-xs"
                      data-testid="button-preset-f150"
                    >
                      F-150
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("Chevrolet Silverado");
                        requestModel("Chevrolet Silverado");
                      }}
                      className="text-xs"
                      data-testid="button-preset-silverado"
                    >
                      Silverado
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Quick Links:</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open("/g37-hologram.html", "_blank")}
                className="text-xs text-primary"
                data-testid="button-infinite-g37"
              >
                ∞ Infinite G37
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open("/ferrari-hologram.html", "_blank")}
                className="text-xs text-destructive"
                data-testid="button-infinite-ferrari"
              >
                ∞ Infinite Ferrari SF90
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open("/corolla-hologram.html", "_blank")}
                className="text-xs text-green-500"
                data-testid="button-infinite-corolla"
              >
                ∞ Infinite Corolla
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              {t("hologram.status", "Status")}: <span className="text-primary font-medium">{status}</span>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1 space-y-4">
            {/* Background Theme Selection */}
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm glass">
              <div className="p-4 space-y-3">
                <h3 className="font-semibold text-sm text-primary">
                  Background
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={backgroundTheme === "void" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeBackgroundTheme("void")}
                    className="flex-col h-auto py-2"
                    data-testid="button-bg-void"
                  >
                    <div className="h-4 w-4 rounded-full bg-black border border-white mb-1" />
                    <span className="text-xs">Void</span>
                  </Button>
                  <Button
                    variant={backgroundTheme === "neon" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeBackgroundTheme("neon")}
                    className="flex-col h-auto py-2"
                    data-testid="button-bg-neon"
                  >
                    <div className="h-4 w-4 rounded-full bg-gradient-to-br from-pink-600 via-purple-600 to-cyan-600 mb-1" />
                    <span className="text-xs">Neon</span>
                  </Button>
                  <Button
                    variant={backgroundTheme === "cyberpunk" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeBackgroundTheme("cyberpunk")}
                    className="flex-col h-auto py-2"
                    data-testid="button-bg-cyberpunk"
                  >
                    <div className="h-4 w-4 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 mb-1" />
                    <span className="text-xs">Cyber</span>
                  </Button>
                  <Button
                    variant={backgroundTheme === "matrix" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeBackgroundTheme("matrix")}
                    className="flex-col h-auto py-2"
                    data-testid="button-bg-matrix"
                  >
                    <div className="h-4 w-4 rounded-full bg-gradient-to-br from-green-600 to-emerald-600 mb-1" />
                    <span className="text-xs">Matrix</span>
                  </Button>
                  <Button
                    variant={backgroundTheme === "sunset" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeBackgroundTheme("sunset")}
                    className="flex-col h-auto py-2"
                    data-testid="button-bg-sunset"
                  >
                    <div className="h-4 w-4 rounded-full bg-gradient-to-br from-orange-600 via-red-600 to-purple-600 mb-1" />
                    <span className="text-xs">Sunset</span>
                  </Button>
                </div>
              </div>
            </Card>

            {/* Wireframe Color Selection */}
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm glass">
              <div className="p-4 space-y-3">
                <h3 className="font-semibold text-sm text-primary">
                  {t("hologram.wireframeColor", "Wireframe")}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={wireframeColor === "white" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setWireframeColor("white")}
                    className="flex-col h-auto py-2"
                    data-testid="button-wireframe-white"
                  >
                    <div className="h-4 w-4 rounded-full bg-white border border-gray-300 mb-1" />
                    <span className="text-xs">White</span>
                  </Button>
                  <Button
                    variant={wireframeColor === "black" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setWireframeColor("black")}
                    className="flex-col h-auto py-2"
                    data-testid="button-wireframe-black"
                  >
                    <div className="h-4 w-4 rounded-full bg-black border border-gray-500 mb-1" />
                    <span className="text-xs">Black</span>
                  </Button>
                  <Button
                    variant={wireframeColor === "blue" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setWireframeColor("blue")}
                    className="flex-col h-auto py-2"
                    data-testid="button-wireframe-blue"
                  >
                    <div className="h-4 w-4 rounded-full bg-primary mb-1" />
                    <span className="text-xs">Cyan</span>
                  </Button>
                  <Button
                    variant={wireframeColor === "red" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setWireframeColor("red")}
                    className="flex-col h-auto py-2"
                    data-testid="button-wireframe-red"
                  >
                    <div className="h-4 w-4 rounded-full bg-destructive mb-1" />
                    <span className="text-xs">Pink</span>
                  </Button>
                </div>
              </div>
            </Card>

            {/* Camera Angle Selection */}
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm glass">
              <div className="p-4 space-y-3">
                <h3 className="font-semibold text-sm text-primary">
                  Camera Angle
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={cameraAngle === "front" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeCameraAngle("front")}
                    className="h-auto py-2"
                    data-testid="button-angle-front"
                  >
                    <span className="text-xs">Front</span>
                  </Button>
                  <Button
                    variant={cameraAngle === "side" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeCameraAngle("side")}
                    className="h-auto py-2"
                    data-testid="button-angle-side"
                  >
                    <span className="text-xs">Side</span>
                  </Button>
                  <Button
                    variant={cameraAngle === "rear" ? "default" : "outline"}
                    size="sm"
                    onClick={() => changeCameraAngle("rear")}
                    className="h-auto py-2"
                    data-testid="button-angle-rear"
                  >
                    <span className="text-xs">Rear</span>
                  </Button>
                </div>
              </div>
            </Card>

            {/* Parts Toggle */}
            {parts.length > 0 && (
              <Card className="border-primary/20 bg-card/80 backdrop-blur-sm glass">
                <div className="p-4 space-y-2">
                  <h3 className="font-semibold text-sm text-primary">
                    {t("hologram.parts", "Parts Toggle")}
                  </h3>
                  {parts.map((part) => {
                    const isVisible = visibleParts.has(part);
                    return (
                      <Button
                        key={part}
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePart(part)}
                        className={`w-full justify-start ${!isVisible ? "opacity-40 line-through" : ""}`}
                        data-testid={`button-toggle-part-${part.toLowerCase()}`}
                        data-visible={isVisible ? "true" : "false"}
                      >
                        {part}
                      </Button>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>

          <div className="lg:col-span-3">
            <Card className="border-white/20 bg-black backdrop-blur-sm overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)]">
              <div className="p-2 border-b border-white/10 bg-gradient-to-r from-black via-gray-900 to-black">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-white/50 animate-pulse"></div>
                  <span className="text-xs text-white/60 font-mono">HOLOGRAPHIC PROJECTION ACTIVE</span>
                </div>
              </div>
              <div
                ref={canvasContainerRef}
                className="w-full h-[600px] relative"
                data-testid="hologram-canvas-container"
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
