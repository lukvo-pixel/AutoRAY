import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";

type CameraAngle = "front" | "side" | "rear";

interface CarHologramViewerProps {
  autoRotate?: boolean;
  className?: string;
  modelPath?: string;
  initialDistance?: number;
}

export function CarHologramViewer({
  autoRotate = true,
  className = "",
  modelPath = "/models/2012_infiniti_g37_sedan.glb",
  initialDistance = 1.0
}: CarHologramViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("front");
  const sceneRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
  } | null>(null);

  // Scale camera positions based on initialDistance - closer camera
  const CAMERA_POSITIONS = {
    front: { x: 1.0 * initialDistance, y: 0.8 * initialDistance, z: 2.0 * initialDistance },
    side: { x: 2.5 * initialDistance, y: 0.8 * initialDistance, z: 0 },
    rear: { x: -1.0 * initialDistance, y: 0.8 * initialDistance, z: -2.0 * initialDistance }
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    let renderer: THREE.WebGLRenderer;
    let animationId: number;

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
      if (object instanceof THREE.Mesh) {
        if (object.geometry) {
          object.geometry.dispose();
        }
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(mat => disposeMaterial(mat));
          } else {
            disposeMaterial(object.material);
          }
        }
      }
    }

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);

      const camera = new THREE.PerspectiveCamera(
        50,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(1.0 * initialDistance, 0.8 * initialDistance, 2.0 * initialDistance);

      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
      });
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.screenSpacePanning = false;
      controls.minDistance = 2 * initialDistance;
      controls.maxDistance = 20 * initialDistance;
      controls.maxPolarAngle = Math.PI / 2;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 2.0;

      // Store references for camera control
      sceneRef.current = { camera, controls };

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

      // Glowy transparent white hologram material with filled surface
      const hologramMaterial = new THREE.MeshStandardMaterial({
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

      // Black material for wheels with filled surface
      const wheelMaterial = new THREE.MeshStandardMaterial({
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

      // Load the 2012 Infiniti model
      const loader = new GLTFLoader();
      loader.load(
        modelPath,
        (gltf) => {
          const model = gltf.scene;
          
          // First pass: collect meshes
          const meshes: THREE.Mesh[] = [];
          model.traverse((node) => {
            if ((node as THREE.Mesh).isMesh) {
              meshes.push(node as THREE.Mesh);
            }
          });
          
          // Calculate model bounding box to find wheels
          const modelBox = new THREE.Box3().setFromObject(model);
          const modelCenter = new THREE.Vector3();
          modelBox.getCenter(modelCenter);
          const modelSize = new THREE.Vector3();
          modelBox.getSize(modelSize);
          
          // Second pass: apply materials
          meshes.forEach((mesh) => {
            // Get mesh world position
            const meshBox = new THREE.Box3().setFromObject(mesh);
            const meshCenter = new THREE.Vector3();
            meshBox.getCenter(meshCenter);
            
            // Detect wheels: meshes at bottom third AND at corners
            const isAtBottom = meshCenter.y < (modelBox.min.y + modelSize.y * 0.4);
            const distFromCenterXZ = Math.sqrt(
              Math.pow(meshCenter.x - modelCenter.x, 2) + 
              Math.pow(meshCenter.z - modelCenter.z, 2)
            );
            const isAtCorner = distFromCenterXZ > (Math.max(modelSize.x, modelSize.z) * 0.3);
            const isWheel = isAtBottom && isAtCorner;
            
            // Dispose old materials
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(mat => disposeMaterial(mat));
              } else {
                disposeMaterial(mesh.material);
              }
            }
            
            // Apply different materials for wheels vs body
            mesh.material = isWheel ? wheelMaterial : hologramMaterial;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // Add bold edge lines
            const edges = new THREE.EdgesGeometry(mesh.geometry);
            const lineColor = 0x000000;  // Black wireframes for both wheels and body
            const lineMaterial = new THREE.LineBasicMaterial({ 
              color: lineColor, 
              linewidth: 2,
              transparent: true,
              opacity: 0.9
            });
            const lineSegments = new THREE.LineSegments(edges, lineMaterial);
            mesh.add(lineSegments);
          });
          
          // Center and scale the model
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = 2 / maxDim;
          
          model.scale.setScalar(scale);
          model.position.sub(center.multiplyScalar(scale));
          
          scene.add(model);
        },
        undefined,
        (error) => {
          console.error("Error loading 3D model:", error);
        }
      );

      const handleResize = () => {
        if (!canvasRef.current) return;
        camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      };

      window.addEventListener("resize", handleResize);

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener("resize", handleResize);
        controls.dispose();
        renderer.dispose();
        scene.traverse(disposeObject);
      };
    } catch (error) {
      console.error('WebGL initialization error in CarHologramViewer:', error);
    }
  }, [autoRotate, modelPath]);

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

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className={className}
        style={{ width: "100%", height: "100%" }}
        data-testid="canvas-hologram"
      />
      
      {/* Camera Angle Controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <Button
          variant={cameraAngle === "front" ? "default" : "outline"}
          size="sm"
          onClick={() => changeCameraAngle("front")}
          className="h-8 glass"
          data-testid="button-viewer-angle-front"
        >
          <Camera className="h-3 w-3 mr-1" />
          <span className="text-xs">Front</span>
        </Button>
        <Button
          variant={cameraAngle === "side" ? "default" : "outline"}
          size="sm"
          onClick={() => changeCameraAngle("side")}
          className="h-8 glass"
          data-testid="button-viewer-angle-side"
        >
          <Camera className="h-3 w-3 mr-1" />
          <span className="text-xs">Side</span>
        </Button>
        <Button
          variant={cameraAngle === "rear" ? "default" : "outline"}
          size="sm"
          onClick={() => changeCameraAngle("rear")}
          className="h-8 glass"
          data-testid="button-viewer-angle-rear"
        >
          <Camera className="h-3 w-3 mr-1" />
          <span className="text-xs">Rear</span>
        </Button>
      </div>
    </div>
  );
}
