import * as THREE from 'three';

export interface DotGridController {
  mesh: THREE.InstancedMesh;
  shadowMesh: THREE.InstancedMesh;
  update: (
    camera: THREE.Camera,
    mouse: { x: number; y: number },
    isMobile: boolean,
    mascotPosition: THREE.Vector3,
    touchAttractor?: { x: number; y: number; active: boolean }
  ) => void;
  dispose: () => void;
}

/**
 * Procedural Soft Radial Shadow Texture for Ambient Occlusion
 * Creates a delicate radial alpha gradient from rgba(74, 59, 24, 0.18) to transparent 70%.
 */
function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center * 0.7);
    gradient.addColorStop(0, 'rgba(74, 59, 24, 0.18)');
    gradient.addColorStop(0.5, 'rgba(74, 59, 24, 0.08)');
    gradient.addColorStop(0.7, 'rgba(74, 59, 24, 0.0)');
    gradient.addColorStop(1, 'rgba(74, 59, 24, 0.0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates the production 3D Magnetic Dot Grid with Contact Shadows.
 * - 1,200 instances desktop / 600 instances mobile
 * - Base Material: Soft charcoal black #1E1A14, opacity 0.42, transparent, depthWrite: false
 * - Contact Shadow Plane at z = -2.1 with dynamic scale-down & ambient occlusion deepening
 * - Interactive physics with desktop pointer attractor (R = 2.4) and mobile mascot gravity well
 */
export function createDotGrid(scene: THREE.Scene): DotGridController {
  const isMobileInit = typeof window !== 'undefined' && window.innerWidth < 768;
  const count = isMobileInit ? 600 : 1200;

  // Grid dimensions tuned to span entire frustum field at z: -2.0
  const cols = isMobileInit ? 25 : 40;
  const rows = Math.ceil(count / cols);
  const actualCount = cols * rows;

  const spacing = isMobileInit ? 0.7 : 0.65;
  const startX = -((cols - 1) * spacing) / 2;
  const startY = -((rows - 1) * spacing) / 2;
  const baseZ = -2.0;
  const shadowZ = -2.1;

  // 1. Dot Geometry & Material
  const dotGeometry = new THREE.CircleGeometry(0.026, 12);
  const dotMaterial = new THREE.MeshBasicMaterial({
    color: 0x1e1a14, // Soft charcoal black
    opacity: 0.42,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const dotMesh = new THREE.InstancedMesh(dotGeometry, dotMaterial, actualCount);
  dotMesh.name = 'Kinetic_Dot_Grid';
  dotMesh.frustumCulled = true;
  dotMesh.matrixAutoUpdate = false;

  // 2. Soft Contact Shadow Plane Geometry & Material
  const shadowTexture = createRadialShadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(0.16, 0.16);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });

  const shadowMesh = new THREE.InstancedMesh(shadowGeometry, shadowMaterial, actualCount);
  shadowMesh.name = 'Dot_Contact_Shadows';
  shadowMesh.frustumCulled = true;
  shadowMesh.matrixAutoUpdate = false;

  // Base coordinates and lerped state arrays
  const basePositions = new Float32Array(actualCount * 3);
  const currentZ = new Float32Array(actualCount);

  const dotDummy = new THREE.Object3D();
  dotDummy.matrixAutoUpdate = false;

  const shadowDummy = new THREE.Object3D();
  shadowDummy.matrixAutoUpdate = false;

  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (index >= actualCount) break;

      const x = startX + c * spacing;
      const y = startY + r * spacing;

      basePositions[index * 3] = x;
      basePositions[index * 3 + 1] = y;
      basePositions[index * 3 + 2] = baseZ;

      currentZ[index] = baseZ;

      // Initialize Dot Matrix
      dotDummy.position.set(x, y, baseZ);
      dotDummy.scale.set(1, 1, 1);
      dotDummy.updateMatrix();
      dotMesh.setMatrixAt(index, dotDummy.matrix);

      // Initialize Contact Shadow Matrix
      shadowDummy.position.set(x, y, shadowZ);
      shadowDummy.scale.set(1, 1, 1);
      shadowDummy.updateMatrix();
      shadowMesh.setMatrixAt(index, shadowDummy.matrix);

      index++;
    }
  }

  dotMesh.instanceMatrix.needsUpdate = true;
  shadowMesh.instanceMatrix.needsUpdate = true;

  scene.add(shadowMesh);
  scene.add(dotMesh);

  // Pre-allocated math structures for zero garbage collection during frame loop
  const raycaster = new THREE.Raycaster();
  const ndcCoords = new THREE.Vector2();
  const gridPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -baseZ);
  const pointerWorld = new THREE.Vector3(0, 0, baseZ);
  const attractor = new THREE.Vector3(0, 0, baseZ);

  let frameCount = 0;

  const update = (
    camera: THREE.Camera,
    mouse: { x: number; y: number },
    isMobile: boolean,
    mascotPosition: THREE.Vector3,
    touchAttractor?: { x: number; y: number; active: boolean }
  ) => {
    frameCount++;
    // 60 FPS mobile performance throttling: Skip shadow matrix recalculations on alternate mobile frames
    const updateShadows = !isMobile || frameCount % 2 === 0;

    if (isMobile) {
      // Mobile Gravity Epicenter: Mascot position + thumb drag bias
      if (touchAttractor && touchAttractor.active) {
        // Blend mascot gravity well with active touch position
        attractor.set(
          mascotPosition.x * 0.4 + touchAttractor.x * 0.6,
          mascotPosition.y * 0.4 + touchAttractor.y * 0.6,
          baseZ
        );
      } else {
        attractor.set(mascotPosition.x, mascotPosition.y, baseZ);
      }
    } else {
      // Desktop: Unproject pointer into 3D world space on plane z = -2.0
      ndcCoords.set(mouse.x, mouse.y);
      raycaster.setFromCamera(ndcCoords, camera);
      const intersection = raycaster.ray.intersectPlane(gridPlane, pointerWorld);
      if (intersection) {
        attractor.copy(intersection);
      } else {
        attractor.set(mouse.x * 6.5, mouse.y * 4.5, baseZ);
      }
    }

    const radius = 2.4; // Magnetic influence radius R = 2.4
    const radiusSq = radius * radius;

    let anyNeedsUpdate = false;

    for (let i = 0; i < actualCount; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];

      const dx = attractor.x - bx;
      const dy = attractor.y - by;
      const distSq = dx * dx + dy * dy;

      let targetZ = baseZ;

      if (distSq < radiusSq) {
        const dist = Math.sqrt(distSq);
        const factor = 1.0 - dist / radius;

        if (isMobile && (!touchAttractor || !touchAttractor.active)) {
          // Mascot perpetual gravity well: lift +0.5 units
          targetZ = baseZ + factor * factor * 0.5;
        } else {
          // Magnetic pointer lift: z += lift * (1 - dist / R)^2 * 1.4
          targetZ = baseZ + factor * factor * 1.4;
        }
      }

      // Early skip for settled resting dots to save CPU & GPU buffer syncs
      const diff = Math.abs(currentZ[i] - targetZ);
      if (diff < 0.0005 && targetZ === baseZ && currentZ[i] === baseZ) {
        continue;
      }

      anyNeedsUpdate = true;
      currentZ[i] = THREE.MathUtils.lerp(currentZ[i], targetZ, 0.12);
      if (diff < 0.0005) {
        currentZ[i] = targetZ;
      }

      // Update Dot Position
      dotDummy.position.set(bx, by, currentZ[i]);
      dotDummy.scale.set(1, 1, 1);
      dotDummy.updateMatrix();
      dotMesh.setMatrixAt(i, dotDummy.matrix);

      // Update Soft Contact Shadow:
      // As dot pulls forward, scale shadow matrix down slightly to sharpen contact depth
      if (updateShadows) {
        const lift = currentZ[i] - baseZ;
        const shadowScale = Math.max(0.4, 1.0 - (lift / 1.4) * 0.45);

        shadowDummy.position.set(bx, by, shadowZ);
        shadowDummy.scale.set(shadowScale, shadowScale, 1);
        shadowDummy.updateMatrix();
        shadowMesh.setMatrixAt(i, shadowDummy.matrix);
      }
    }

    if (anyNeedsUpdate) {
      dotMesh.instanceMatrix.needsUpdate = true;
      if (updateShadows) {
        shadowMesh.instanceMatrix.needsUpdate = true;
      }
    }
  };

  const dispose = () => {
    scene.remove(dotMesh);
    scene.remove(shadowMesh);
    dotGeometry.dispose();
    dotMaterial.dispose();
    dotMesh.dispose();
    shadowGeometry.dispose();
    shadowMaterial.dispose();
    shadowTexture.dispose();
    shadowMesh.dispose();
  };

  return {
    mesh: dotMesh,
    shadowMesh,
    update,
    dispose,
  };
}

export default createDotGrid;
