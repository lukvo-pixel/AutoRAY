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
  document.getElementById('status').textContent = 'WebGL not supported';
  document.getElementById('canvas').innerHTML = '<div style="color:#00e6ff; text-align:center; padding:100px; font-size:18px;">WebGL is required to view this 3D hologram.<br>Please use a WebGL-enabled browser.</div>';
  throw new Error('WebGL not supported');
}

// Scene
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x000000, 5, 25);

// Camera
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1, 4);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight - 70);
document.getElementById('canvas').appendChild(renderer.domElement);

// Hologram glow
const holoMaterial = new THREE.MeshBasicMaterial({
  color: 0x00ffff,
  wireframe: true,
  transparent: true,
  opacity: 0.3
});

// Infinite grid floor
const grid = new THREE.GridHelper(1000, 200, 0x00ffff, 0x00ffff);
grid.material.opacity = 0.08;
grid.material.transparent = true;
scene.add(grid);

// State
let model = null;
let parts = {};
let rotationEnabled = true;
let animationId = null;

// Toggle rotation
window.toggleRotation = function() {
  rotationEnabled = !rotationEnabled;
  document.getElementById('status').textContent = rotationEnabled ? 'Rotation: ON' : 'Rotation: OFF';
};

// Reset camera
window.resetCamera = function() {
  camera.position.set(0, 1, 4);
  camera.lookAt(0, 0, 0);
};

// Toggle part visibility
function togglePart(partName) {
  if (parts[partName]) {
    parts[partName].visible = !parts[partName].visible;
    updateLeftPanel();
  }
}

// Update left panel buttons
function updateLeftPanel() {
  const panel = document.getElementById('leftPanel');
  panel.innerHTML = '';
  
  Object.keys(parts).forEach(partName => {
    const btn = document.createElement('button');
    btn.textContent = partName;
    btn.className = parts[partName].visible ? '' : 'off';
    btn.onclick = () => togglePart(partName);
    panel.appendChild(btn);
  });
}

// Categorize mesh
function categorizeMesh(mesh) {
  const name = mesh.name.toLowerCase();
  const pos = mesh.position;
  const bbox = new THREE.Box3().setFromObject(mesh);
  const size = new THREE.Vector3();
  bbox.getSize(size);
  
  // Wheels - bottom corners
  if (pos.y < -0.4 && (Math.abs(pos.x) > 0.5 || Math.abs(pos.z) > 0.5)) {
    return 'Wheels';
  }
  
  // Engine/Interior keywords
  if (name.includes('engine') || name.includes('motor')) return 'Engine';
  if (name.includes('seat') || name.includes('dashboard') || name.includes('interior')) return 'Interior';
  if (name.includes('light') || name.includes('lamp') || name.includes('headlight')) return 'Lighting';
  if (name.includes('door') || name.includes('hood') || name.includes('trunk')) return 'Body Panels';
  
  // Interior - center area
  if (Math.abs(pos.x) < 0.3 && Math.abs(pos.z) < 0.3) return 'Interior';
  
  return 'Exterior';
}

// Load model
const loader = new THREE.GLTFLoader();
document.getElementById('status').textContent = 'Loading model...';

loader.load("corolla-2020.gltf", (gltf) => {
  model = gltf.scene;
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
      
      child.material = holoMaterial.clone();
      
      // Categorize parts
      const category = categorizeMesh(child);
      if (!parts[category]) {
        parts[category] = new THREE.Group();
        parts[category].visible = true;
        scene.add(parts[category]);
      }
      parts[category].add(child);
    }
  });

  scene.add(model);
  updateLeftPanel();
  document.getElementById('status').textContent = 'Ready';
  
  // Animate
  function animate() {
    animationId = requestAnimationFrame(animate);
    
    if (rotationEnabled && model) {
      model.rotation.y += 0.004;
    }
    
    camera.position.z -= 0.002;
    if (camera.position.z < -20) camera.position.z = 4;

    renderer.render(scene, camera);
  }
  
  animate();
}, undefined, (error) => {
  console.error('Error loading model:', error);
  document.getElementById('status').textContent = 'Error loading model';
});

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight - 70);
});
