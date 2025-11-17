import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { 
  Car, 
  RotateCcw,
  Sparkles,
  Layers,
  Activity
} from "lucide-react";
import type { Vehicle } from "@shared/schema";
import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export default function CarHologramPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const autoRotateRef = useRef(true);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    car: THREE.Group | null;
    ring: THREE.Mesh;
    time: number;
  } | null>(null);
  
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles'],
    enabled: !!user,
  });

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  // Initialize Three.js scene with holographic wireframe shader
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x00111f, 10, 40);
      scene.background = new THREE.Color(0x000000);

      const camera = new THREE.PerspectiveCamera(
        40,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(0, 1.5, 5);

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000);

      // Blue hologram point light
      const holoLight = new THREE.PointLight(0x00eaff, 3, 20);
      holoLight.position.set(0, 3, 3);
      scene.add(holoLight);

      // Ambient light for visibility
      const ambientLight = new THREE.AmbientLight(0x404060, 0.3);
      scene.add(ambientLight);

      // Ground hologram ring
      const ringGeometry = new THREE.RingGeometry(1.2, 1.5, 64);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x00eaff,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.01;
      scene.add(ring);

      // Load car model with hologram shader
      let car: THREE.Group | null = null;
      const loader = new GLTFLoader();
      const carModelUrl = 'https://cdn.poly.pizza/models/unqqkULtRU/model.glb';

      // Hologram shader material
      const createHologramMaterial = () => {
        return new THREE.ShaderMaterial({
          uniforms: {
            time: { value: 0.0 },
            glowColor: { value: new THREE.Color(0x00eaff) }
          },
          transparent: true,
          wireframe: true,
          vertexShader: `
            uniform float time;
            varying float vGlow;
            void main() {
              vec3 pos = position;
              pos.y += sin(time + position.x * 2.0) * 0.02;
              vGlow = position.y * 0.5 + 0.5;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 glowColor;
            varying float vGlow;
            void main() {
              float alpha = 0.7;
              float edge = vGlow * 1.5;
              gl_FragColor = vec4(glowColor * edge, alpha);
            }
          `,
        });
      };

      loader.load(
        carModelUrl,
        (gltf) => {
          car = gltf.scene;
          car.scale.set(1.4, 1.4, 1.4);
          car.position.y = 0;

          // Apply hologram shader to all meshes
          car.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.material = createHologramMaterial();
            }
          });

          scene.add(car);
          if (sceneRef.current) {
            sceneRef.current.car = car;
          }
        },
        undefined,
        (error) => {
          console.error('Error loading car model:', error);
          // Fallback: create simple car shape with hologram shader
          const fallbackGeometry = new THREE.BoxGeometry(2, 0.8, 3);
          const fallbackMesh = new THREE.Mesh(fallbackGeometry, createHologramMaterial());
          fallbackMesh.position.y = 0.4;
          
          car = new THREE.Group();
          car.add(fallbackMesh);
          scene.add(car);
          
          if (sceneRef.current) {
            sceneRef.current.car = car;
          }
        }
      );

      sceneRef.current = {
        scene,
        camera,
        renderer,
        car,
        ring,
        time: 0,
      };

      // Animation loop
      let animationId: number;
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        
        if (sceneRef.current) {
          sceneRef.current.time += 0.016; // ~60fps
          const t = sceneRef.current.time * 1000;

          // Infinite rotation
          if (sceneRef.current.car && autoRotateRef.current) {
            sceneRef.current.car.rotation.y += 0.003;
            
            // Floating hologram effect
            sceneRef.current.car.position.y = Math.sin(t * 0.001) * 0.05;

            // Animate shader uniforms
            sceneRef.current.car.traverse((obj) => {
              if (obj instanceof THREE.Mesh && obj.material instanceof THREE.ShaderMaterial) {
                if (obj.material.uniforms.time) {
                  obj.material.uniforms.time.value = t * 0.002;
                }
              }
            });
          }

          // Animate ring
          sceneRef.current.ring.rotation.z += 0.001;

          renderer.render(scene, camera);
        }
      };

      animate();

      // Handle window resize
      const handleResize = () => {
        if (!canvasRef.current || !sceneRef.current) return;
        
        const width = canvasRef.current.clientWidth;
        const height = canvasRef.current.clientHeight;
        
        sceneRef.current.camera.aspect = width / height;
        sceneRef.current.camera.updateProjectionMatrix();
        sceneRef.current.renderer.setSize(width, height);
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        renderer.dispose();
      };
    } catch (error) {
      console.error('WebGL initialization error:', error);
      setWebglError(t('hologram.webglErrorDesc'));
    }
  }, [t]);

  const handleReset = () => {
    if (sceneRef.current) {
      sceneRef.current.camera.position.set(0, 1.5, 5);
      sceneRef.current.camera.lookAt(0, 0, 0);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
            <Sparkles className="h-10 w-10 text-primary" />
            {t('hologram.title')}
          </h1>
          <p className="text-lg text-muted-foreground">
            {t('hologram.subtitle')}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Main 3D View */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Layers className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>{t('hologram.hologramView')}</CardTitle>
                    <CardDescription>
                      {selectedVehicle 
                        ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`
                        : t('hologram.interactiveHologram')}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant={autoRotate ? "default" : "outline"}
                    onClick={() => setAutoRotate(!autoRotate)}
                    data-testid="button-auto-rotate"
                  >
                    <Activity className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleReset}
                    data-testid="button-reset-view"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {webglError ? (
                <div className="h-[600px] flex items-center justify-center bg-destructive/10 text-destructive p-6">
                  <div className="text-center space-y-2">
                    <p className="font-semibold">{t('hologram.webglError')}</p>
                    <p className="text-sm">{webglError}</p>
                  </div>
                </div>
              ) : (
                <canvas 
                  ref={canvasRef} 
                  className="w-full h-[600px] bg-black"
                  data-testid="canvas-hologram"
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Vehicle Selector */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Car className="h-5 w-5" />
                {t('hologram.selectVehicle')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select 
                value={selectedVehicleId} 
                onValueChange={setSelectedVehicleId}
              >
                <SelectTrigger data-testid="select-vehicle">
                  <SelectValue placeholder={t('hologram.chooseVehicle')} />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem 
                      key={vehicle.id} 
                      value={vehicle.id}
                      data-testid={`option-vehicle-${vehicle.id}`}
                    >
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Hologram Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('hologram.hologramFeatures')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-semibold">{t('hologram.wireframeShader')}</p>
                  <p className="text-muted-foreground">{t('hologram.wireframeDesc')}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Activity className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-semibold">{t('hologram.infiniteRotation')}</p>
                  <p className="text-muted-foreground">{t('hologram.infiniteRotationDesc')}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Layers className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-semibold">{t('hologram.floatingAnimation')}</p>
                  <p className="text-muted-foreground">{t('hologram.floatingAnimationDesc')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('hologram.controls')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('hologram.autoRotate')}:</span>
                <span className="font-semibold">{autoRotate ? t('hologram.on') : t('hologram.off')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('hologram.hologramColor')}:</span>
                <span className="font-semibold text-primary">{t('hologram.cyanBlue')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('hologram.rendering')}:</span>
                <span className="font-semibold">WebGL</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
