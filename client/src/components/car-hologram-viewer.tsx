import { useEffect, useRef } from "react";
import * as THREE from "three";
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

    try {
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
        wireframe: true,
        side: THREE.DoubleSide
      });

      // Create car body with detailed components
      const carGroup = new THREE.Group();

      // Main body (chassis)
      const bodyGeom = new THREE.BoxGeometry(4, 1.2, 2);
      const body = new THREE.Mesh(bodyGeom, hologramMaterial.clone());
      body.position.set(0, 0.6, 0);
      carGroup.add(body);

      // Cabin/Roof
      const cabinGeom = new THREE.BoxGeometry(2, 0.8, 1.8);
      const cabin = new THREE.Mesh(cabinGeom, hologramMaterial.clone());
      cabin.position.set(-0.3, 1.6, 0);
      carGroup.add(cabin);

      // Hood
      const hoodGeom = new THREE.BoxGeometry(1.5, 0.3, 1.8);
      const hood = new THREE.Mesh(hoodGeom, hologramMaterial.clone());
      hood.position.set(1.5, 0.9, 0);
      carGroup.add(hood);

      // Trunk
      const trunkGeom = new THREE.BoxGeometry(1, 0.4, 1.8);
      const trunk = new THREE.Mesh(trunkGeom, hologramMaterial.clone());
      trunk.position.set(-1.8, 0.8, 0);
      carGroup.add(trunk);

      // Wheels (4 wheels with more detail)
      const wheelPositions = [
        [1.3, 0, 1.1],    // Front-left
        [1.3, 0, -1.1],   // Front-right
        [-1.3, 0, 1.1],   // Rear-left
        [-1.3, 0, -1.1]   // Rear-right
      ];

      wheelPositions.forEach(([x, y, z]) => {
        // Tire
        const tireGeom = new THREE.TorusGeometry(0.4, 0.15, 8, 16);
        const tire = new THREE.Mesh(tireGeom, hologramMaterial.clone());
        tire.rotation.x = Math.PI / 2;
        tire.position.set(x, y, z);
        carGroup.add(tire);

        // Rim
        const rimGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.1, 8);
        const rim = new THREE.Mesh(rimGeom, hologramMaterial.clone());
        rim.rotation.x = Math.PI / 2;
        rim.position.set(x, y, z);
        carGroup.add(rim);
      });

      // Windshield (front)
      const windshieldGeom = new THREE.PlaneGeometry(1.8, 0.7);
      const windshield = new THREE.Mesh(windshieldGeom, hologramMaterial.clone());
      windshield.position.set(0.5, 1.8, 0);
      windshield.rotation.y = Math.PI / 2;
      windshield.rotation.z = -Math.PI / 6;
      carGroup.add(windshield);

      // Rear window
      const rearWindowGeom = new THREE.PlaneGeometry(1.8, 0.6);
      const rearWindow = new THREE.Mesh(rearWindowGeom, hologramMaterial.clone());
      rearWindow.position.set(-1.2, 1.7, 0);
      rearWindow.rotation.y = Math.PI / 2;
      rearWindow.rotation.z = Math.PI / 6;
      carGroup.add(rearWindow);

      // Headlights
      const headlightGeom = new THREE.SphereGeometry(0.15, 8, 8);
      const leftHeadlight = new THREE.Mesh(headlightGeom, hologramMaterial.clone());
      leftHeadlight.position.set(2.1, 0.7, 0.6);
      carGroup.add(leftHeadlight);

      const rightHeadlight = new THREE.Mesh(headlightGeom, hologramMaterial.clone());
      rightHeadlight.position.set(2.1, 0.7, -0.6);
      carGroup.add(rightHeadlight);

      // Taillights
      const taillightGeom = new THREE.BoxGeometry(0.1, 0.3, 0.3);
      const leftTaillight = new THREE.Mesh(taillightGeom, hologramMaterial.clone());
      leftTaillight.position.set(-2.3, 0.7, 0.7);
      carGroup.add(leftTaillight);

      const rightTaillight = new THREE.Mesh(taillightGeom, hologramMaterial.clone());
      rightTaillight.position.set(-2.3, 0.7, -0.7);
      carGroup.add(rightTaillight);

      // Side mirrors
      const mirrorGeom = new THREE.BoxGeometry(0.2, 0.15, 0.15);
      const leftMirror = new THREE.Mesh(mirrorGeom, hologramMaterial.clone());
      leftMirror.position.set(0.5, 1.5, 1.1);
      carGroup.add(leftMirror);

      const rightMirror = new THREE.Mesh(mirrorGeom, hologramMaterial.clone());
      rightMirror.position.set(0.5, 1.5, -1.1);
      carGroup.add(rightMirror);

      // Door handles (4 doors)
      const handleGeom = new THREE.CapsuleGeometry(0.05, 0.3, 4, 8);
      const doorHandlePositions = [
        [0.5, 0.8, 1.05],   // Front-left
        [0.5, 0.8, -1.05],  // Front-right
        [-0.8, 0.8, 1.05],  // Rear-left
        [-0.8, 0.8, -1.05]  // Rear-right
      ];

      doorHandlePositions.forEach(([x, y, z]) => {
        const handle = new THREE.Mesh(handleGeom, hologramMaterial.clone());
        handle.rotation.z = Math.PI / 2;
        handle.position.set(x, y, z);
        carGroup.add(handle);
      });

      // Antenna
      const antennaGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8);
      const antenna = new THREE.Mesh(antennaGeom, hologramMaterial.clone());
      antenna.position.set(-1.5, 2.2, -0.8);
      carGroup.add(antenna);

      // Exhaust pipe
      const exhaustGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8);
      const exhaust = new THREE.Mesh(exhaustGeom, hologramMaterial.clone());
      exhaust.rotation.z = Math.PI / 2;
      exhaust.position.set(-2.3, 0.2, -0.8);
      carGroup.add(exhaust);

      // Bumpers
      const frontBumperGeom = new THREE.BoxGeometry(0.3, 0.3, 2);
      const frontBumper = new THREE.Mesh(frontBumperGeom, hologramMaterial.clone());
      frontBumper.position.set(2.2, 0.3, 0);
      carGroup.add(frontBumper);

      const rearBumperGeom = new THREE.BoxGeometry(0.3, 0.3, 2);
      const rearBumper = new THREE.Mesh(rearBumperGeom, hologramMaterial.clone());
      rearBumper.position.set(-2.4, 0.3, 0);
      carGroup.add(rearBumper);

      scene.add(carGroup);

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
        
        // Update shader time uniform for all materials
        carGroup.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.ShaderMaterial) {
            child.material.uniforms.time.value += 0.01;
          }
        });
        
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
    } catch (error) {
      console.error('WebGL initialization error in CarHologramViewer:', error);
      // Silently fail - the canvas will just remain blank
    }
  }, [autoRotate]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-testid="canvas-hologram"
    />
  );
}
