export type MinigameSceneMode =
  | 'power-grid'
  | 'cargo-conveyor'
  | 'security-hack'
  | 'payload-delivery'
  | 'hacker-defense-boss';

export interface StageVisualConfig {
  levelId: number;
  stepIndex: number;
  sceneMode: MinigameSceneMode;
  worldBadge: string;
  stageTitle: string;
  stageSubtitle: string;
  bgAssetPath: string;
  fallbackAssetPath: string;
  mascotPlacement: {
    bottomPercent: number;
    leftPercent: number;
    heightPx: number;
    flipX?: boolean;
  };
  fxTarget: {
    xPercent: number;
    yPercent: number;
  };
}

export const WORLD_NAMES: Record<number, string> = {
  1: 'Foundations & Variables',
  2: 'Conditionals & Booleans',
  3: 'Loops & Iteration',
  4: 'Collections & Intel',
  5: 'Functions & Error Shields',
};

const STEP_MODES: Record<
  number,
  {
    mode: MinigameSceneMode;
    slug: string;
    legacyFallback: string;
    title: string;
    subtitle: string;
    mascotPlacement: { bottomPercent: number; leftPercent: number; heightPx: number };
    fxTarget: { xPercent: number; yPercent: number };
  }
> = {
  1: {
    mode: 'power-grid',
    slug: 'step_1_power_grid.png',
    legacyFallback: '/assets/pixel/bg_power_grid.png',
    title: 'STAGE 1 • THE POWER GRID',
    subtitle: 'Help Koda charge the core with exact state values.',
    mascotPlacement: { bottomPercent: 18, leftPercent: 16, heightPx: 78 },
    fxTarget: { xPercent: 64, yPercent: 46 },
  },
  2: {
    mode: 'cargo-conveyor',
    slug: 'step_2_cargo_conveyor.png',
    legacyFallback: '/assets/pixel/bg_cargo_conveyor.png',
    title: 'STAGE 2 • THE CARGO CONVEYOR',
    subtitle: 'Help Koda scan & trace every moving package.',
    mascotPlacement: { bottomPercent: 16, leftPercent: 14, heightPx: 74 },
    fxTarget: { xPercent: 60, yPercent: 52 },
  },
  3: {
    mode: 'security-hack',
    slug: 'step_3_security_hack.png',
    legacyFallback: '/assets/pixel/bg_security_hack.png',
    title: 'STAGE 3 • THE SECURITY HACK',
    subtitle: 'Help Koda patch the logic glitch & unlock the gate.',
    mascotPlacement: { bottomPercent: 19, leftPercent: 17, heightPx: 76 },
    fxTarget: { xPercent: 68, yPercent: 48 },
  },
  4: {
    mode: 'payload-delivery',
    slug: 'step_4_payload_delivery.png',
    legacyFallback: '/assets/pixel/bg_payload_delivery.png',
    title: 'STAGE 4 • THE PAYLOAD DELIVERY',
    subtitle: 'Help Koda feed inputs & collect the output capsule.',
    mascotPlacement: { bottomPercent: 17, leftPercent: 15, heightPx: 76 },
    fxTarget: { xPercent: 65, yPercent: 50 },
  },
  5: {
    mode: 'hacker-defense-boss',
    slug: 'step_5_boss_arena.png',
    legacyFallback: '/assets/pixel/bg_boss_arena.png',
    title: 'STAGE 5 • HACKER DEFENSE BOSS',
    subtitle: 'Help Koda shatter the Boss Sentinel firewall shields!',
    mascotPlacement: { bottomPercent: 18, leftPercent: 15, heightPx: 82 },
    fxTarget: { xPercent: 72, yPercent: 44 },
  },
};

export function getStageVisualConfig(levelId: number, rawStepIndex: number): StageVisualConfig {
  const safeLevel = Math.min(Math.max(levelId || 1, 1), 10);
  const safeStep =
    rawStepIndex >= 1 && rawStepIndex <= 5 ? rawStepIndex : ((rawStepIndex || 0) % 5) + 1;

  const stepMeta = STEP_MODES[safeStep] || STEP_MODES[1];
  const worldBadge = `WORLD ${safeLevel < 10 ? '0' + safeLevel : safeLevel} • STAGE 0${safeStep}`;

  return {
    levelId: safeLevel,
    stepIndex: safeStep,
    sceneMode: stepMeta.mode,
    worldBadge,
    stageTitle: stepMeta.title,
    stageSubtitle: stepMeta.subtitle,
    bgAssetPath: `/assets/pixel/level_${safeLevel}/${stepMeta.slug}`,
    fallbackAssetPath: stepMeta.legacyFallback,
    mascotPlacement: stepMeta.mascotPlacement,
    fxTarget: stepMeta.fxTarget,
  };
}

export const MASCOT_POSE_ASSETS = {
  editing: '/assets/pixel/panda_idle.png',
  running: '/assets/pixel/panda_hack.png',
  success: '/assets/pixel/panda_win.png',
  fail: '/assets/pixel/panda_fail.png',
} as const;

