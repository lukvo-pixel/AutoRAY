import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Button } from "@/components/ui/button";
import { Camera, Play, Pause } from "lucide-react";

type CameraAngle = "front" | "side" | "rear";

interface CarHologramViewerProps {
  autoRotate?: boolean;
  className?: string;
  modelPath?: string;
  initialDistance?: number;
  hologramColor?: string;
  glowIntensity?: number;
  animationSpeed?: number;
}

export function CarHologramViewer({
  autoRotate = true,
  className = "",
  modelPath = "/models/2012_infiniti_g37_sedan.glb",
  initialDistance = 1.0,
  hologramColor = "#00ffff",
  glowIntensity = 0.8,
  animationSpeed = 1.0
}: CarHologramViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("front");
  const [rotationPaused, setRotationPaused] = useState(false);
  const sceneRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    model?: THREE.Object3D;
  } | null>(null);
  const timeRef = useRef(0);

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

      // Cyberpunk lighting setup with glow emphasis
      const ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);
      
      // Key light with cyan accent
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
      keyLight.position.set(8, 10, 5);
      scene.add(keyLight);
      
      // Cyan accent light for cyberpunk feel
      const accentLight = new THREE.DirectionalLight(0x00ffff, 0.5);
      accentLight.position.set(-8, 5, 8);
      scene.add(accentLight);
      
      // Rim light for edge definition
      const rimLight = new THREE.DirectionalLight(0x00ccff, 0.6);
      rimLight.position.set(0, -5, -10);
      scene.add(rimLight);
      
      // Add holographic platform grid with better glow
      const gridHelper = new THREE.GridHelper(8, 20, 0x00ffff, 0x0044aa);
      gridHelper.position.y = -1;
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.25;
      scene.add(gridHelper);
      
      // Animated circular platform glow
      const platformGeometry = new THREE.CircleGeometry(3, 64);
      const platformMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide
      });
      const platform = new THREE.Mesh(platformGeometry, platformMaterial);
      platform.rotation.x = -Math.PI / 2;
      platform.position.y = -0.99;
      scene.add(platform);

      // Parse hologram color
      const colorObj = new THREE.Color(hologramColor);
      
      // Hologram shader material with custom effects
      const hologramMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          baseColor: { value: colorObj },
          glowIntensity: { value: glowIntensity },
          scanlineIntensity: { value: 0.3 }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          varying float vHeight;
          
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vPosition = worldPos.xyz;
            vHeight = position.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          uniform vec3 baseColor;
          uniform float glowIntensity;
          uniform float scanlineIntensity;
          
          varying vec3 vNormal;
          varying vec3 vPosition;
          varying float vHeight;
          
          void main() {
            vec3 normal = normalize(vNormal);
            
            // Scanline effect
            float scanline = sin(vPosition.y * 50.0 + time * 3.0) * 0.5 + 0.5;
            float scanlineEffect = mix(1.0, scanline, scanlineIntensity);
            
            // Pulsing effect
            float pulse = sin(time * 2.0) * 0.3 + 0.7;
            
            // Color shift effect
            vec3 color = baseColor;
            color = mix(color, vec3(0.0, 1.0, 1.0), sin(time * 0.5) * 0.1);
            
            // Rim lighting
            float rimFactor = 1.0 - dot(normalize(-vPosition), normal);
            rimFactor = pow(rimFactor, 2.0);
            
            // Final composition
            vec3 finalColor = color * (0.6 + pulse * 0.4);
            finalColor += rimFactor * 0.5 * baseColor;
            finalColor *= scanlineEffect;
            
            float alpha = 0.5 * pulse * glowIntensity * (0.7 + 0.3 * scanlineEffect);
            
            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      // Wheel material with dark hologram style
      const wheelMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          glowIntensity: { value: glowIntensity * 0.5 }
        },
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          uniform float glowIntensity;
          varying vec3 vNormal;
          
          void main() {
            vec3 normal = normalize(vNormal);
            float pulse = sin(time * 2.0) * 0.2 + 0.8;
            vec3 darkColor = vec3(0.1, 0.2, 0.25) * pulse;
            float alpha = 0.6 * glowIntensity;
            gl_FragColor = vec4(darkColor, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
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
            mesh.material = isWheel ? wheelMaterial.clone() : hologramMaterial.clone();
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // Add neon edge outlines
            const edges = new THREE.EdgesGeometry(mesh.geometry);
            const edgeColor = isWheel ? 0x0088ff : 0x00ffff;
            const lineMaterial = new THREE.LineBasicMaterial({ 
              color: edgeColor,
              linewidth: 2,
              transparent: true,
              opacity: 0.6
            });
            const lineSegments = new THREE.LineSegments(edges, lineMaterial);
            mesh.add(lineSegments);
          });
          
          // Store model reference
          sceneRef.current!.model = model;
          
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
        
        // Update time for shader animations
        timeRef.current += 0.016;
        
        // Update all shader materials with time
        scene.traverse((object: any) => {
          if (object.material && object.material.uniforms && object.material.uniforms.time) {
            object.material.uniforms.time.value = timeRef.current * animationSpeed;
          }
        });
        
        // Add subtle hovering motion to model
        if (sceneRef.current?.model) {
          const model = sceneRef.current.model;
          model.position.y = Math.sin(timeRef.current * 0.7) * 0.1;
        }
        
        // Update platform glow animation
        if (platform.material instanceof THREE.MeshBasicMaterial) {
          platform.material.opacity = 0.05 + Math.sin(timeRef.current * 1.5) * 0.05;
        }
        
        // Manual rotation if not paused and autoRotate enabled
        if (autoRotate && !rotationPaused && sceneRef.current?.model) {
          sceneRef.current.model.rotation.y += 0.002 * animationSpeed;
        }
        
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
  }, [autoRotate, modelPath, rotationPaused, animationSpeed]);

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
      
      {/* Rotation Control */}
      {autoRotate && (
        <div className="absolute top-4 right-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRotationPaused(!rotationPaused)}
            className="h-8 gap-1 glass"
            data-testid="button-toggle-rotation"
          >
            {rotationPaused ? (
              <>
                <Play className="h-3 w-3" />
                <span className="text-xs">Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" />
                <span className="text-xs">Pause</span>
              </>
            )}
          </Button>
        </div>
      )}
      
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
