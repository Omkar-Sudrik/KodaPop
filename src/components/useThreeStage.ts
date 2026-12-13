import { useEffect } from 'react';
import * as THREE from 'three';
import { createProceduralMascot } from './proceduralMascot';

/**
 * useThreeStage Hook
 * Attaches the complete Project Nova 3D Scene to `<canvas id="three-stage">`.
 * Features:
 * - Procedural PMREM Virtual Studio (Zero external HDR downloads)
 * - Parallel Studios 3-point lighting model (Key softbox + 2 rim lights)
 * - Procedural Red Panda Mascot with Tech Visor & Transmission Glass
 * - Cursor & Gyro Parallax (±18°)
 * - Tap Raycaster for "Surprised Inspect" reaction
 * - 4-Beat Scroll Choreography synchronized with page scroll depth
 */
export function useThreeStage(canvasId: string = 'three-stage'): void {
  useEffect(() => {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    if (!canvas) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5);

    // 2. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });

    const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 3. Studio Lighting (Parallel Studios Formula)
    const ambientLight = new THREE.AmbientLight(0xfff5b8, 0.95);
    scene.add(ambientLight);

    // Key Softbox at [-2.2, 2.0, 2.0]
    const keySoftbox = new THREE.DirectionalLight(0xfff8e7, 3.2);
    keySoftbox.position.set(-2.2, 2.0, 2.0);
    keySoftbox.castShadow = true;
    keySoftbox.shadow.mapSize.width = 1024;
    keySoftbox.shadow.mapSize.height = 1024;
    scene.add(keySoftbox);

    // Left Rim Strip Light at [3.0, 0.4, 1.2]
    const leftRimLight = new THREE.DirectionalLight(0xffe5b4, 4.5);
    leftRimLight.position.set(3.0, 0.4, 1.2);
    scene.add(leftRimLight);

    // Right Rim Strip Light at [-3.0, -0.8, -1.0]
    const rightRimLight = new THREE.DirectionalLight(0xffa066, 3.0);
    rightRimLight.position.set(-3.0, -0.8, -1.0);
    scene.add(rightRimLight);

    // 4. In-Memory PMREM Procedural Environment Map (0 KB network request)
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

    // 5. Create Procedural Red Panda Mascot
    const mascot = createProceduralMascot();
    scene.add(mascot.root);

    const isMobileInitial = window.innerWidth < 768;
    mascot.root.position.set(isMobileInitial ? 0 : 1.4, isMobileInitial ? 0.95 : -0.2, 0);

    // 6. Mouse & Device Parallax Tracking (±18° max tilt)
    const mousePos = { x: 0, y: 0 };

    const handlePointerMove = (e: MouseEvent) => {
      mousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        mousePos.x = Math.max(Math.min(e.gamma / 30, 1), -1);
        mousePos.y = Math.max(Math.min((e.beta - 45) / 30, 1), -1);
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });

    // 7. Raycaster Tap Detection for "Surprised Inspect"
    const raycaster = new THREE.Raycaster();
    const tapVector = new THREE.Vector2();
    const inspectState = {
      active: false,
      startTime: 0,
      duration: 1200,
    };

    const handleCanvasClick = (e: MouseEvent | TouchEvent) => {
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
        inspectState.active = true;
        inspectState.startTime = performance.now();
      }
    };

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('touchstart', handleCanvasClick, { passive: true });

    // 8. Window Resize Handling
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);

      const mobile = window.innerWidth < 768;
      mascot.root.position.x = mobile ? 0 : 1.4;
      mascot.root.position.y = mobile ? 0.95 : -0.2;
    };

    window.addEventListener('resize', handleResize);

    // 9. Animation & 4-Beat Scroll Choreography Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      animationFrameId = requestAnimationFrame(renderLoop);

      const elapsedTime = clock.getElapsedTime();

      // Calculate scroll progress (0.0 to 1.0)
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollP = scrollHeight > 0
        ? Math.min(Math.max(window.scrollY / scrollHeight, 0), 1)
        : 0;

      // Parallax offsets (±18° max)
      const targetParallaxX = mousePos.y * 0.22;
      const targetParallaxY = mousePos.x * 0.314;

      // Responsive base offsets
      const isMobile = window.innerWidth < 768;
      const baseDesktopX = 1.4;
      const baseMobileX = 0;
      const baseDesktopY = -0.2;
      const baseMobileY = 0.95;

      // 4-BEAT CHOREOGRAPHY
      let targetRotY = 0;
      let targetRotX = 0;
      let targetPosY = isMobile ? baseMobileY : baseDesktopY;
      let targetPosX = isMobile ? baseMobileX : baseDesktopX;
      let targetVisorZ = 0.78;
      let targetCoreLight = 0.2;
      let targetLeftArmRotZ = 0.2;
      let targetScaleY = 1.0;
      let targetScaleXZ = 1.0;

      if (scrollP <= 0.25) {
        // Beat 1 (0.00 - 0.25): Idle Wave + Relatable fatigue
        const p1 = scrollP / 0.25;
        targetRotY = (p1 * 0.1) + targetParallaxY;
        targetPosY = (isMobile ? baseMobileY : baseDesktopY) + Math.sin(elapsedTime * 1.8) * 0.06;
        targetLeftArmRotZ = 0.2 + Math.sin(elapsedTime * 3.5) * 0.25;
      } else if (scrollP > 0.25 && scrollP <= 0.5) {
        // Beat 2 (0.25 - 0.50): 45° twist presenting solution card
        const p2 = (scrollP - 0.25) / 0.25;
        targetRotY = THREE.MathUtils.lerp(0.1, -Math.PI / 4, p2) + targetParallaxY;
        targetPosY = (isMobile ? baseMobileY : baseDesktopY) + Math.sin(elapsedTime * 1.5) * 0.04;
        targetLeftArmRotZ = THREE.MathUtils.lerp(0.2, 0.95, p2);
        targetPosX = isMobile ? baseMobileX : 1.35;
      } else if (scrollP > 0.5 && scrollP <= 0.75) {
        // Beat 3 (0.50 - 0.75): Visor forward (+4.5mm) & Golden Logic Core glow
        const p3 = (scrollP - 0.5) / 0.25;
        targetRotY = THREE.MathUtils.lerp(-Math.PI / 4, 0, p3) + targetParallaxY;
        targetRotX = targetParallaxX;
        targetPosX = isMobile ? baseMobileX : 1.3;
        targetPosY = isMobile ? baseMobileY : baseDesktopY;
        targetVisorZ = THREE.MathUtils.lerp(0.78, 1.15, p3);
        targetCoreLight = THREE.MathUtils.lerp(0.2, 2.4, p3);
      } else {
        // Beat 4 (0.75 - 1.00): Sky-drop squash landing atop CTA button
        const p4 = (scrollP - 0.75) / 0.25;
        targetPosX = 0; // Centered directly above CTA button
        if (p4 < 0.65) {
          // Arching upward before impact
          targetPosY = THREE.MathUtils.lerp(isMobile ? baseMobileY : baseDesktopY, 1.3, p4 / 0.65);
          targetScaleY = 1.15;
          targetScaleXZ = 0.92;
        } else {
          // Squash landing atop the button
          const impactP = (p4 - 0.65) / 0.35;
          targetPosY = THREE.MathUtils.lerp(1.3, isMobile ? 0.45 : 0.45, impactP);
          const squash = Math.sin(impactP * Math.PI) * 0.28;
          targetScaleY = 1.0 - squash;
          targetScaleXZ = 1.0 + squash * 0.5;
        }
      }

      // SURPRISED INSPECT (Tap Reaction)
      if (inspectState.active) {
        const elapsed = performance.now() - inspectState.startTime;
        const progress = elapsed / inspectState.duration;

        if (progress < 1.0) {
          const perkUp = Math.sin(progress * Math.PI) * 0.26;
          targetRotX += perkUp;
          targetRotY += Math.sin(progress * Math.PI * 4) * 0.25;
          targetPosY += Math.sin(progress * Math.PI) * 0.12;
        } else {
          inspectState.active = false;
        }
      }

      // Smooth buttery lerping
      mascot.root.rotation.y = THREE.MathUtils.lerp(mascot.root.rotation.y, targetRotY, 0.08);
      mascot.root.rotation.x = THREE.MathUtils.lerp(mascot.root.rotation.x, targetRotX, 0.08);
      mascot.root.position.y = THREE.MathUtils.lerp(mascot.root.position.y, targetPosY, 0.08);
      mascot.root.position.x = THREE.MathUtils.lerp(mascot.root.position.x, targetPosX, 0.08);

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

      // Tail gentle idle sway
      mascot.tailSegments.forEach((seg: THREE.Mesh, i: number) => {
        seg.rotation.z = Math.sin(elapsedTime * 2.0 + i * 0.4) * 0.1;
      });

      renderer.render(scene, camera);
    };

    renderLoop();

    // 10. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('touchstart', handleCanvasClick);

      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [canvasId]);
}

