// Check for WebGL support
function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && 
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

if (!checkWebGLSupport()) {
  document.getElementById('fallback-message').style.display = 'block';
  document.getElementById('canvas-container').style.display = 'none';
  throw new Error('WebGL not supported');
}

// Scene
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x000000, 5, 25);

// Camera
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1, 4);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Hologram glow (Ferrari red wireframe)
const holoMaterial = new THREE.MeshBasicMaterial({
  color: 0xff0844,
  wireframe: true,
  transparent: true,
  opacity: 0.3
});

// Infinite grid floor
const grid = new THREE.GridHelper(1000, 200, 0xff0844, 0xff0844);
grid.material.opacity = 0.08;
grid.material.transparent = true;
scene.add(grid);

// Load model (.glb)
const loader = new THREE.GLTFLoader();
console.log('Loading ferrari.glb...');
loader.load(
  "ferrari.glb",
  (gltf) => {
    console.log('Ferrari model loaded successfully', gltf);
    const model = gltf.scene;
    model.scale.set(1.3, 1.3, 1.3);
    
    // Update world matrix to get correct world positions
    model.updateMatrixWorld(true);

    model.traverse((child) => {
      if (child.isMesh) {
        // Calculate world-space bounding box to check if part is below car
        if (!child.geometry.boundingBox) {
          child.geometry.computeBoundingBox();
        }
        
        const bbox = child.geometry.boundingBox.clone();
        bbox.applyMatrix4(child.matrixWorld);
        
        // Hide anything below the car (chassis/undercarriage)
        if (bbox.min.y < -0.15) {
          child.visible = false;
          return;
        }
        
        child.material = holoMaterial;
      }
    });

    scene.add(model);
    console.log('Ferrari model added to scene');

    // Animate (infinite)
    function animate() {
      requestAnimationFrame(animate);
      model.rotation.y += 0.004;   // infinite spin
      camera.position.z -= 0.002;  // infinite forward motion
      if (camera.position.z < -20) camera.position.z = 4;

      renderer.render(scene, camera);
    }

    animate();
  },
  (progress) => {
    console.log('Loading progress:', (progress.loaded / progress.total * 100).toFixed(2) + '%');
  },
  (error) => {
    console.error('Error loading ferrari.glb:', error);
    document.getElementById('fallback-message').style.display = 'block';
    document.getElementById('fallback-message').innerHTML = '<h1>🏎️ Ferrari - Error Loading Model</h1><p>' + error.message + '</p>';
  }
);

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
