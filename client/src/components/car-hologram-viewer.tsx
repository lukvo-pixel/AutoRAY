import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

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
  modelPath = "/g37-2012.glb",
  initialDistance = 1.0,
  hologramColor = "#00ffff",
  glowIntensity = 0.8,
  animationSpeed = 1.0
}: CarHologramViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    model?: THREE.Object3D;
    particles?: THREE.Points;
    vehicleZones?: Map<string, THREE.Box3>;
  } | null>(null);
  const timeRef = useRef(0);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());


  useEffect(() => {
    if (!canvasRef.current) return;

    let renderer: THREE.WebGLRenderer;
    let animationId: number;
    let resizeObserver: ResizeObserver | null = null;
    let initTimeoutId: NodeJS.Timeout | null = null;
    let initialized = false;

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

    function initializeRenderer() {
      if (initialized || !canvasRef.current) return;
      
      // [Hologram] Canvas mounted');
      
      // Check for valid canvas dimensions
      const width = canvasRef.current.clientWidth;
      const height = canvasRef.current.clientHeight;
      
      if (width <= 0 || height <= 0) {
        // [Hologram] Canvas dimensions invalid:', { width, height });
        return;
      }

      // [Hologram] Initializing renderer with dimensions:', { width, height });
      initialized = true;

      // Clean up timeout and observer
      if (initTimeoutId) clearTimeout(initTimeoutId);
      if (resizeObserver) resizeObserver.disconnect();

      try {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);
        // [Hologram] Scene created');

        const camera = new THREE.PerspectiveCamera(
          50,
          width / height,
          0.1,
          1000
        );
        camera.position.set(1.0 * initialDistance, 0.8 * initialDistance, 2.0 * initialDistance);
        // [Hologram] Camera initialized');

        renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current!,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        
        if (!renderer.domElement) {
          console.error('[Hologram] Failed to bind renderer to canvas element');
          return;
        }
        
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0.1);
        
        // Post-processing: Add bloom for premium neon glow effect
        const composer = new EffectComposer(renderer);
        const renderPass = new RenderPass(scene, camera);
        composer.addPass(renderPass);
        
        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(width, height),
          1.5,  // strength - increased for stronger glow
          0.4,  // radius - larger bloom effect
          0.85  // threshold - glowing materials
        );
        composer.addPass(bloomPass);
        
        // [Hologram] Renderer initialized');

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

        // Premium cyberpunk lighting with enhanced glow
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambient);
        
        // Key light with cyan accent - brighter for neon effect
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
        keyLight.position.set(8, 10, 5);
        scene.add(keyLight);
        
        // Cyan accent light for cyberpunk feel - increased intensity
        const accentLight = new THREE.DirectionalLight(0x00ffff, 0.8);
        accentLight.position.set(-8, 5, 8);
        scene.add(accentLight);
        
        // Rim light for edge definition - enhanced
        const rimLight = new THREE.DirectionalLight(0x00ccff, 0.9);
        rimLight.position.set(0, -5, -10);
        scene.add(rimLight);
        
        // Additional fill light for dashboard appearance
        const fillLight = new THREE.DirectionalLight(0x0066ff, 0.4);
        fillLight.position.set(5, 2, -8);
        scene.add(fillLight);
        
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
        
        // Enhanced hologram shader with gradient shimmer and advanced effects
        const hologramMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          baseColor: { value: colorObj },
          glowIntensity: { value: glowIntensity },
          scanlineIntensity: { value: 0.4 }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          varying float vHeight;
          varying vec3 vViewDir;
          
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vPosition = worldPos.xyz;
            vHeight = position.y;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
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
          varying vec3 vViewDir;
          
          void main() {
            vec3 normal = normalize(vNormal);
            
            // Enhanced scanline with wave effect
            float scanline = sin(vPosition.y * 80.0 + time * 3.0) * 0.5 + 0.5;
            scanline = mix(scanline, sin(vPosition.z * 40.0 + time * 2.0) * 0.5 + 0.5, 0.3);
            float scanlineEffect = mix(1.0, scanline, scanlineIntensity);
            
            // Advanced pulsing effect
            float pulse = sin(time * 2.0) * 0.3 + 0.7;
            float subPulse = sin(time * 3.5) * 0.2 + 0.9;
            
            // Turquoise to purple gradient shimmer
            vec3 turquoise = vec3(0.0, 1.0, 1.0);
            vec3 purple = vec3(0.8, 0.0, 1.0);
            float shimmerPhase = sin(time * 1.2 + vPosition.x * 3.0) * 0.5 + 0.5;
            vec3 color = mix(turquoise, purple, shimmerPhase);
            color = mix(color, baseColor, 0.5);
            
            // Fresnel rim light (bloom effect)
            float fresnel = 1.0 - dot(normal, vViewDir);
            fresnel = pow(fresnel, 3.0) * 0.8;
            vec3 rimGlow = mix(turquoise, purple, shimmerPhase) * fresnel;
            
            // Final composition
            vec3 finalColor = color * (0.6 + pulse * 0.4) * subPulse;
            finalColor += rimGlow * 0.6 * glowIntensity;
            finalColor *= scanlineEffect;
            
            float alpha = 0.5 * pulse * subPulse * glowIntensity * (0.7 + 0.3 * scanlineEffect);
            
            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      // Enhanced wheel material with pulsing glow
      const wheelMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          glowIntensity: { value: glowIntensity * 0.5 }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          uniform float glowIntensity;
          varying vec3 vNormal;
          varying vec3 vPosition;
          
          void main() {
            vec3 normal = normalize(vNormal);
            float pulse = sin(time * 3.0) * 0.3 + 0.7;
            float subPulse = sin(time * 5.0) * 0.15 + 0.85;
            vec3 darkColor = vec3(0.05, 0.15, 0.25) * pulse;
            vec3 accentColor = vec3(0.0, 0.6, 1.0) * subPulse * 0.3;
            vec3 finalColor = darkColor + accentColor;
            float alpha = 0.7 * glowIntensity * pulse;
            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });

        // Create particle system for ambient effect
        const particleGeometry = new THREE.BufferGeometry();
      const particleCount = 200;
      const positions = new Float32Array(particleCount * 3);
      const velocities = new Float32Array(particleCount * 3);
      const initialPositions = new Float32Array(particleCount * 3);
      
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
        initialPositions[i * 3] = positions[i * 3];
        initialPositions[i * 3 + 1] = positions[i * 3 + 1];
        initialPositions[i * 3 + 2] = positions[i * 3 + 2];
        // Enhanced velocity for more dynamic floating effect
        velocities[i * 3] = (Math.random() - 0.5) * 0.02;
        velocities[i * 3 + 1] = Math.random() * 0.015;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      }
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMaterial = new THREE.PointsMaterial({
        color: 0x00ffff,
        size: 0.05,
        transparent: true,
        opacity: 0.4,
        sizeAttenuation: true
      });
      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);
      sceneRef.current!.particles = particles;
      
      // Store particle animation data in closure
      const particleAnimationData = { positions, velocities, initialPositions, particleCount };

        // Create animated scan rings
        const ringCount = 3;
        for (let i = 0; i < ringCount; i++) {
        const ringGeometry = new THREE.BufferGeometry();
        const ringSegments = 64;
        const ringPositions = new Float32Array((ringSegments + 1) * 3);
        const radius = 2 + i * 0.8;
        for (let j = 0; j <= ringSegments; j++) {
          const angle = (j / ringSegments) * Math.PI * 2;
          ringPositions[j * 3] = Math.cos(angle) * radius;
          ringPositions[j * 3 + 1] = -1;
          ringPositions[j * 3 + 2] = Math.sin(angle) * radius;
        }
        ringGeometry.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
        const ringMaterial = new THREE.LineBasicMaterial({
          color: new THREE.Color().setHSL(0.55 + i * 0.05, 1, 0.5),
          transparent: true,
          opacity: 0.15,
          linewidth: 1
        });
        const ring = new THREE.Line(ringGeometry, ringMaterial);
        ring.userData.ringIndex = i;
        scene.add(ring);
      }

        // Load the vehicle model with fallback
        // [Hologram] Model load started for:', modelPath);
        const loader = new GLTFLoader();
        let modelLoaded = false;
        
        loader.load(
          modelPath,
          (gltf) => {
            modelLoaded = true;
            // [Hologram] Model load success:', modelPath);
            const model = gltf.scene;
          
          // First pass: collect meshes and map zones
          const meshes: THREE.Mesh[] = [];
          const vehicleZones = new Map<string, THREE.Box3>();
          model.traverse((node) => {
            if ((node as THREE.Mesh).isMesh) {
              meshes.push(node as THREE.Mesh);
            }
          });
          
          // Calculate model bounding box
          const modelBox = new THREE.Box3().setFromObject(model);
          const modelCenter = new THREE.Vector3();
          modelBox.getCenter(modelCenter);
          const modelSize = new THREE.Vector3();
          modelBox.getSize(modelSize);
          
          // Define vehicle zones for hover detection
          vehicleZones.set('engine', new THREE.Box3(
            new THREE.Vector3(modelCenter.x - modelSize.x * 0.2, modelCenter.y + modelSize.y * 0.1, modelCenter.z + modelSize.z * 0.15),
            new THREE.Vector3(modelCenter.x + modelSize.x * 0.2, modelCenter.y + modelSize.y * 0.4, modelCenter.z + modelSize.z * 0.35)
          ));
          vehicleZones.set('battery', new THREE.Box3(
            new THREE.Vector3(modelCenter.x - modelSize.x * 0.25, modelCenter.y - modelSize.y * 0.3, modelCenter.z - modelSize.z * 0.15),
            new THREE.Vector3(modelCenter.x + modelSize.x * 0.25, modelCenter.y - modelSize.y * 0.1, modelCenter.z + modelSize.z * 0.15)
          ));
          vehicleZones.set('cooling', new THREE.Box3(
            new THREE.Vector3(modelCenter.x - modelSize.x * 0.3, modelCenter.y + modelSize.y * 0.05, modelCenter.z - modelSize.z * 0.25),
            new THREE.Vector3(modelCenter.x + modelSize.x * 0.3, modelCenter.y + modelSize.y * 0.25, modelCenter.z - modelSize.z * 0.05)
          ));
          vehicleZones.set('brakes', new THREE.Box3(
            new THREE.Vector3(modelCenter.x - modelSize.x * 0.35, modelCenter.y - modelSize.y * 0.35, modelCenter.z - modelSize.z * 0.3),
            new THREE.Vector3(modelCenter.x + modelSize.x * 0.35, modelCenter.y - modelSize.y * 0.2, modelCenter.z + modelSize.z * 0.3)
          ));
          
          // Second pass: apply materials
          meshes.forEach((mesh) => {
            const meshBox = new THREE.Box3().setFromObject(mesh);
            const meshCenter = new THREE.Vector3();
            meshBox.getCenter(meshCenter);
            
            // Detect wheels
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
            
            // Apply different materials
            mesh.material = isWheel ? wheelMaterial.clone() : hologramMaterial.clone();
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // Add enhanced neon edge outlines with higher density
            const edges = new THREE.EdgesGeometry(mesh.geometry);
            const edgeColor = isWheel ? 0x0088ff : 0x00ffff;
            const lineMaterial = new THREE.LineBasicMaterial({ 
              color: edgeColor,
              linewidth: 2.5,
              transparent: true,
              opacity: 0.8
            });
            const lineSegments = new THREE.LineSegments(edges, lineMaterial);
            mesh.add(lineSegments);
          });
          
          // Store model and zones
          sceneRef.current!.model = model;
          sceneRef.current!.vehicleZones = vehicleZones;
          
          // Center and scale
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
            console.error('[Hologram] Model load error:', modelPath, error);
          
          // Fallback: Create a simple wireframe box so something renders
          if (!modelLoaded) {
            const fallbackGeo = new THREE.BoxGeometry(1, 1.5, 2);
            const fallbackMaterial = new THREE.ShaderMaterial({
              uniforms: { time: { value: 0 } },
              vertexShader: `varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
              fragmentShader: `varying vec3 vNormal; uniform float time; void main() { vec3 color = vec3(0.0, 1.0, 1.0); float pulse = sin(time * 2.0) * 0.3 + 0.7; gl_FragColor = vec4(color, 0.6 * pulse); }`,
              transparent: true,
              side: THREE.DoubleSide,
              depthWrite: false
            });
            const fallbackBox = new THREE.Mesh(fallbackGeo, fallbackMaterial);
            scene.add(fallbackBox);
            sceneRef.current!.model = fallbackBox;
          }
        }
      );

        const handleResize = () => {
          if (!canvasRef.current) return;
          const newWidth = canvasRef.current.clientWidth;
          const newHeight = canvasRef.current.clientHeight;
          
          if (newWidth > 0 && newHeight > 0) {
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
            composer.setSize(newWidth, newHeight);
          }
        };

        window.addEventListener("resize", handleResize);

        // Mouse move handler for zone detection
        const handleMouseMove = (event: MouseEvent) => {
          if (!canvasRef.current) return;
          const rect = canvasRef.current.getBoundingClientRect();
          mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        };
        renderer.domElement.addEventListener('mousemove', handleMouseMove);

        let renderCount = 0;
        const animate = () => {
          animationId = requestAnimationFrame(animate);
          
          if (renderCount === 0) {
            // [Hologram] Starting render loop');
          }
          renderCount++;
          if (renderCount % 300 === 0) {
            // [Hologram] Render loop running, frames rendered:', renderCount);
          }
          
          // Update time for shader animations
          timeRef.current += 0.016;
          
          // Update all shader materials with time
          scene.traverse((object: any) => {
            if (object.material && object.material.uniforms && object.material.uniforms.time) {
              object.material.uniforms.time.value = timeRef.current * animationSpeed;
            }
            // Animate scan rings
            if (object.userData && object.userData.ringIndex !== undefined) {
              const material = object.material as THREE.LineBasicMaterial;
              const ringIndex = object.userData.ringIndex;
              object.rotation.z = (timeRef.current * 0.3 + ringIndex * Math.PI * 0.66) % (Math.PI * 2);
              material.opacity = 0.1 + Math.sin(timeRef.current * 2.0 + ringIndex) * 0.1;
            }
          });
          
          // Animate particles
          if (sceneRef.current?.particles && particleAnimationData) {
            const { positions, velocities } = particleAnimationData;
            for (let i = 0; i < positions.length; i += 3) {
              positions[i] += velocities[i];
              positions[i + 1] += velocities[i + 1];
              positions[i + 2] += velocities[i + 2];
              
              // Wrap around
              if (Math.abs(positions[i]) > 3) positions[i] *= -0.8;
              if (Math.abs(positions[i + 1]) > 2) positions[i + 1] *= -0.8;
              if (Math.abs(positions[i + 2]) > 3) positions[i + 2] *= -0.8;
            }
            (sceneRef.current.particles.geometry.attributes.position as any).needsUpdate = true;
            const material = sceneRef.current.particles.material as THREE.PointsMaterial;
            material.opacity = 0.3 + Math.sin(timeRef.current * 0.8) * 0.15;
          }
          
          // Model hovering and zone detection with premium animation
          if (sceneRef.current?.model) {
            const model = sceneRef.current.model;
            // Enhanced bobbing effect with subtle tilting
            model.position.y = Math.sin(timeRef.current * 0.7) * 0.15 + Math.sin(timeRef.current * 0.3) * 0.05;
            // Add subtle side-to-side sway
            model.position.x = Math.sin(timeRef.current * 0.5) * 0.03;
            
            // Auto rotation - smoother and faster for premium feel
            if (autoRotate) {
              model.rotation.y += 0.003 * animationSpeed;
              // Add subtle pitch motion for liveliness
              model.rotation.x = Math.sin(timeRef.current * 0.4) * 0.02;
            }
          }
          
          // Update platform glow
          if (platform.material instanceof THREE.MeshBasicMaterial) {
            platform.material.opacity = 0.08 + Math.sin(timeRef.current * 1.5) * 0.06;
          }
          
          controls.update();
          composer.render();
          
          if (renderCount === 1) {
            // [Hologram] First render call completed');
            // [Hologram] Scene visible:', scene.visible);
            // [Hologram] Scene children:', scene.children.length);
            // [Hologram] Camera position:', camera.position);
          }
        };
        // [Hologram] Calling animate function');
        animate();

        return () => {
          cancelAnimationFrame(animationId);
          window.removeEventListener("resize", handleResize);
          renderer.domElement.removeEventListener('mousemove', handleMouseMove);
          controls.dispose();
          renderer.dispose();
          scene.traverse(disposeObject);
        };
      } catch (error) {
        console.error('[Hologram] WebGL initialization error:', error);
      }
    }

    // Wait for valid canvas dimensions before initializing
    const maxWaitTime = 1000; // 1 second timeout

    if (canvasRef.current.clientWidth > 0 && canvasRef.current.clientHeight > 0) {
      // Canvas already has dimensions, initialize immediately
      initializeRenderer();
    } else {
      // Use ResizeObserver to wait for dimensions
      resizeObserver = new ResizeObserver(() => {
        if (canvasRef.current && canvasRef.current.clientWidth > 0 && canvasRef.current.clientHeight > 0) {
          initializeRenderer();
        }
      });
      resizeObserver.observe(canvasRef.current);

      // Timeout fallback: if dimensions never appear, log warning
      initTimeoutId = setTimeout(() => {
        if (!initialized && canvasRef.current) {
          // [Hologram] Canvas dimensions not established after 1 second. Attempting fallback with default dimensions.');
          const width = canvasRef.current.clientWidth || 800;
          const height = canvasRef.current.clientHeight || 600;
          if (width > 0 && height > 0) {
            initializeRenderer();
          } else {
            console.error('[Hologram] Canvas failed to initialize - dimensions remain zero');
          }
        }
      }, maxWaitTime);
    }

    return () => {
      if (initTimeoutId) clearTimeout(initTimeoutId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [autoRotate, modelPath, animationSpeed]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full overflow-visible z-50"
      style={{ height: "500px" }}
      data-testid="container-hologram-viewer"
    >
      {/* Premium automotive dashboard background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'linear-gradient(135deg, rgba(10,15,35,0.95) 0%, rgba(15,30,60,0.95) 50%, rgba(10,20,40,0.95) 100%)'
      }}>
        {/* Vignette effect with neon tint */}
        <div className="absolute inset-0 pointer-events-none" 
          style={{
            background: 'radial-gradient(circle at center, rgba(0,255,255,0.15) 0%, rgba(0,0,0,0.9) 100%)'
          }}
        />
        {/* Animated neon inner glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, transparent 15%, rgba(0,200,255,0.1) 40%, transparent 100%)'
          }}
        />
      </div>

      {/* Premium glassmorphic frame with neon glow */}
      <div className="absolute inset-0 backdrop-blur-2xl bg-white/[0.03] pointer-events-none border border-cyan-400/20 rounded-xl shadow-[inset_0_0_30px_rgba(0,255,255,0.15),0_0_50px_rgba(0,255,255,0.1)]" />
      
      <canvas
        ref={canvasRef}
        className={`${className || ""}`}
        style={{ width: "100%", height: "100%", minHeight: "400px", minWidth: "400px", display: "block", position: "relative", zIndex: 60 }}
        data-testid="canvas-hologram"
      />
    </div>
  );
}
