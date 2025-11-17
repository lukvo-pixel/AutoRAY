import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface CarHologramViewerProps {
  autoRotate?: boolean;
  className?: string;
  modelPath?: string;
}

export function CarHologramViewer({
  autoRotate = true,
  className = "",
  modelPath = "/models/2012_infiniti_g37_sedan.glb"
}: CarHologramViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(3, 2, 6);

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
      controls.minDistance = 2;
      controls.maxDistance = 20;
      controls.maxPolarAngle = Math.PI / 2;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 2.0;

      // Red and white lighting for hologram effect
      const ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);
      
      const redLight = new THREE.DirectionalLight(0xff0000, 1.2);
      redLight.position.set(5, 10, 7);
      scene.add(redLight);
      
      const whiteLight = new THREE.DirectionalLight(0xffffff, 0.8);
      whiteLight.position.set(-5, 5, -7);
      scene.add(whiteLight);

      // Create hologram material
      const hologramMaterial = new THREE.MeshStandardMaterial({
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

      // Load the 2012 Infiniti model
      const loader = new GLTFLoader();
      loader.load(
        modelPath,
        (gltf) => {
          const model = gltf.scene;
          
          // Apply hologram material to all meshes
          model.traverse((node) => {
            if ((node as THREE.Mesh).isMesh) {
              const mesh = node as THREE.Mesh;
              // Dispose old materials
              if (mesh.material) {
                if (Array.isArray(mesh.material)) {
                  mesh.material.forEach(mat => disposeMaterial(mat));
                } else {
                  disposeMaterial(mesh.material);
                }
              }
              mesh.material = hologramMaterial;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
            }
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
        
        // Update animated background
        bgAnimationTime += 0.01;
        drawAnimatedBackground(bgAnimationTime);
        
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

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-testid="canvas-hologram"
    />
  );
}
