import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createDotGrid } from './DotGrid';

interface SceneStageProps {
  canvasId?: string;
  className?: string;
  isLogin?: boolean;
}

/**
 * SceneStage
 * Production-Hardened Three.js WebGL Stage:
 * - Fixed background canvas with pointer-events-none (zero scroll-snap interference)
 * - Dual GLB Mascot Pipeline:
 *    * mascot_v1.glb: Active in Beats 1 to 3 with front-facing idle, 45° twist, and visor inspect.
 *    * mascot_v2.glb: Pops up in Beat 4 with rubber overshoot and cursor evasion behavior.
 * - Procedural PMREM Studio Environment & Parallel Studios Lighting Rig
 * - 3D Magnetic Dot Grid with dynamic Soft Contact Shadows (1,200 desktop / 600 mobile)
 * - Strict 60 FPS mobile performance with pixel ratio clamped to <= 2.0
 */
export const SceneStage: React.FC<SceneStageProps> = ({
  canvasId = 'three-stage',
  className = 'fixed inset-0 z-0 w-full h-full pointer-events-none',
  isLogin = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLoginRef = useRef(isLogin);

  useEffect(() => {
    isLoginRef.current = isLogin;
  }, [isLogin]);

  useEffect(() => {
    const canvas = (document.getElementById(canvasId) as HTMLCanvasElement) || canvasRef.current;
    if (!canvas) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FFF5B8');

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5.0);

    const isMobileInitial = window.innerWidth < 768;

    // 2. WebGL Renderer with Clamped Pixel Ratio (Max 1.5 for low-power GPU/CPU efficiency)
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobileInitial,
      powerPreference: 'low-power',
      stencil: false,
      depth: true,
    });

    const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    // Real-time shadow map enabled on desktop, disabled on mobile (mobile uses procedural contact shadows)
    renderer.shadowMap.enabled = !isMobileInitial;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 3. Procedural Studio PMREM Environment (High-spec specular highlights on clay)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#FFF5B8');
    const envKey = new THREE.DirectionalLight(0xfff1e0, 3.5);
    envKey.position.set(-10, 10, 10);
    envScene.add(envKey);
    const envRim = new THREE.DirectionalLight(0xff9b54, 4.5);
    envRim.position.set(10, 2, -5);
    envScene.add(envRim);

    const envMap = pmremGenerator.fromScene(envScene).texture;
    scene.environment = envMap;

    // 4. Synchronized Studio Lighting Rig
    const lightingRig = new THREE.Group();
    lightingRig.name = 'Lighting_Rig';
    scene.add(lightingRig);

    // Key Softbox: DirectionalLight(0xfff1e0, 2.5) at [-15, 12, 10]
    const keySoftbox = new THREE.DirectionalLight(0xfff1e0, 2.5);
    keySoftbox.position.set(-15, 12, 10);
    keySoftbox.castShadow = true;
    keySoftbox.shadow.mapSize.width = 1024;
    keySoftbox.shadow.mapSize.height = 1024;
    keySoftbox.shadow.camera.near = 0.5;
    keySoftbox.shadow.camera.far = 40;
    keySoftbox.shadow.bias = -0.0005;
    lightingRig.add(keySoftbox);

    // Rim Strip Light 1: DirectionalLight(0xff9b54, 4.0) at [18, 4, -8] (terracotta rim)
    const rimLight1 = new THREE.DirectionalLight(0xff9b54, 4.0);
    rimLight1.position.set(18, 4, -8);
    lightingRig.add(rimLight1);

    // Rim Strip Light 2: DirectionalLight(0xffffff, 2.0) at [-18, -4, -8] (cool specular rim)
    const rimLight2 = new THREE.DirectionalLight(0xffffff, 2.0);
    rimLight2.position.set(-18, -4, -8);
    lightingRig.add(rimLight2);

    // Fill Ambient: AmbientLight(0xfff7e6, 0.8)
    const fillAmbient = new THREE.AmbientLight(0xfff7e6, 0.8);
    scene.add(fillAmbient);

    // 5. Interactive Magnetic 3D Dot Grid with Contact Shadows (Mounted at z: -2.0)
    const dotGrid = createDotGrid(scene);

    // 6. Dual Model Mascot Pipeline Setup
    const mascotGroup = new THREE.Group();
    mascotGroup.name = 'Mascot_Group';
    scene.add(mascotGroup);

    mascotGroup.position.set(
      isMobileInitial ? 0 : 1.35,
      isMobileInitial ? 0.75 : -0.2,
      0
    );
    mascotGroup.scale.setScalar(isMobileInitial ? 0.65 : 1.0);

    // V1 Model Wrapper (Beats 1-3 Hero)
    const modelWrapperV1 = new THREE.Group();
    modelWrapperV1.name = 'Model_Wrapper_V1';
    mascotGroup.add(modelWrapperV1);

    // V2 Model Wrapper (Beat 4 Companion with laptop/satchel)
    const modelWrapperV2 = new THREE.Group();
    modelWrapperV2.name = 'Model_Wrapper_V2';
    modelWrapperV2.scale.setScalar(0.0); // Initially hidden at zero scale
    mascotGroup.add(modelWrapperV2);

    const loader = new GLTFLoader();

    // Helper to center geometry, normalize height to ~2.8 units, and apply Neo-Clay PBR shaders
    const setupModelScene = (gltfScene: THREE.Group, targetWrapper: THREE.Group) => {
      const box = new THREE.Box3().setFromObject(gltfScene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      // Center geometry to origin so it rotates smoothly on its own center
      gltfScene.position.x += (gltfScene.position.x - center.x);
      gltfScene.position.y += (gltfScene.position.y - center.y);
      gltfScene.position.z += (gltfScene.position.z - center.z);

      const targetHeight = 2.8;
      const scale = targetHeight / (size.y || 1);
      targetWrapper.scale.setScalar(scale);

      // Material Pass: Neo-Clay MeshPhysicalMaterial with sRGB textures
      gltfScene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          if (mesh.material) {
            const oldMat = Array.isArray(mesh.material)
              ? (mesh.material[0] as THREE.MeshStandardMaterial)
              : (mesh.material as THREE.MeshStandardMaterial);

            if (oldMat.map) {
              oldMat.map.colorSpace = THREE.SRGBColorSpace;
              oldMat.map.needsUpdate = true;
            }

            const isVisor =
              /visor|glass|lens|goggle/i.test(mesh.name) ||
              /visor|glass|lens|goggle/i.test(oldMat.name || '');

            if (isVisor) {
              mesh.material = new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                transmission: 0.94,
                roughness: 0.08,
                ior: 1.52,
                transparent: true,
                opacity: 1,
                thickness: 1.2,
              });
            } else {
              mesh.material = new THREE.MeshPhysicalMaterial({
                map: oldMat.map || null,
                normalMap: oldMat.normalMap || null,
                roughnessMap: oldMat.roughnessMap || null,
                color: oldMat.map ? 0xffffff : (oldMat.color || new THREE.Color(0xf8b884)),
                roughness: 0.62,
                metalness: 0.04,
                clearcoat: 0.25,
                clearcoatRoughness: 0.28,
              });
            }
          }
        }
      });

      targetWrapper.add(gltfScene);
    };

    // Load Mascot V1 (Beats 1-3)
    loader.load(
      '/models/mascot_v1.glb',
      (gltf) => setupModelScene(gltf.scene, modelWrapperV1),
      undefined,
      () => {
        loader.load(
          '/model/hero_v1.glb',
          (gltf) => setupModelScene(gltf.scene, modelWrapperV1),
          undefined,
          (err) => console.warn('Could not load mascot_v1:', err)
        );
      }
    );

    // Load Mascot V2 (Beat 4 Companion)
    loader.load(
      '/models/mascot_v2.glb',
      (gltf) => {
        setupModelScene(gltf.scene, modelWrapperV2);
        modelWrapperV2.scale.setScalar(0.0);
      },
      undefined,
      () => {
        loader.load(
          '/model/hero_v2.glb',
          (gltf) => {
            setupModelScene(gltf.scene, modelWrapperV2);
            modelWrapperV2.scale.setScalar(0.0);
          },
          undefined,
          (err) => console.warn('Could not load mascot_v2:', err)
        );
      }
    );

    // 7. Mouse & Gyro Parallax Tracking & Touch Fallback
    const mousePos = { x: 0, y: 0 };
    const touchAttractor = { x: 0, y: 0, active: false };

    const handlePointerMove = (e: MouseEvent) => {
      mousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchAttractor.active = true;
        touchAttractor.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        touchAttractor.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
        mousePos.x = touchAttractor.x;
        mousePos.y = touchAttractor.y;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchAttractor.active = true;
        touchAttractor.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        touchAttractor.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
        mousePos.x = touchAttractor.x;
        mousePos.y = touchAttractor.y;
      }
    };

    const handleTouchEnd = () => {
      touchAttractor.active = false;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        mousePos.x = Math.max(Math.min(e.gamma / 30, 1), -1);
        mousePos.y = Math.max(Math.min((e.beta - 45) / 30, 1), -1);
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });

    // 8. Direct Tap / Inspect Interaction
    const raycaster = new THREE.Raycaster();
    const tapVector = new THREE.Vector2();
    const inspectState = {
      active: false,
      startTime: 0,
      duration: 1200,
    };

    const handleTap = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button') || target.closest('a') || target.closest('input'))) {
        return;
      }

      let clientX = 0;
      let clientY = 0;
      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      }

      tapVector.x = (clientX / window.innerWidth) * 2 - 1;
      tapVector.y = -(clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(tapVector, camera);
      const intersects = raycaster.intersectObjects(mascotGroup.children, true);

      if (intersects.length > 0) {
        inspectState.active = true;
        inspectState.startTime = performance.now();
      }
    };

    window.addEventListener('click', handleTap);

    // 9. Window Resize Handling (cache viewport metrics to avoid per-frame layout reads)
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight || 1;
    let isMobileCached = viewportWidth < 768;

    const handleResize = () => {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight || 1;
      isMobileCached = viewportWidth < 768;

      camera.aspect = viewportWidth / viewportHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportWidth, viewportHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      renderer.shadowMap.enabled = !isMobileCached;
      mascotGroup.position.x = isMobileCached ? 0 : 1.35;
      mascotGroup.position.y = isMobileCached ? 0.75 : -0.2;
      mascotGroup.scale.setScalar(isMobileCached ? 0.65 : 1.0);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // 10. Scroll-Linked Render Loop & Idle Tab Throttling
    let animationFrameId: number = 0;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();
    let totalElapsedTime = 0;
    let cachedScrollContainer: HTMLElement | null = null;

    // Rubber spring state for Beat 4 V2 mascot pop-up
    const v2Spring = {
      current: 0,
      velocity: 0,
    };

    const renderLoop = () => {
      if (!isTabVisible) {
        // Tab backgrounded: pause loop until tab is visible again to save GPU/CPU cycles
        return;
      }

      animationFrameId = requestAnimationFrame(renderLoop);

      // Skip rendering when hidden on mobile login (avoid per-frame getComputedStyle)
      if (isLoginRef.current && isMobileCached) {
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      totalElapsedTime += delta;
      const elapsedTime = totalElapsedTime;

      // Read viewport-normalized scroll progress directly from cached #scroll-container
      if (!cachedScrollContainer || !cachedScrollContainer.isConnected) {
        cachedScrollContainer = document.getElementById('scroll-container');
      }
      const progress = cachedScrollContainer
        ? cachedScrollContainer.scrollTop / viewportHeight
        : window.scrollY / viewportHeight;
      const isBeat4 = progress >= 2.5; // Trigger strictly at Beat 4

      const isMobile = isMobileCached;
      const mobileMultiplier = isMobile ? 0.65 : 1.0;

      if (isLoginRef.current) {
        // =========================================================================
        // DESKTOP LOGIN CHOREOGRAPHY (Split-screen 3D Stage on left 50%)
        // =========================================================================
        // Dual model management: V1 squash to zero, V2 active with laptop model
        modelWrapperV1.scale.setScalar(
          THREE.MathUtils.lerp(modelWrapperV1.scale.x, 0, 0.25)
        );
        modelWrapperV2.scale.setScalar(
          THREE.MathUtils.lerp(modelWrapperV2.scale.x, 1.0, 0.12)
        );
        v2Spring.current = 1.0;
        v2Spring.velocity = 0;

        // mascotGroup scale: 0.95
        mascotGroup.scale.setScalar(
          THREE.MathUtils.lerp(mascotGroup.scale.x, 0.95, 0.1)
        );

        // Camera smoothly animates to [0, 0, 7]
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.08);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, 0.08);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, 7.0, 0.08);

        // Mascot position: smoothly animates to x = -2.8, y = -0.8 + subtle float, z = 0
        const floatY = Math.sin(elapsedTime * 1.8) * 0.04;
        mascotGroup.position.x = THREE.MathUtils.lerp(mascotGroup.position.x, -2.8, 0.1);
        mascotGroup.position.y = THREE.MathUtils.lerp(mascotGroup.position.y, -0.8 + floatY, 0.1);
        mascotGroup.position.z = THREE.MathUtils.lerp(mascotGroup.position.z, 0, 0.1);

        // Fixed rotation: rotation.y = Math.PI / 6 (facing slightly toward center from left) + subtle mouse parallax
        const targetRotY = (Math.PI / 6) + (mousePos.x * 0.08);
        const targetRotX = mousePos.y * 0.05;
        mascotGroup.rotation.y = THREE.MathUtils.lerp(mascotGroup.rotation.y, targetRotY, 0.08);
        mascotGroup.rotation.x = THREE.MathUtils.lerp(mascotGroup.rotation.x, targetRotX, 0.08);
      } else if (!isBeat4) {
        // =========================================================================
        // NORMAL SCROLL BEHAVIOR (Beats 1 to 3)
        // =========================================================================
        // Dual model management: V1 visible, V2 hidden
        // Squash V1 towards zero if approaching Beat 4 (progress 2.1 to 2.5)
        const squashProg = Math.min(Math.max((progress - 2.1) / 0.4, 0), 1);
        const targetScaleV1 = (1.0 - squashProg);

        modelWrapperV1.scale.setScalar(
          THREE.MathUtils.lerp(modelWrapperV1.scale.x, targetScaleV1, 0.15)
        );
        modelWrapperV2.scale.setScalar(
          THREE.MathUtils.lerp(modelWrapperV2.scale.x, 0, 0.25)
        );
        v2Spring.current = 0;
        v2Spring.velocity = 0;

        // Position: Anchor on right (desktop 1.35) or centered (mobile 0) + breath sway
        const basePosX = isMobile ? 0 : 1.35;
        const basePosY = isMobile ? 0.75 : -0.2;
        const breathSway = Math.sin(elapsedTime * 1.8) * 0.04;
        const targetPosY = basePosY + breathSway;

        mascotGroup.position.x = THREE.MathUtils.lerp(mascotGroup.position.x, basePosX, 0.09);
        mascotGroup.position.y = THREE.MathUtils.lerp(mascotGroup.position.y, targetPosY, 0.09);
        mascotGroup.scale.setScalar(mobileMultiplier);

        // Rotations & Camera Z interpolations based on progress (0 to 2.5)
        let targetRotY = 0;
        let targetRotX = 0;
        let targetCameraZ = 5.0;

        if (progress <= 1.0) {
          // Beat 1 (progress 0) -> Beat 2 (progress 1.0):
          // Facing forward (0 rad) -> Twisting 45 deg (0.785 rad) and slight downward tilt
          const t1 = Math.min(Math.max(progress, 0), 1);
          targetRotY = THREE.MathUtils.lerp(0, 0.785, t1);
          targetRotX = THREE.MathUtils.lerp(0, 0.12, t1);
          targetCameraZ = 5.0;
        } else {
          // Beat 2 (progress 1.0) -> Beat 3 (progress 2.0+):
          // Twisting from 45 deg back to facing user (0 rad), camera zooms in for visor inspect (5.0 -> 4.3)
          const t2 = Math.min(Math.max(progress - 1.0, 0), 1);
          targetRotY = THREE.MathUtils.lerp(0.785, 0, t2);
          targetRotX = THREE.MathUtils.lerp(0.12, 0, t2);
          targetCameraZ = THREE.MathUtils.lerp(5.0, 4.3, t2);
        }

        // Surprised Tap/Inspect interaction (Beats 1-3 only)
        if (inspectState.active) {
          const elapsed = performance.now() - inspectState.startTime;
          const inspectProg = Math.min(elapsed / inspectState.duration, 1.0);
          if (inspectProg < 1.0) {
            targetRotX += -0.26 * Math.sin(inspectProg * Math.PI);
            targetRotY += Math.sin(inspectProg * Math.PI * 4) * 0.25 * (1 - inspectProg);
          } else {
            inspectState.active = false;
          }
        }

        // Apply smooth lerp for rotations and camera
        mascotGroup.rotation.y = THREE.MathUtils.lerp(mascotGroup.rotation.y, targetRotY, 0.09);
        mascotGroup.rotation.x = THREE.MathUtils.lerp(mascotGroup.rotation.x, targetRotX, 0.09);
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.08);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, 0.08);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCameraZ, 0.08);
      } else {
        // =========================================================================
        // BEAT 4 DUAL-MODEL EVASION BEHAVIOR (Strictly Isolated to Beat 4)
        // =========================================================================
        // Dual model management: V1 squash to zero, V2 pop up with rubber overshoot
        modelWrapperV1.scale.setScalar(
          THREE.MathUtils.lerp(modelWrapperV1.scale.x, 0, 0.25)
        );

        // Rubber overshoot spring physics on V2
        const targetScaleV2 = 0.35 * mobileMultiplier;
        v2Spring.velocity += (targetScaleV2 - v2Spring.current) * 0.16;
        v2Spring.velocity *= 0.72; // damping factor
        v2Spring.current += v2Spring.velocity;
        modelWrapperV2.scale.setScalar(Math.max(0, v2Spring.current));

        mascotGroup.scale.setScalar(1.0);

        // Slow continuous rotation
        mascotGroup.rotation.y += delta * 0.5;
        mascotGroup.rotation.x = THREE.MathUtils.lerp(mascotGroup.rotation.x, 0, 0.1);

        // Subtle floating sine wave on Y position
        const floatY = (isMobile ? 0.35 : 0.0) + Math.sin(elapsedTime * 2.2) * 0.12;
        mascotGroup.position.y = THREE.MathUtils.lerp(mascotGroup.position.y, floatY, 0.12);

        // Camera Z reset to 5.0, X and Y reset to 0
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.08);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, 0.08);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.0, 0.08);

        // Cursor Evasion Behavior:
        // Base position X = -2.5 (Left side)
        // If mousePos.x < 0 (cursor on left), quickly dodge to screen-right (+2.4)
        // If mousePos.x >= 0, return to screen-left (-2.5)
        const baseX = isMobile ? -1.3 : -2.5;
        const dodgeX = isMobile ? 1.3 : 2.4;
        const targetPosX = mousePos.x < 0 ? dodgeX : baseX;
        mascotGroup.position.x = THREE.MathUtils.lerp(mascotGroup.position.x, targetPosX, 0.12);
      }

      // Synchronized Studio Lighting Rig
      const targetLightRotY = (mascotGroup.rotation.y * 0.85) + (mousePos.x * 0.25);
      const targetLightRotX = mousePos.y * 0.15;
      lightingRig.rotation.y = THREE.MathUtils.lerp(lightingRig.rotation.y, targetLightRotY, 0.08);
      lightingRig.rotation.x = THREE.MathUtils.lerp(lightingRig.rotation.x, targetLightRotX, 0.08);

      // Update 3D Magnetic Dot Grid with Soft Contact Shadows
      dotGrid.update(camera, mousePos, isMobile, mascotGroup.position, touchAttractor);

      renderer.render(scene, camera);
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        clock.start();
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(renderLoop);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    renderLoop();

    // 11. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleTap);

      dotGrid.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [canvasId]);

  return (
    <canvas
      id={canvasId}
      ref={canvasRef}
      className={className}
    />
  );
};

export default SceneStage;
