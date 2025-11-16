import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      canvasRef.current.clientWidth / canvasRef.current.clientHeight,
      0.1,
      2000
    );
    camera.position.set(4, 2, 6);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 2.0;

    // HOLOGRAM SHADER MATERIAL
    const hologramMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0.0 }
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec3 vPos;
        void main() {
          float glow = sin(vPos.y * 10.0 + time * 5.0) * 0.5 + 0.7;
          gl_FragColor = vec4(0.0, 0.8, 1.0, 1.0) * glow;
        }
      `,
      transparent: false,
      wireframe: true
    });

    // LOAD CAR MODEL
    const loader = new GLTFLoader();
    const carModelUrl = 'https://cdn.poly.pizza/models/unqqkULtRU/model.glb';
    
    loader.load(
      carModelUrl,
      (gltf) => {
        gltf.scene.traverse(obj => {
          if (obj instanceof THREE.Mesh) {
            obj.material = hologramMaterial;
          }
        });

        gltf.scene.scale.set(1.2, 1.2, 1.2);
        scene.add(gltf.scene);
      },
      undefined,
      (error) => {
        console.error('Error loading car model:', error);
      }
    );

    // LIGHTS
    const ambient = new THREE.AmbientLight(0x00ffff, 1);
    scene.add(ambient);

    // RESIZE
    const handleResize = () => {
      if (!canvasRef.current) return;
      camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    };

    window.addEventListener("resize", handleResize);

    // ANIMATION LOOP
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      hologramMaterial.uniforms.time.value += 0.01;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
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
