import * as THREE from 'three';

export interface MascotMaterials {
  claySkin: THREE.MeshPhysicalMaterial;
  clayElevated: THREE.MeshPhysicalMaterial;
  creamPatch: THREE.MeshPhysicalMaterial;
  inkDetail: THREE.MeshStandardMaterial;
  visorGlass: THREE.MeshPhysicalMaterial;
  visorFrame: THREE.MeshPhysicalMaterial;
  logicCoreGlow: THREE.MeshStandardMaterial;
}

export interface MascotSceneGraph {
  root: THREE.Group;
  headGroup: THREE.Group;
  visorAssembly: THREE.Group;
  logicCore: THREE.Group;
  logicLight: THREE.PointLight;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  tailSegments: THREE.Mesh[];
  materials: MascotMaterials;
}

/**
 * Procedural Red Panda Mascot with Tech Visor
 * Constructed with MeshPhysicalMaterial, smooth squircle volumes, and 0.05mm bevels.
 * Zero external 3D files required.
 */
export function createProceduralMascot(): MascotSceneGraph {
  const root = new THREE.Group();
  root.name = 'Mascot_Root';

  // 1. Shared Materials conforming to Master Spec
  const claySkin = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8B884'), // Lowkey Apricot Clay
    roughness: 0.62,
    metalness: 0.05,
    clearcoat: 0.12,
    clearcoatRoughness: 0.3,
  });

  const clayElevated = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F5A66B'), // Elevated Clay
    roughness: 0.60,
    metalness: 0.05,
    clearcoat: 0.15,
  });

  const creamPatch = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFF5B8'), // Warm Butter-Cream
    roughness: 0.65,
    metalness: 0.02,
  });

  const inkDetail = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4A3B18'), // Dark Roasted Amber
    roughness: 0.35,
    metalness: 0.1,
  });

  const visorFrame = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3A2D12'), // Dark Matte Leather/Rim
    roughness: 0.45,
    metalness: 0.2,
    clearcoat: 0.2,
  });

  const visorGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    transmission: 0.94,
    opacity: 1,
    transparent: true,
    roughness: 0.06,
    ior: 1.52,
    thickness: 1.2,
  });

  const logicCoreGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF9B54'),
    emissive: new THREE.Color('#FF8C38'),
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  // 2. Pelvis & Body Torso
  const pelvisSpine = new THREE.Group();
  pelvisSpine.name = 'Pelvis_Spine';
  root.add(pelvisSpine);

  // Torso capsule
  const torsoGeom = new THREE.CapsuleGeometry(0.7, 0.75, 16, 24);
  const torso = new THREE.Mesh(torsoGeom, claySkin);
  torso.castShadow = true;
  torso.receiveShadow = true;
  pelvisSpine.add(torso);

  // Belly Patch (Butter-Cream inset)
  const bellyGeom = new THREE.SphereGeometry(0.55, 24, 24);
  bellyGeom.scale(0.85, 1.1, 0.4);
  const belly = new THREE.Mesh(bellyGeom, creamPatch);
  belly.position.set(0, -0.05, 0.48);
  pelvisSpine.add(belly);

  // 3. Head Group (Articulated on Y/X axes)
  const headGroup = new THREE.Group();
  headGroup.name = 'Head_Group';
  headGroup.position.set(0, 0.88, 0.05);
  root.add(headGroup);

  // Head Dome
  const headDomeGeom = new THREE.SphereGeometry(0.78, 32, 32);
  headDomeGeom.scale(1.15, 0.98, 1.05);
  const headDome = new THREE.Mesh(headDomeGeom, claySkin);
  headDome.castShadow = true;
  headDome.receiveShadow = true;
  headGroup.add(headDome);

  // Cheeks (Puffy clay mounds on both sides)
  const cheekGeom = new THREE.SphereGeometry(0.35, 16, 16);
  cheekGeom.scale(1.1, 0.8, 0.8);

  const leftCheek = new THREE.Mesh(cheekGeom, creamPatch);
  leftCheek.position.set(-0.62, -0.22, 0.42);
  leftCheek.rotation.set(0, -0.3, -0.2);
  headGroup.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeom, creamPatch);
  rightCheek.position.set(0.62, -0.22, 0.42);
  rightCheek.rotation.set(0, 0.3, 0.2);
  headGroup.add(rightCheek);

  // Ears (Concentric dual-tone cups)
  const outerEarGeom = new THREE.ConeGeometry(0.38, 0.55, 16);
  outerEarGeom.scale(1.0, 1.0, 0.5);

  const innerEarGeom = new THREE.ConeGeometry(0.24, 0.4, 16);
  innerEarGeom.scale(1.0, 1.0, 0.4);

  const leftOuterEar = new THREE.Mesh(outerEarGeom, clayElevated);
  leftOuterEar.position.set(-0.65, 0.72, -0.05);
  leftOuterEar.rotation.set(-0.1, 0.2, 0.45);
  headGroup.add(leftOuterEar);

  const leftInnerEar = new THREE.Mesh(innerEarGeom, creamPatch);
  leftInnerEar.position.set(-0.63, 0.68, 0.04);
  leftInnerEar.rotation.set(-0.1, 0.2, 0.45);
  headGroup.add(leftInnerEar);

  const rightOuterEar = new THREE.Mesh(outerEarGeom, clayElevated);
  rightOuterEar.position.set(0.65, 0.72, -0.05);
  rightOuterEar.rotation.set(-0.1, -0.2, -0.45);
  headGroup.add(rightOuterEar);

  const rightInnerEar = new THREE.Mesh(innerEarGeom, creamPatch);
  rightInnerEar.position.set(0.63, 0.68, 0.04);
  rightInnerEar.rotation.set(-0.1, -0.2, -0.45);
  headGroup.add(rightInnerEar);

  // Snout & Nose
  const snoutGeom = new THREE.SphereGeometry(0.32, 24, 24);
  snoutGeom.scale(1.2, 0.85, 1.0);
  const snout = new THREE.Mesh(snoutGeom, creamPatch);
  snout.position.set(0, -0.15, 0.7);
  headGroup.add(snout);

  const noseGeom = new THREE.SphereGeometry(0.12, 16, 16);
  noseGeom.scale(1.2, 0.8, 0.7);
  const nose = new THREE.Mesh(noseGeom, inkDetail);
  nose.position.set(0, -0.05, 0.98);
  headGroup.add(nose);

  // Eyes (Glossy Dark Beads behind visor)
  const eyeGeom = new THREE.SphereGeometry(0.1, 16, 16);
  const leftEye = new THREE.Mesh(eyeGeom, inkDetail);
  leftEye.position.set(-0.35, 0.08, 0.73);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeom, inkDetail);
  rightEye.position.set(0.35, 0.08, 0.73);
  headGroup.add(rightEye);

  // 4. Visor Assembly (Detachable Z-axis group for Beat 3 explode)
  const visorAssembly = new THREE.Group();
  visorAssembly.name = 'Visor_Assembly';
  visorAssembly.position.set(0, 0.08, 0.78);
  headGroup.add(visorAssembly);

  // Visor Strap
  const strapGeom = new THREE.TorusGeometry(0.85, 0.05, 12, 32);
  strapGeom.scale(1.08, 0.9, 1.0);
  const strap = new THREE.Mesh(strapGeom, visorFrame);
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, 0, -0.4);
  visorAssembly.add(strap);

  // Goggle Frame (Neo-Clay Squircle rims)
  const goggleRimGeom = new THREE.TorusGeometry(0.24, 0.055, 16, 28);
  const leftGoggleRim = new THREE.Mesh(goggleRimGeom, visorFrame);
  leftGoggleRim.position.set(-0.35, 0, 0.04);
  visorAssembly.add(leftGoggleRim);

  const rightGoggleRim = new THREE.Mesh(goggleRimGeom, visorFrame);
  rightGoggleRim.position.set(0.35, 0, 0.04);
  visorAssembly.add(rightGoggleRim);

  // Goggle Bridge
  const bridgeGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.22, 12);
  const bridge = new THREE.Mesh(bridgeGeom, visorFrame);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.04, 0.05);
  visorAssembly.add(bridge);

  // Goggle Lenses (Physical transmission glass)
  const lensGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 24);
  const leftLens = new THREE.Mesh(lensGeom, visorGlass);
  leftLens.rotation.x = Math.PI / 2;
  leftLens.position.set(-0.35, 0, 0.05);
  visorAssembly.add(leftLens);

  const rightLens = new THREE.Mesh(lensGeom, visorGlass);
  rightLens.rotation.x = Math.PI / 2;
  rightLens.position.set(0.35, 0, 0.05);
  visorAssembly.add(rightLens);

  // 5. Logic Core (Revealed when Visor extends forward in Beat 3)
  const logicCore = new THREE.Group();
  logicCore.name = 'Logic_Core';
  logicCore.position.set(0, -0.05, 0.55);
  headGroup.add(logicCore);

  const microBoardGeom = new THREE.BoxGeometry(0.3, 0.18, 0.06);
  const microBoard = new THREE.Mesh(microBoardGeom, inkDetail);
  logicCore.add(microBoard);

  const coreNodeGeom = new THREE.SphereGeometry(0.08, 16, 16);
  const coreNode = new THREE.Mesh(coreNodeGeom, logicCoreGlow);
  coreNode.position.set(0, 0, 0.05);
  logicCore.add(coreNode);

  const logicLight = new THREE.PointLight(0xff9b54, 0.2, 2.5);
  logicLight.position.set(0, 0, 0.15);
  logicCore.add(logicLight);

  // 6. Arms & Paws
  const armGeom = new THREE.CapsuleGeometry(0.18, 0.45, 12, 16);

  const leftArm = new THREE.Group();
  leftArm.name = 'Arms_Left';
  leftArm.position.set(-0.8, 0.2, 0.05);
  const leftArmMesh = new THREE.Mesh(armGeom, claySkin);
  leftArmMesh.position.set(0, -0.22, 0.1);
  leftArmMesh.rotation.set(0.3, 0, 0.2);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.name = 'Arms_Right';
  rightArm.position.set(0.8, 0.2, 0.05);
  const rightArmMesh = new THREE.Mesh(armGeom, claySkin);
  rightArmMesh.position.set(0, -0.22, 0.1);
  rightArmMesh.rotation.set(0.3, 0, -0.2);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // 7. Feet / Legs
  const legGeom = new THREE.CapsuleGeometry(0.22, 0.35, 12, 16);
  const leftLeg = new THREE.Mesh(legGeom, clayElevated);
  leftLeg.position.set(-0.45, -0.85, 0.15);
  leftLeg.rotation.set(0.4, 0, 0.15);
  pelvisSpine.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeom, clayElevated);
  rightLeg.position.set(0.45, -0.85, 0.15);
  rightLeg.rotation.set(0.4, 0, -0.15);
  pelvisSpine.add(rightLeg);

  // 8. Segmented Tail (5 articulated concentric clay rings)
  const tailGroup = new THREE.Group();
  tailGroup.name = 'Segmented_Tail';
  tailGroup.position.set(0, -0.6, -0.5);
  pelvisSpine.add(tailGroup);

  const tailSegments: THREE.Mesh[] = [];
  const segmentCount = 5;

  for (let i = 0; i < segmentCount; i++) {
    const radius = 0.25 - i * 0.025;
    const length = 0.28;
    const segGeom = new THREE.CylinderGeometry(radius * 0.85, radius, length, 16);
    const segMat = i % 2 === 0 ? claySkin : clayElevated;
    const segMesh = new THREE.Mesh(segGeom, segMat);
    segMesh.castShadow = true;

    segMesh.position.set(
      0,
      i * 0.22 + 0.1,
      -i * 0.18 - Math.sin((i / segmentCount) * Math.PI) * 0.15
    );
    segMesh.rotation.set(-0.6 - i * 0.12, 0, 0);

    tailGroup.add(segMesh);
    tailSegments.push(segMesh);
  }

  return {
    root,
    headGroup,
    visorAssembly,
    logicCore,
    logicLight,
    leftArm,
    rightArm,
    tailSegments,
    materials: {
      claySkin,
      clayElevated,
      creamPatch,
      inkDetail,
      visorGlass,
      visorFrame,
      logicCoreGlow,
    },
  };
}

