import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createProceduralMascot, MascotSceneGraph } from './proceduralMascot';

interface MascotCanvasProps {
  /** Scroll progress through the landing page (0.0 to 1.0) */
  scrollProgress?: number;
  /** Callback when user taps/clicks the mascot */
  onMascotInspect?: () => void;
}

/**
 * MascotCanvas
 * Fixed Three.js WebGL canvas running behind the HTML content layer.
 * Includes PMREM procedural studio lighting, mouse/gyro parallax (±18°),
 * 4-Beat scroll choreography interpolation, and "Surprised Inspect" tap reaction.
 */
export const MascotCanvas: React.FC<MascotCanvasProps> = ({
  scrollProgress: externalScrollProgress,
  onMascotInspect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<MascotSceneGraph | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const inspectStateRef = useRef<{
    active: boolean;
    startTime: number;
    duration: number;
  }>({
    active: false,
    startTime: 0,
    duration: 1200, // 1.2s inspect reaction
  });

  // Keep scrollProgress ref in sync
  useEffect(() => {
    if (typeof externalScrollProgress === 'number') {
      scrollProgressRef.current = externalScrollProgress;
    }
  }, [externalScrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Renderer Setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5.2); // Physical scale ~52mm framing

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });

    // Cap DPR at 2.0 to balance sharpness and GPU fill-rate
    const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 2. Procedural Studio Lighting (Parallel Studios Formula)
    // Ambient fill
    const ambientLight = new THREE.AmbientLight(0xfff5b8, 0.9);
    scene.add(ambientLight);

    // Key Softbox at [-22, 20, 20] -> scaled down to units [-2.2, 2.0, 2.0]
    const keySoftbox = new THREE.DirectionalLight(0xfff8e7, 3.2);
    keySoftbox.position.set(-2.2, 2.0, 2.0);
    keySoftbox.castShadow = true;
    keySoftbox.shadow.mapSize.width = 1024;
    keySoftbox.shadow.mapSize.height = 1024;
    keySoftbox.shadow.camera.near = 0.5;
    keySoftbox.shadow.camera.far = 10;
    scene.add(keySoftbox);

    // Left Rim Strip Light at [30, 4, 12] -> [3.0, 0.4, 1.2]
    const leftRimLight = new THREE.DirectionalLight(0xffe5b4, 4.5);
    leftRimLight.position.set(3.0, 0.4, 1.2);
    scene.add(leftRimLight);

    // Right Rim Strip Light at [-30, -8, -10] -> [-3.0, -0.8, -1.0]
    const rightRimLight = new THREE.DirectionalLight(0xffa066, 3.0);
    rightRimLight.position.set(-3.0, -0.8, -1.0);
    scene.add(rightRimLight);

    // 3. PMREM Procedural Environment Map (Zero external .hdr downloads)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#FFF5B8');
    const envKey = new THREE.DirectionalLight(0xfff8e7, 3.5);
    envKey.position.set(-4, 4, 4);
    envScene.add(envKey);

    const envRim = new THREE.DirectionalLight(0xffe5b4, 5.0);
    envRim.position.set(4, 1, 2);
    envScene.add(envRim);

    const envMap = pmremGenerator.fromScene(envScene).texture;
    scene.environment = envMap;

    // 4. Create Procedural Mascot
    const mascot = createProceduralMascot();
    scene.add(mascot.root);
    mascotRef.current = mascot;

    // Initial position: center-right for Beat 1
    const isMobile = window.innerWidth < 768;
    mascot.root.position.set(isMobile ? 0 : 0.65, -0.2, 0);

    // 5. Mouse & Gyro Parallax Listener (±18° max tilt)
    const handlePointerMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      mousePosRef.current.x = normX;
      mousePosRef.current.y = normY;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        // Clamp mobile tilt
        mousePosRef.current.x = Math.max(Math.min(e.gamma / 30, 1), -1);
        mousePosRef.current.y = Math.max(Math.min((e.beta - 45) / 30, 1), -1);
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });

    // 6. Raycaster & Tap Detection for "Surprised Inspect"
    const raycaster = new THREE.Raycaster();
    const tapVector = new THREE.Vector2();

    const triggerInspect = () => {
      inspectStateRef.current = {
        active: true,
        startTime: performance.now(),
        duration: 1200,
      };
      if (onMascotInspect) {
        onMascotInspect();
      }
    };

    const handleWindowTap = (e: MouseEvent | TouchEvent) => {
      // Ignore if user tapped a real interactive DOM button/input/link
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
      const intersects = raycaster.intersectObjects(mascot.root.children, true);

      if (intersects.length > 0) {
        triggerInspect();
      }
    };

    window.addEventListener('click', handleWindowTap);
    window.addEventListener('touchstart', handleWindowTap, { passive: true });

    // 7. Window Resize Handler
    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Reposition mascot based on mobile vs desktop
      const mobile = window.innerWidth < 768;
      if (mascot.root) {
        mascot.root.position.x = mobile ? 0 : 0.65;
      }
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation & Choreography Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      animationFrameId = requestAnimationFrame(renderLoop);

      const elapsedTime = clock.getElapsedTime();
      const scrollP = scrollProgressRef.current;
      const mouse = mousePosRef.current;

      // Parallax rotation: ±18 deg (0.314 rad) smoothly lerped
      const targetParallaxX = mouse.y * 0.22;
      const targetParallaxY = mouse.x * 0.314;

      // 4-BEAT CHOREOGRAPHY STATE MACHINE
      // Beat 1 (0.00 - 0.25): Idle Wave + Relatable fatigue
      // Beat 2 (0.25 - 0.50): 45 deg twist presenting solution bubble
      // Beat 3 (0.50 - 0.75): Visor translates forward (+4.5mm), glowing logic core
      // Beat 4 (0.75 - 1.00): Sky-drop squash landing atop CTA button

      let targetRotY = 0;
      let targetRotX = 0;
      let targetPosY = -0.2;
      let targetVisorZ = 0.78;
      let targetCoreLight = 0.2;
      let targetLeftArmRotZ = 0.2;
      let targetScaleY = 1.0;
      let targetScaleXZ = 1.0;

      if (scrollP <= 0.25) {
        // Beat 1: Idle Wave
        const p1 = scrollP / 0.25;
        targetRotY = (p1 * 0.1) + targetParallaxY;
        targetPosY = -0.2 + Math.sin(elapsedTime * 1.8) * 0.06;
        // Soft waving arm
        targetLeftArmRotZ = 0.2 + Math.sin(elapsedTime * 3.5) * 0.25;
      } else if (scrollP > 0.25 && scrollP <= 0.5) {
        // Beat 2: 45° Twist toward left
        const p2 = (scrollP - 0.25) / 0.25;
        targetRotY = THREE.MathUtils.lerp(0.1, -Math.PI / 4, p2) + targetParallaxY;
        targetPosY = -0.2 + Math.sin(elapsedTime * 1.5) * 0.04;
        // Presenting arm extended outward
        targetLeftArmRotZ = THREE.MathUtils.lerp(0.2, 0.95, p2);
      } else if (scrollP > 0.5 && scrollP <= 0.75) {
        // Beat 3: Visor translate forward (+4.5mm) & Golden Logic Core glow
        const p3 = (scrollP - 0.5) / 0.25;
        targetRotY = THREE.MathUtils.lerp(-Math.PI / 4, 0, p3) + targetParallaxY;
        targetRotX = targetParallaxX;
        // Visor separates forward along Z-axis
        targetVisorZ = THREE.MathUtils.lerp(0.78, 1.15, p3);
        targetCoreLight = THREE.MathUtils.lerp(0.2, 2.4, p3);
      } else {
        // Beat 4: Sky-Drop Squash & Stretch Landing
        const p4 = (scrollP - 0.75) / 0.25;
        if (p4 < 0.7) {
          // Arching upward before impact
          targetPosY = THREE.MathUtils.lerp(-0.2, 0.8, p4 / 0.7);
          targetScaleY = 1.15;
          targetScaleXZ = 0.92;
        } else {
          // Squash landing on button
          const impactP = (p4 - 0.7) / 0.3;
          targetPosY = THREE.MathUtils.lerp(0.8, -0.65, impactP);
          // Squash on impact
          const squashFactor = Math.sin(impactP * Math.PI) * 0.3;
          targetScaleY = 1.0 - squashFactor;
          targetScaleXZ = 1.0 + squashFactor * 0.5;
        }
      }

      // SURPRISED INSPECT STATE (Tap reaction)
      if (inspectStateRef.current.active) {
        const elapsed = performance.now() - inspectStateRef.current.startTime;
        const progress = elapsed / inspectStateRef.current.duration;

        if (progress < 1.0) {
          // Perk up +15° (0.26 rad) with horizontal scan bounce
          const perkUp = Math.sin(progress * Math.PI) * 0.26;
          targetRotX += perkUp;
          targetRotY += Math.sin(progress * Math.PI * 4) * 0.25;
          targetPosY += Math.sin(progress * Math.PI) * 0.12;
        } else {
          inspectStateRef.current.active = false;
        }
      }

      // Smooth interpolation (lerp) for buttery 60fps response
      mascot.root.rotation.y = THREE.MathUtils.lerp(mascot.root.rotation.y, targetRotY, 0.08);
      mascot.root.rotation.x = THREE.MathUtils.lerp(mascot.root.rotation.x, targetRotX, 0.08);
      mascot.root.position.y = THREE.MathUtils.lerp(mascot.root.position.y, targetPosY, 0.08);

      mascot.visorAssembly.position.z = THREE.MathUtils.lerp(
        mascot.visorAssembly.position.z,
        targetVisorZ,
        0.1
      );

      mascot.logicLight.intensity = THREE.MathUtils.lerp(
        mascot.logicLight.intensity,
        targetCoreLight,
        0.1
      );

      mascot.leftArm.rotation.z = THREE.MathUtils.lerp(
        mascot.leftArm.rotation.z,
        targetLeftArmRotZ,
        0.08
      );

      mascot.root.scale.y = THREE.MathUtils.lerp(mascot.root.scale.y, targetScaleY, 0.12);
      mascot.root.scale.x = THREE.MathUtils.lerp(mascot.root.scale.x, targetScaleXZ, 0.12);
      mascot.root.scale.z = THREE.MathUtils.lerp(mascot.root.scale.z, targetScaleXZ, 0.12);

      // Tail subtle idle sway
      mascot.tailSegments.forEach((seg: THREE.Mesh, i: number) => {
        seg.rotation.z = Math.sin(elapsedTime * 2.0 + i * 0.4) * 0.1;
      });

      renderer.render(scene, camera);
    };

    renderLoop();

    // 9. Cleanup & Resource Disposal
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('click', handleWindowTap);
      window.removeEventListener('touchstart', handleWindowTap);
      window.removeEventListener('resize', handleResize);

      pmremGenerator.dispose();
      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onMascotInspect]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-label="Interactive 3D Red Panda Mascot Canvas"
    />
  );
};
