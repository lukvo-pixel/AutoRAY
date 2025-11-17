import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Layers } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function CarHologramPage() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("2012 Infiniti G37 Sedan");
  const [status, setStatus] = useState("idle");
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [parts, setParts] = useState<string[]>([]);
  const [visibleParts, setVisibleParts] = useState<Set<string>>(new Set());
  const [webGLSupported, setWebGLSupported] = useState(true);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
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
    // Red hologram with transparency
    return new THREE.MeshStandardMaterial({
      color: 0xff0000,
      metalness: 0.2,
      roughness: 0.1,
      transparent: true,
      opacity: 0.4,
      emissive: 0xff0000,
      emissiveIntensity: 0.6,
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
    if (!sceneRef.current) {
      console.error("❌ sceneRef.current is null!");
      return;
    }

    const { scene, model: currentModel } = sceneRef.current;

    if (currentModel) {
      console.log("🗑️ Removing old model");
      scene.remove(currentModel);
      currentModel.traverse(disposeObject);
      sceneRef.current.model = null;
    }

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
        
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            console.log("🎨 Applying hologram material to:", obj.name);
            // Dispose old material before replacing
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(mat => disposeMaterial(mat));
              } else {
                disposeMaterial(mesh.material);
              }
            }
            mesh.material = createHologramMaterial();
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

        setParts(modelParts);
        setVisibleParts(new Set(modelParts));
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
    if (!sceneRef.current?.model) return;

    const newVisible = new Set(visibleParts);
    const isVisible = newVisible.has(partName);

    sceneRef.current.model.traverse((node) => {
      if (!node.name) return;
      if (node.name.toLowerCase().includes(partName.toLowerCase())) {
        node.visible = !isVisible;
      }
    });

    if (isVisible) {
      newVisible.delete(partName);
    } else {
      newVisible.add(partName);
    }

    setVisibleParts(newVisible);
  }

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
    
    // Create animated cyberpunk grid background
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = 1024;
    bgCanvas.height = 1024;
    const bgCtx = bgCanvas.getContext('2d')!;
    
    const drawAnimatedBackground = (time: number) => {
      // Base gradient
      const gradient = bgCtx.createRadialGradient(512, 512, 0, 512, 512, 700);
      gradient.addColorStop(0, '#0a0000');
      gradient.addColorStop(0.5, '#000000');
      gradient.addColorStop(1, '#050000');
      bgCtx.fillStyle = gradient;
      bgCtx.fillRect(0, 0, 1024, 1024);
      
      // Animated grid
      bgCtx.strokeStyle = 'rgba(255, 0, 0, 0.15)';
      bgCtx.lineWidth = 1;
      
      const gridSize = 50;
      const offset = (time * 20) % gridSize;
      
      // Vertical lines
      for (let x = -offset; x < 1024; x += gridSize) {
        const alpha = 0.1 + Math.sin(time + x * 0.01) * 0.05;
        bgCtx.strokeStyle = `rgba(255, 0, 0, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.moveTo(x, 0);
        bgCtx.lineTo(x, 1024);
        bgCtx.stroke();
      }
      
      // Horizontal lines
      for (let y = -offset; y < 1024; y += gridSize) {
        const alpha = 0.1 + Math.sin(time + y * 0.01) * 0.05;
        bgCtx.strokeStyle = `rgba(255, 0, 0, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.moveTo(0, y);
        bgCtx.lineTo(1024, y);
        bgCtx.stroke();
      }
      
      // Scan lines
      const scanY = ((time * 100) % 1024);
      bgCtx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
      bgCtx.lineWidth = 2;
      bgCtx.beginPath();
      bgCtx.moveTo(0, scanY);
      bgCtx.lineTo(1024, scanY);
      bgCtx.stroke();
      
      // Glow particles
      for (let i = 0; i < 8; i++) {
        const x = 512 + Math.sin(time + i * 0.8) * 400;
        const y = 512 + Math.cos(time * 0.7 + i * 0.5) * 400;
        const size = 3 + Math.sin(time * 2 + i) * 2;
        
        bgCtx.fillStyle = 'rgba(255, 0, 0, 0.4)';
        bgCtx.beginPath();
        bgCtx.arc(x, y, size, 0, Math.PI * 2);
        bgCtx.fill();
        
        // Glow effect
        const glowGradient = bgCtx.createRadialGradient(x, y, 0, x, y, size * 4);
        glowGradient.addColorStop(0, 'rgba(255, 0, 0, 0.2)');
        glowGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        bgCtx.fillStyle = glowGradient;
        bgCtx.beginPath();
        bgCtx.arc(x, y, size * 4, 0, Math.PI * 2);
        bgCtx.fill();
      }
      
      bgTexture.needsUpdate = true;
    };
    
    const bgTexture = new THREE.CanvasTexture(bgCanvas);
    scene.background = bgTexture;
    
    let bgAnimationTime = 0;

    const camera = new THREE.PerspectiveCamera(
      50,
      canvasContainerRef.current.clientWidth / canvasContainerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(3, 2, 6);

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

    // Red and white lighting for hologram effect
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    
    const redLight = new THREE.DirectionalLight(0xff0000, 1.2);
    redLight.position.set(5, 10, 7);
    scene.add(redLight);
    
    const whiteLight = new THREE.DirectionalLight(0xffffff, 0.8);
    whiteLight.position.set(-5, 5, -7);
    scene.add(whiteLight);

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
      
      // Update animated background
      bgAnimationTime += 0.01;
      drawAnimatedBackground(bgAnimationTime);
      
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
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-6">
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
                disabled={!webGLSupported || !searchQuery.trim() || status === "generating..." || status === "queued"}
                data-testid="button-search-hologram"
              >
                {status === "generating..." || status === "queued" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              {t("hologram.status", "Status")}: <span className="text-primary font-medium">{status}</span>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1">
            {parts.length > 0 && (
              <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
                <div className="p-4 space-y-2">
                  <h3 className="font-semibold text-sm text-primary">
                    {t("hologram.parts", "Parts Toggle")}
                  </h3>
                  {parts.map((part) => (
                    <Button
                      key={part}
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePart(part)}
                      className={`w-full justify-start ${!visibleParts.has(part) ? "opacity-40" : ""}`}
                      data-testid={`button-toggle-part-${part.toLowerCase()}`}
                    >
                      {part}
                    </Button>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="lg:col-span-3">
            <Card className="border-red-500/30 bg-gradient-to-br from-black via-red-950/20 to-black backdrop-blur-sm overflow-hidden shadow-[0_0_30px_rgba(255,0,0,0.3)]">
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
