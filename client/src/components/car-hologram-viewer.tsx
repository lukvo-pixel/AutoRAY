import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface CarHologramViewerProps {
  autoRotate?: boolean;
  className?: string;
}

export function CarHologramViewer({
  autoRotate = true,
  className = ""
}: CarHologramViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;

    try {
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.FogExp2(0x000000, 0.012);

      camera = new THREE.PerspectiveCamera(
        45,
        canvasRef.current.clientWidth / canvasRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(40, 20, 40);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: false,
      });
    } catch (error) {
      console.error('Failed to initialize Three.js:', error);
      return;
    }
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

    // Create car body group
    const carBodyGroup = new THREE.Group();
    
    // Premium automotive materials
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.95,
      roughness: 0.12,
      emissive: 0x00d4ff,
      emissiveIntensity: 0.04,
      envMapIntensity: 1.8,
    });

    // LOAD REAL 3D CAR MODEL
    const loader = new GLTFLoader();
    const carModelUrl = 'https://cdn.poly.pizza/models/unqqkULtRU/model.glb';
    
    loader.load(
      carModelUrl,
      (gltf) => {
        const carModel = gltf.scene;
        
        // Scale and position the model
        carModel.scale.set(4, 4, 4);
        carModel.position.set(0, -2, 0);
        carModel.rotation.y = Math.PI;
        
        // Apply holographic materials to all meshes
        carModel.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = bodyMaterial.clone();
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        
        carBodyGroup.add(carModel);
      },
      undefined,
      (error) => {
        console.error('Error loading car model:', error);
        // Fallback: create simple placeholder
        const fallbackGeom = new THREE.BoxGeometry(9, 3, 18);
        const fallback = new THREE.Mesh(fallbackGeom, bodyMaterial);
        carBodyGroup.add(fallback);
      }
    );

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


    // Animation loop
    let animationId: number;
    let angle = 0;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (autoRotate) {
        angle += 0.005;
        carBodyGroup.rotation.y = angle;
      }

      // Animate particles
      const positions = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // Animate scan lines
      scanLines.forEach((line, i) => {
        line.position.z = Math.sin(Date.now() * 0.001 + i * 0.5) * 10;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!canvasRef.current) return;
      camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(mat => mat.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    };
  }, [autoRotate]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-testid="canvas-hologram"
    />
  );
}
