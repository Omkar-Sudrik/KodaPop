// ============================================================================
// PROJECT NOVA: PERSISTENT PROGRESSION & STATE STORE
// Ground truth specification following Subagent 1 Examples (1–25)
// ============================================================================

import {
  normalizeDifficultyTier,
  normalizeDifficultyKey,
  NormalizedDifficulty,
} from '../data/puzzleCurriculum';

export const PROGRESS_STORAGE_KEY = 'nova_progress_v1';
export const DIFFICULTY_STORAGE_KEY = 'nova_difficulty';
export const SETTING_DIFFICULTY_STORAGE_KEY = 'nova_setting_difficulty';

export interface NovaProgress {
  version: 1;
  unlockedLevel: number;
  completedLevels: number[];
  completedSteps: Record<number, number[]>;
  totalXP: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedLevel: number;
  lastPlayedStep: number;
  updatedAt: string;
}

export const DEFAULT_PROGRESS: NovaProgress = {
  version: 1,
  unlockedLevel: 1,
  completedLevels: [],
  completedSteps: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [] },
  totalXP: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastPlayedLevel: 1,
  lastPlayedStep: 0,
  updatedAt: new Date().toISOString(),
};

/**
 * Dispatches a window custom event to notify all components of progress changes.
 */
function broadcastProgress(progress: NovaProgress): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<NovaProgress>('nova-progress-updated', { detail: progress })
    );
  }
}

/**
 * Sanitizes and normalizes loaded progress to prevent corrupt or incomplete states.
 */
function sanitizeProgress(raw: Partial<NovaProgress> | null): NovaProgress {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, updatedAt: new Date().toISOString() };
  }

  const unlocked = Math.max(1, Math.min(10, Number(raw.unlockedLevel) || 1));

  const completedLevels = Array.isArray(raw.completedLevels)
    ? Array.from(new Set(raw.completedLevels))
        .map(Number)
        .filter((lvl) => lvl >= 1 && lvl <= 10)
        .sort((a, b) => a - b)
    : [];

  const completedSteps: Record<number, number[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
    8: [],
    9: [],
    10: [],
  };

  if (raw.completedSteps && typeof raw.completedSteps === 'object') {
    for (let l = 1; l <= 10; l++) {
      const steps = raw.completedSteps[l];
      if (Array.isArray(steps)) {
        completedSteps[l] = Array.from(new Set(steps))
          .map(Number)
          .filter((s) => s >= 0 && s <= 4)
          .sort((a, b) => a - b);
      }
    }
  }

  const currentStreak = Math.max(0, Number(raw.currentStreak) || 0);
  const bestStreak = Math.max(currentStreak, Number(raw.bestStreak) || 0);
  const totalXP = Math.max(0, Number(raw.totalXP) || 0);
  const lastPlayedLevel = Math.max(1, Math.min(10, Number(raw.lastPlayedLevel) || 1));
  const lastPlayedStep = Math.max(0, Math.min(4, Number(raw.lastPlayedStep) || 0));

  return {
    version: 1,
    unlockedLevel: unlocked,
    completedLevels,
    completedSteps,
    totalXP,
    currentStreak,
    bestStreak,
    lastPlayedLevel,
    lastPlayedStep,
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

/**
 * Loads progress from localStorage with safe fallback on empty or corrupted JSON.
 * Migrates legacy localStorage keys if nova_progress_v1 is not yet present.
 */
export function loadProgress(): NovaProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_PROGRESS };
  }

  try {
    const rawStr = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!rawStr) {
      // Check for legacy keys to preserve any prior player session
      const legacyLevel = Number(localStorage.getItem('nova_unlocked_level') || '1');
      const legacyXP = Number(localStorage.getItem('nova_xp') || '0');
      const legacyStreak = Number(localStorage.getItem('nova_streak') || '0');

      if (legacyLevel > 1 || legacyXP > 0 || legacyStreak > 0) {
        const migrated: NovaProgress = {
          ...DEFAULT_PROGRESS,
          unlockedLevel: Math.max(1, Math.min(5, legacyLevel)),
          totalXP: legacyXP,
          currentStreak: legacyStreak,
          bestStreak: legacyStreak,
          updatedAt: new Date().toISOString(),
        };
        saveProgress(migrated);
        return migrated;
      }

      return { ...DEFAULT_PROGRESS };
    }

    const parsed = JSON.parse(rawStr);
    return sanitizeProgress(parsed);
  } catch (err) {
    console.warn('[progressionStore] Corrupted progression detected in localStorage. Resetting to default.', err);
    saveProgress(DEFAULT_PROGRESS);
    return { ...DEFAULT_PROGRESS };
  }
}

/**
 * Saves sanitized progress to localStorage and broadcasts the update.
 */
export function saveProgress(progress: NovaProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const sanitized = sanitizeProgress({
      ...progress,
      updatedAt: new Date().toISOString(),
    });
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));

    // Also mirror to legacy keys for backward compatibility
    localStorage.setItem('nova_unlocked_level', String(sanitized.unlockedLevel));
    localStorage.setItem('nova_xp', String(sanitized.totalXP));
    localStorage.setItem('nova_streak', String(sanitized.currentStreak));

    broadcastProgress(sanitized);
  } catch (err) {
    console.error('[progressionStore] Failed to write progress to localStorage', err);
  }
}

/**
 * Records a step completion, updating XP (first-time vs practice bonus),
 * streaks, and completedSteps.
 */
export function recordStepSuccess(
  levelId: number,
  stepIndex: number,
  baseXP = 15,
  isFirstTry = true
): { earnedXP: number; nextProgress: NovaProgress } {
  const current = loadProgress();
  const levelSteps = current.completedSteps[levelId] || [];
  const isFirstTimeStep = !levelSteps.includes(stepIndex);

  // Streak update on first try
  let nextStreak = current.currentStreak;
  if (isFirstTry) {
    nextStreak += 1;
  }
  const nextBestStreak = Math.max(nextStreak, current.bestStreak);

  // XP Math:
  // First time step: 100% baseXP + Streak/Fever bonus (+10 if streak >= 5)
  // Replay step: Flat 5 XP practice bonus so players cannot farm infinite XP
  let earnedXP = 0;
  if (isFirstTimeStep) {
    const feverBonus = nextStreak >= 5 ? 10 : 0;
    const streakBonus = nextStreak >= 2 && nextStreak < 5 ? 5 : 0;
    earnedXP = baseXP + feverBonus + streakBonus;
  } else {
    earnedXP = 5; // Practice replay bonus
  }

  const updatedSteps = Array.from(new Set([...levelSteps, stepIndex])).sort((a, b) => a - b);
  const nextCompletedSteps = {
    ...current.completedSteps,
    [levelId]: updatedSteps,
  };

  const nextProgress: NovaProgress = {
    ...current,
    completedSteps: nextCompletedSteps,
    totalXP: current.totalXP + earnedXP,
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    lastPlayedLevel: levelId,
    lastPlayedStep: stepIndex,
  };

  saveProgress(nextProgress);
  return { earnedXP, nextProgress };
}

/**
 * Updates streak on submission attempt.
 * If correct (true), increment streak; if incorrect (false), reset current streak to 0 while preserving bestStreak.
 */
export function recordAttemptResult(isCorrect: boolean): NovaProgress {
  const current = loadProgress();
  if (isCorrect) {
    const nextStreak = current.currentStreak + 1;
    const nextBest = Math.max(nextStreak, current.bestStreak);
    const updated: NovaProgress = {
      ...current,
      currentStreak: nextStreak,
      bestStreak: nextBest,
    };
    saveProgress(updated);
    return updated;
  } else {
    const updated: NovaProgress = {
      ...current,
      currentStreak: 0,
    };
    saveProgress(updated);
    return updated;
  }
}

/**
 * Awards XP from practice drills directly to totalXP and synchronizes progress.
 */
export function awardPracticeXp(xp: number): NovaProgress {
  const current = loadProgress();
  const nextTotal = (Number(current.totalXP) || 0) + xp;
  const updated: NovaProgress = {
    ...current,
    totalXP: nextTotal,
  };
  saveProgress(updated);
  return updated;
}

/**
 * Records Boss victory on Step 5/5 (stepIndex === 4).
 * Unlocks the next level (with replay protection: never downgrades unlockedLevel).
 */
export function recordBossVictory(levelId: number): NovaProgress {
  const current = loadProgress();

  const nextCompletedLevels = Array.from(new Set([...current.completedLevels, levelId])).sort(
    (a, b) => a - b
  );

  // If levelId < 5, unlock levelId + 1 (clamp to 5). Never downgrade unlockedLevel.
  const targetUnlock = Math.min(10, levelId + 1);
  const nextUnlockedLevel = Math.max(current.unlockedLevel, targetUnlock);

  saveSelectedGardenLevel(targetUnlock);

  const updated: NovaProgress = {
    ...current,
    completedLevels: nextCompletedLevels,
    unlockedLevel: nextUnlockedLevel,
    lastPlayedLevel: levelId,
    lastPlayedStep: 4,
  };

  saveProgress(updated);
  return updated;
}

/**
 * Checks if all 5 worlds are conquered.
 */
export function isCourseComplete(progress: NovaProgress): boolean {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((lvl) => progress.completedLevels.includes(lvl));
}

export function isLevelAccessible(levelId: number, progress: NovaProgress): boolean {
  return levelId >= 1 && levelId <= progress.unlockedLevel;
}

export function resolveValidLevel(rawLevel: string | null | undefined, progress: NovaProgress): number {
  if (!rawLevel) return progress.unlockedLevel;
  const parsed = parseInt(rawLevel, 10);
  if (isNaN(parsed) || parsed < 1) {
    return progress.unlockedLevel;
  }
  if (parsed > 10) {
    return progress.unlockedLevel;
  }
  if (!isLevelAccessible(parsed, progress)) {
    return progress.unlockedLevel;
  }
  return parsed;
}

export function saveResumePoint(levelId: number, stepIndex: number): void {
  const current = loadProgress();
  const updated: NovaProgress = {
    ...current,
    lastPlayedLevel: levelId,
    lastPlayedStep: stepIndex,
    updatedAt: new Date().toISOString(),
  };
  saveProgress(updated);
}

export function resetAllProgress(): NovaProgress {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      // Vanguard Protocol: Targeted deletion of progression & economy keys ONLY.
      // STRICTLY PRESERVE authentication, user identity, theme, track, and settings
      // (e.g., nova_auth_token, nova_onboarded, nova_user, nova_display_name, nova_user_prefs, nova_difficulty, nova_setting_difficulty, nova_active_track, nova_mute_audio).
      const PROGRESSION_KEYS = [
        PROGRESS_STORAGE_KEY,
        'nova_active_garden_level',
        'nova_unlocked_level',
        'nova_xp',
        'nova_streak',
        'nova_claimed_daily_quests_v1',
        'nova_gems',
        'nova_hearts',
        'nova_user_seed',
      ];
      PROGRESSION_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch (e) {
      console.warn('[progressionStore] Failed to clear progression keys', e);
    }
  }
  saveSelectedGardenLevel(null);
  const clean: NovaProgress = {
    version: 1,
    unlockedLevel: 1,
    completedLevels: [],
    completedSteps: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [] },
    totalXP: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastPlayedLevel: 1,
    lastPlayedStep: 0,
    updatedAt: new Date().toISOString(),
  };
  saveProgress(clean);
  broadcastProgress(clean);
  return clean;
}

/**
 * Single source of truth for reading normalized difficulty across Onboarding, Home, Profile, and Puzzle.
 */
export function loadDifficultyPreference(): NormalizedDifficulty {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'Beginner';
  }
  try {
    const direct =
      localStorage.getItem(DIFFICULTY_STORAGE_KEY) ||
      localStorage.getItem(SETTING_DIFFICULTY_STORAGE_KEY);
    if (direct) {
      return normalizeDifficultyTier(direct);
    }
    const rawPrefs = localStorage.getItem('nova_user_prefs');
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as { experience?: string };
      if (parsed?.experience) {
        return normalizeDifficultyTier(parsed.experience);
      }
    }
  } catch {
    // Fallback cleanly on malformed storage
  }
  return 'Beginner';
}

/**
 * Single source of truth for saving normalized difficulty consistently to both keys and nova_user_prefs.
 */
export function saveDifficultyPreference(raw: string | null | undefined): NormalizedDifficulty {
  const normalized = normalizeDifficultyTier(raw);
  // Ensure normalized key calculation stays consistent with curriculum engine
  void normalizeDifficultyKey(normalized);

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(DIFFICULTY_STORAGE_KEY, normalized);
      localStorage.setItem(SETTING_DIFFICULTY_STORAGE_KEY, normalized);
      const rawPrefs = localStorage.getItem('nova_user_prefs');
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as Record<string, unknown>;
        localStorage.setItem(
          'nova_user_prefs',
          JSON.stringify({ ...parsed, experience: normalized })
        );
      }
      window.dispatchEvent(
        new CustomEvent<NormalizedDifficulty>('nova-difficulty-updated', { detail: normalized })
      );
    } catch {
      // Ignore storage write errors
    }
  }
  return normalized;
}

export function getStreakBadge(streak: number): {
  label: string;
  isFever: boolean;
  multiplierText: string;
} {
  if (streak >= 5) {
    return {
      label: `${streak}x FEVER`,
      isFever: true,
      multiplierText: `🔥 ${streak}x FEVER`,
    };
  }
  if (streak >= 1) {
    return {
      label: `${streak}x COMBO`,
      isFever: false,
      multiplierText: `🔥 ${streak}x`,
    };
  }
  return {
    label: '1x',
    isFever: false,
    multiplierText: '1x',
  };
}

export type StageNodeStatus = 'completed' | 'active' | 'locked';

export const ACTIVE_GARDEN_LEVEL_KEY = 'nova_active_garden_level';

export interface StageMetadata {
  stageNumber: number;
  stepIndex: number;
  title: string;
  concept: string;
  subtitle: string;
  xpReward: number;
  isBoss: boolean;
  thumbnail: string;
}

export interface WorldGardenTheme {
  levelId: number;
  worldName: string;
  title: string;
  subtitle: string;
  gardenBgClass: string;
  gardenBorderClass: string;
  baseStroke: string;
  completedStroke: string;
  activeStroke: string;
  ambientProps: string[];
  accentHex: string;
  badgeIcon: string;
}

export const WORLD_GARDEN_THEMES: Record<number, WorldGardenTheme> = {
  "1": {
    "levelId": 1,
    "worldName": "Foundations & Variables",
    "title": "Foundations & Variables",
    "subtitle": "Object binding & state updates",
    "gardenBgClass": "bg-[url('/assets/pixel/garden.png')] bg-cover bg-center",
    "gardenBorderClass": "border-stone-300",
    "baseStroke": "#E6D5B8",
    "completedStroke": "#10B981",
    "activeStroke": "#F59E0B",
    "ambientProps": [],
    "accentHex": "#F59E0B",
    "badgeIcon": "01"
  },
  "2": {
    "levelId": 2,
    "worldName": "Conditionals & Booleans",
    "title": "Conditionals & Booleans",
    "subtitle": "Equality & comparison gates",
    "gardenBgClass": "bg-[url('/assets/pixel/garden.png')] bg-cover bg-center",
    "gardenBorderClass": "border-stone-300",
    "baseStroke": "#BAE6FD",
    "completedStroke": "#10B981",
    "activeStroke": "#06B6D4",
    "ambientProps": [],
    "accentHex": "#06B6D4",
    "badgeIcon": "02"
  },
  "3": {
    "levelId": 3,
    "worldName": "Loops & Iteration",
    "title": "Loops & Iteration",
    "subtitle": "Iteration & running totals",
    "gardenBgClass": "bg-[url('/assets/pixel/garden.png')] bg-cover bg-center",
    "gardenBorderClass": "border-stone-300",
    "baseStroke": "#FED7AA",
    "completedStroke": "#10B981",
    "activeStroke": "#EA580C",
    "ambientProps": [],
    "accentHex": "#EA580C",
    "badgeIcon": "03"
  },
  "4": {
    "levelId": 4,
    "worldName": "Collections & Intel",
    "title": "Collections & Intel",
    "subtitle": "Lists, indexing & methods",
    "gardenBgClass": "bg-[url('/assets/pixel/garden.png')] bg-cover bg-center",
    "gardenBorderClass": "border-stone-300",
    "baseStroke": "#BBF7D0",
    "completedStroke": "#059669",
    "activeStroke": "#10B981",
    "ambientProps": [],
    "accentHex": "#10B981",
    "badgeIcon": "04"
  },
  "5": {
    "levelId": 5,
    "worldName": "Functions & Error Shields",
    "title": "Functions & Error Shields",
    "subtitle": "Functions, returns & program flow",
    "gardenBgClass": "bg-[url('/assets/pixel/garden.png')] bg-cover bg-center",
    "gardenBorderClass": "border-stone-300",
    "baseStroke": "#DDD6FE",
    "completedStroke": "#10B981",
    "activeStroke": "#7C3AED",
    "ambientProps": [],
    "accentHex": "#7C3AED",
    "badgeIcon": "05"
  },
  "6": {
    "levelId": 6,
    "worldName": "Smart Lists & Sets",
    "title": "Smart Lists & Sets",
    "subtitle": "Fast comprehensions & collections",
    "gardenBgClass": "bg-[url('/assets/pixel/cyber_facility.png')] bg-cover bg-center",
    "gardenBorderClass": "border-cyan-300",
    "baseStroke": "#A5F3FC",
    "completedStroke": "#0891B2",
    "activeStroke": "#06B6D4",
    "ambientProps": [],
    "accentHex": "#06B6D4",
    "badgeIcon": "06"
  },
  "7": {
    "levelId": 7,
    "worldName": "Pro Functions & Fast Counters",
    "title": "Pro Functions & Fast Counters",
    "subtitle": "Kwargs, lambdas & generators",
    "gardenBgClass": "bg-[url('/assets/pixel/orbital_relay.png')] bg-cover bg-center",
    "gardenBorderClass": "border-violet-300",
    "baseStroke": "#DDD6FE",
    "completedStroke": "#7C3AED",
    "activeStroke": "#8B5CF6",
    "ambientProps": [],
    "accentHex": "#8B5CF6",
    "badgeIcon": "07"
  },
  "8": {
    "levelId": 8,
    "worldName": "Files, JSON & Secret Codes",
    "title": "Files, JSON & Secret Codes",
    "subtitle": "Disk I/O, regex & serialization",
    "gardenBgClass": "bg-[url('/assets/pixel/orbital_relay.png')] bg-cover bg-center",
    "gardenBorderClass": "border-pink-300",
    "baseStroke": "#FBCFE8",
    "completedStroke": "#DB2777",
    "activeStroke": "#EC4899",
    "ambientProps": [],
    "accentHex": "#EC4899",
    "badgeIcon": "08"
  },
  "9": {
    "levelId": 9,
    "worldName": "Timers, RNG & Security Locks",
    "title": "Timers, RNG & Security Locks",
    "subtitle": "Crypto hashing, random & clocks",
    "gardenBgClass": "bg-[url('/assets/pixel/core_citadel.png')] bg-cover bg-center",
    "gardenBorderClass": "border-rose-300",
    "baseStroke": "#FECDD3",
    "completedStroke": "#E11D48",
    "activeStroke": "#F43F5E",
    "ambientProps": [],
    "accentHex": "#F43F5E",
    "badgeIcon": "09"
  },
  "10": {
    "levelId": 10,
    "worldName": "Cyber-Ops Classes",
    "title": "Cyber-Ops Classes",
    "subtitle": "Object-oriented combat bots",
    "gardenBgClass": "bg-[url('/assets/pixel/core_citadel.png')] bg-cover bg-center",
    "gardenBorderClass": "border-amber-300",
    "baseStroke": "#FED7AA",
    "completedStroke": "#D97706",
    "activeStroke": "#F59E0B",
    "ambientProps": [],
    "accentHex": "#F59E0B",
    "badgeIcon": "10"
  }
};

export const STAGE_METADATA_REGISTRY: Record<number, Record<number, StageMetadata>> = {
  "1": {
    "0": {
      "stageNumber": 1,
      "stepIndex": 0,
      "title": "Boot Sequence (print())",
      "concept": "Console Output (print())",
      "subtitle": "Initialize cyber-deck terminal",
      "xpReward": 15,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_1/step_1_power_grid.png"
    },
    "1": {
      "stageNumber": 2,
      "stepIndex": 1,
      "title": "Agent Callsign (Strings)",
      "concept": "String Assignment (=)",
      "subtitle": "Bind operative callsign",
      "xpReward": 15,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_1/step_2_cargo_conveyor.png"
    },
    "2": {
      "stageNumber": 3,
      "stepIndex": 2,
      "title": "Shield & Crit Stats (Int & Float)",
      "concept": "Numeric Data Types",
      "subtitle": "Configure combat parameters",
      "xpReward": 20,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_1/step_3_security_hack.png"
    },
    "3": {
      "stageNumber": 4,
      "stepIndex": 3,
      "title": "Stealth Notes (# Comments)",
      "concept": "Code Comments (#)",
      "subtitle": "Disable noisy siren line",
      "xpReward": 20,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_1/step_4_payload_delivery.png"
    },
    "4": {
      "stageNumber": 5,
      "stepIndex": 4,
      "title": "HUD Telemetry Overload (World 01 Boss)",
      "concept": "State Arithmetic (+, -)",
      "subtitle": "Calculate remaining reactor energy",
      "xpReward": 100,
      "isBoss": true,
      "thumbnail": "/assets/pixel/level_1/step_5_boss_arena.png"
    }
  },
  "2": {
    "0": {
      "stageNumber": 1,
      "stepIndex": 0,
      "title": "Vault Key Check (==)",
      "concept": "Equality Comparison (==)",
      "subtitle": "Verify secret vault PIN",
      "xpReward": 20,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_2/step_1_power_grid.png"
    },
    "1": {
      "stageNumber": 2,
      "stepIndex": 1,
      "title": "Rogue Signal Filter (!=)",
      "concept": "Inequality Operator (!=)",
      "subtitle": "Flag rogue intruder alert",
      "xpReward": 20,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_2/step_2_cargo_conveyor.png"
    },
    "2": {
      "stageNumber": 3,
      "stepIndex": 2,
      "title": "Auto-Medkit Trigger (if / else)",
      "concept": "If / Else Branching",
      "subtitle": "Deploy medkit on critical HP",
      "xpReward": 25,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_2/step_3_security_hack.png"
    },
    "3": {
      "stageNumber": 4,
      "stepIndex": 3,
      "title": "Dual-Key Override (and / or)",
      "concept": "Logical Gates (and / or)",
      "subtitle": "Require keycard and clearance",
      "xpReward": 25,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_2/step_4_payload_delivery.png"
    },
    "4": {
      "stageNumber": 5,
      "stepIndex": 4,
      "title": "Laser Grid Firewall (World 02 Boss)",
      "concept": "Multi-Tier Elif Routing",
      "subtitle": "Heat cooling matrix override",
      "xpReward": 100,
      "isBoss": true,
      "thumbnail": "/assets/pixel/level_2/step_5_boss_arena.png"
    }
  },
  "3": {
    "0": {
      "stageNumber": 1,
      "stepIndex": 0,
      "title": "Brute-Force Pin Cracker (while)",
      "concept": "While Loops",
      "subtitle": "Cycle tumblers while under limit",
      "xpReward": 25,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_3/step_1_power_grid.png"
    },
    "1": {
      "stageNumber": 2,
      "stepIndex": 1,
      "title": "Squad Roster Scan (for)",
      "concept": "For-Loop Sequence Scan",
      "subtitle": "Iterate comms ping across squad",
      "xpReward": 25,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_3/step_2_cargo_conveyor.png"
    },
    "2": {
      "stageNumber": 3,
      "stepIndex": 2,
      "title": "Radar Sweep Waves (range())",
      "concept": "Range Loop Control",
      "subtitle": "Pulse radar sectors 1 through 4",
      "xpReward": 30,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_3/step_3_security_hack.png"
    },
    "3": {
      "stageNumber": 4,
      "stepIndex": 3,
      "title": "Combo Score Accumulator (+=)",
      "concept": "Loop Running Totals",
      "subtitle": "Accumulate combat hit scores",
      "xpReward": 30,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_3/step_4_payload_delivery.png"
    },
    "4": {
      "stageNumber": 5,
      "stepIndex": 4,
      "title": "Detonation Countdown Engine (World 03 Boss)",
      "concept": "Loop Break Interrupt",
      "subtitle": "Abort countdown on defuse signal",
      "xpReward": 100,
      "isBoss": true,
      "thumbnail": "/assets/pixel/level_3/step_5_boss_arena.png"
    }
  },
  "4": {
    "0": {
      "stageNumber": 1,
      "stepIndex": 0,
      "title": "Inventory Hotbar (Lists)",
      "concept": "Creating & Indexing Lists",
      "subtitle": "Equip primary weapon at index 0",
      "xpReward": 30,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_4/step_1_power_grid.png"
    },
    "1": {
      "stageNumber": 2,
      "stepIndex": 1,
      "title": "Loot Drop Pickup (.append())",
      "concept": "Mutating Lists (.append)",
      "subtitle": "Attach plasma core to backpack",
      "xpReward": 30,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_4/step_2_cargo_conveyor.png"
    },
    "2": {
      "stageNumber": 3,
      "stepIndex": 2,
      "title": "Unique Keycards (set())",
      "concept": "Sets & Deduplication",
      "subtitle": "Deduplicate scanned badge access",
      "xpReward": 35,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_4/step_3_security_hack.png"
    },
    "3": {
      "stageNumber": 4,
      "stepIndex": 3,
      "title": "Agent Dossier Lookup (Dictionaries)",
      "concept": "Dictionary Key-Value Lookup",
      "subtitle": "Query operative clearance level",
      "xpReward": 35,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_4/step_4_payload_delivery.png"
    },
    "4": {
      "stageNumber": 5,
      "stepIndex": 4,
      "title": "Encrypted Dossier Decoder (World 04 Boss)",
      "concept": "Safe Dict Access (.get())",
      "subtitle": "Safe fallback port lookup",
      "xpReward": 100,
      "isBoss": true,
      "thumbnail": "/assets/pixel/level_4/step_5_boss_arena.png"
    }
  },
  "5": {
    "0": {
      "stageNumber": 1,
      "stepIndex": 0,
      "title": "Hack Subroutine (def)",
      "concept": "Defining Functions (def)",
      "subtitle": "Declare and call decrypt subroutine",
      "xpReward": 35,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_5/step_1_power_grid.png"
    },
    "1": {
      "stageNumber": 2,
      "stepIndex": 1,
      "title": "Loot Multiplier Return (return)",
      "concept": "Parameters & Return Values",
      "subtitle": "Return doubled reward output",
      "xpReward": 35,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_5/step_2_cargo_conveyor.png"
    },
    "2": {
      "stageNumber": 3,
      "stepIndex": 2,
      "title": "Radar Telemetry Max (Built-Ins)",
      "concept": "Built-In Functions (max / len)",
      "subtitle": "Extract strongest signal reading",
      "xpReward": 40,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_5/step_3_security_hack.png"
    },
    "3": {
      "stageNumber": 4,
      "stepIndex": 3,
      "title": "Uplink Crash Shield (try / except)",
      "concept": "Error Handling (try / except)",
      "subtitle": "Shield parser from packet crash",
      "xpReward": 40,
      "isBoss": false,
      "thumbnail": "/assets/pixel/level_5/step_4_payload_delivery.png"
    },
    "4": {
      "stageNumber": 5,
      "stepIndex": 4,
      "title": "Mainframe Core Override (World 05 Final Boss)",
      "concept": "End-to-End Python Synthesis",
      "subtitle": "Complete core mainframe defense",
      "xpReward": 100,
      "isBoss": true,
      "thumbnail": "/assets/pixel/level_5/step_5_boss_arena.png"
    }
  },
  "6": {
    "0": { "stageNumber": 1, "stepIndex": 0, "title": "Fast Loot Filter (Comprehensions)", "concept": "List Comprehension", "subtitle": "Filter rare items in one line", "xpReward": 25, "isBoss": false, "thumbnail": "/assets/pixel/bg_power_grid.png" },
    "1": { "stageNumber": 2, "stepIndex": 1, "title": "Numbered Squad List (enumerate)", "concept": "Enumerate Loop", "subtitle": "Pair agents with slot numbers", "xpReward": 25, "isBoss": false, "thumbnail": "/assets/pixel/bg_cargo_conveyor.png" },
    "2": { "stageNumber": 3, "stepIndex": 2, "title": "Dual Radar Match (zip)", "concept": "Parallel Iteration (zip)", "subtitle": "Link drones to battery levels", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_security_hack.png" },
    "3": { "stageNumber": 4, "stepIndex": 3, "title": "Command Switchboard (match/case)", "concept": "Structural Pattern Matching", "subtitle": "Route commands with match", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_payload_delivery.png" },
    "4": { "stageNumber": 5, "stepIndex": 4, "title": "Rapid Signal Router (World 06 Boss)", "concept": "Set Deduplication & Routing", "subtitle": "Extract signals and route commands", "xpReward": 100, "isBoss": true, "thumbnail": "/assets/pixel/bg_boss_arena.png" }
  },
  "7": {
    "0": { "stageNumber": 1, "stepIndex": 0, "title": "Default Laser Power (Kwargs)", "concept": "Default Keyword Arguments", "subtitle": "Set laser backup power level", "xpReward": 25, "isBoss": false, "thumbnail": "/assets/pixel/bg_power_grid.png" },
    "1": { "stageNumber": 2, "stepIndex": 1, "title": "Open Squad Comms (*args)", "concept": "Variable Arguments (*args)", "subtitle": "Accept flexible agent radio calls", "xpReward": 25, "isBoss": false, "thumbnail": "/assets/pixel/bg_cargo_conveyor.png" },
    "2": { "stageNumber": 3, "stepIndex": 2, "title": "Threat Level Sorter (lambda)", "concept": "Inline Anonymous Functions", "subtitle": "Sort enemies by danger key", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_security_hack.png" },
    "3": { "stageNumber": 4, "stepIndex": 3, "title": "Live Radar Stream (yield)", "concept": "Memory Generator Streams", "subtitle": "Stream radar pings with yield", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_payload_delivery.png" },
    "4": { "stageNumber": 5, "stepIndex": 4, "title": "Intrusion Tally (World 07 Boss)", "concept": "Fast Collections Counter", "subtitle": "Tally firewall breach attempts", "xpReward": 100, "isBoss": true, "thumbnail": "/assets/pixel/bg_boss_arena.png" }
  },
  "8": {
    "0": { "stageNumber": 1, "stepIndex": 0, "title": "Safe Log Reader (with open)", "concept": "Context Manager File I/O", "subtitle": "Safely read mission log file", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_power_grid.png" },
    "1": { "stageNumber": 2, "stepIndex": 1, "title": "Unpack Agent Save File (json.loads)", "concept": "JSON Data Serialization", "subtitle": "Parse raw text packet into dict", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_cargo_conveyor.png" },
    "2": { "stageNumber": 3, "stepIndex": 2, "title": "Vault Door Check (Path.exists)", "concept": "Filesystem Verification", "subtitle": "Confirm secret key exists on disk", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_security_hack.png" },
    "3": { "stageNumber": 4, "stepIndex": 3, "title": "Passcode Hunter (re.findall)", "concept": "Regular Expressions (Regex)", "subtitle": "Extract 4-digit codes from radio noise", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_payload_delivery.png" },
    "4": { "stageNumber": 5, "stepIndex": 4, "title": "Encrypted Intel Decoder (World 08 Boss)", "concept": "Full Pipeline File & JSON Security", "subtitle": "Load JSON packet and verify disk key", "xpReward": 100, "isBoss": true, "thumbnail": "/assets/pixel/bg_boss_arena.png" }
  },
  "9": {
    "0": { "stageNumber": 1, "stepIndex": 0, "title": "Shield Cooldown Timer (datetime)", "concept": "System Clocks & Timestamps", "subtitle": "Stamp exact time for shield cooldown", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_power_grid.png" },
    "1": { "stageNumber": 2, "stepIndex": 1, "title": "Critical Hit Roll (random.randint)", "concept": "Random Number Generation", "subtitle": "Roll bonus attack damage (10-25)", "xpReward": 30, "isBoss": false, "thumbnail": "/assets/pixel/bg_cargo_conveyor.png" },
    "2": { "stageNumber": 3, "stepIndex": 2, "title": "Keycard Fingerprint (hashlib)", "concept": "SHA-256 Cryptographic Hash", "subtitle": "Scramble password into secure hash", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_security_hack.png" },
    "3": { "stageNumber": 4, "stepIndex": 3, "title": "Trigger Intruder Alarm (raise)", "concept": "Custom Exception Raising", "subtitle": "Raise intentional ValueError alarm", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_payload_delivery.png" },
    "4": { "stageNumber": 5, "stepIndex": 4, "title": "Mainframe Vault Lock (World 09 Boss)", "concept": "Seeded RNG & Hash Verification", "subtitle": "Verify fingerprint and roll decrypt seed", "xpReward": 100, "isBoss": true, "thumbnail": "/assets/pixel/bg_boss_arena.png" }
  },
  "10": {
    "0": { "stageNumber": 1, "stepIndex": 0, "title": "Drone Blueprint (class)", "concept": "OOP Class Declaration", "subtitle": "Create CyberDrone blueprint", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_power_grid.png" },
    "1": { "stageNumber": 2, "stepIndex": 1, "title": "Spawn Setup (__init__ & self)", "concept": "Instance Initialization (__init__)", "subtitle": "Set instance name and energy state", "xpReward": 35, "isBoss": false, "thumbnail": "/assets/pixel/bg_cargo_conveyor.png" },
    "2": { "stageNumber": 3, "stepIndex": 2, "title": "Unit Special Move (Methods)", "concept": "Instance Methods & self", "subtitle": "Add scan action button to drone", "xpReward": 40, "isBoss": false, "thumbnail": "/assets/pixel/bg_security_hack.png" },
    "3": { "stageNumber": 4, "stepIndex": 3, "title": "Stealth Upgrade (super)", "concept": "Class Inheritance (super())", "subtitle": "Inherit powers from base Drone class", "xpReward": 40, "isBoss": false, "thumbnail": "/assets/pixel/bg_payload_delivery.png" },
    "4": { "stageNumber": 5, "stepIndex": 4, "title": "Autonomous Swarm Commander (Final Boss)", "concept": "Autonomous OOP Swarm Orchestration", "subtitle": "Shutdown core mainframe and save system", "xpReward": 100, "isBoss": true, "thumbnail": "/assets/pixel/bg_boss_arena.png" }
  }
};

export function getCompletedStepsForLevel(levelId: number, progress: NovaProgress): number[] {
  const steps = progress.completedSteps?.[levelId];
  if (!Array.isArray(steps)) return [];
  return Array.from(new Set(steps.map(Number)))
    .filter((s) => s >= 0 && s <= 4)
    .sort((a, b) => a - b);
}

export function isStageCompleted(levelId: number, stepIndex: number, progress: NovaProgress): boolean {
  const steps = getCompletedStepsForLevel(levelId, progress);
  return steps.includes(stepIndex);
}

export function getNextUncompletedStepIndex(levelId: number, progress: NovaProgress): number {
  const completed = getCompletedStepsForLevel(levelId, progress);
  for (let s = 0; s < 5; s++) {
    if (!completed.includes(s)) return s;
  }
  return 0;
}

export function getActiveStepIndexForGarden(levelId: number, progress: NovaProgress): number {
  const completed = getCompletedStepsForLevel(levelId, progress);
  if (completed.length >= 5) {
    return 4; // Boss throne pedestal
  }
  for (let s = 0; s < 5; s++) {
    if (!completed.includes(s)) return s;
  }
  return 0;
}

export function isStageAccessible(levelId: number, stepIndex: number, progress: NovaProgress): boolean {
  if (!isLevelAccessible(levelId, progress)) return false;
  if (stepIndex < 0 || stepIndex > 4) return false;
  if (stepIndex === 0) return true;
  if (progress.completedLevels.includes(levelId)) return true;
  const completed = getCompletedStepsForLevel(levelId, progress);
  if (completed.includes(stepIndex) || completed.includes(stepIndex - 1)) {
    return true;
  }
  return false;
}

export function getStageNodeStatus(
  levelId: number,
  stepIndex: number,
  progress: NovaProgress
): StageNodeStatus {
  if (isStageCompleted(levelId, stepIndex, progress)) {
    return 'completed';
  }
  if (isStageAccessible(levelId, stepIndex, progress)) {
    return 'active';
  }
  return 'locked';
}

export function resolveValidStepIndex(
  rawStepParam: string | null | undefined,
  levelId: number,
  progress: NovaProgress
): number {
  const defaultStep = getNextUncompletedStepIndex(levelId, progress);
  if (rawStepParam === null || rawStepParam === undefined || rawStepParam === '') {
    return defaultStep;
  }
  const parsed = parseInt(rawStepParam, 10);
  if (isNaN(parsed) || parsed < 0) {
    return defaultStep;
  }
  const clamped = Math.min(4, parsed);
  if (!isStageAccessible(levelId, clamped, progress)) {
    return defaultStep;
  }
  return clamped;
}

export function saveSelectedGardenLevel(levelId: number | null): void {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    if (levelId === null) {
      sessionStorage.removeItem(ACTIVE_GARDEN_LEVEL_KEY);
    } else {
      sessionStorage.setItem(ACTIVE_GARDEN_LEVEL_KEY, String(levelId));
    }
  } catch (e) {
    console.warn('[progressionStore] Failed to write active garden level', e);
  }
}

export function loadSelectedGardenLevel(progress: NovaProgress): number | null {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const val = sessionStorage.getItem(ACTIVE_GARDEN_LEVEL_KEY);
    if (!val) return null;
    const parsed = parseInt(val, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 10) return null;
    if (!isLevelAccessible(parsed, progress)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getLevelProgressPercent(levelId: number, progress: NovaProgress): number {
  const completed = getCompletedStepsForLevel(levelId, progress);
  return Math.round((completed.length / 5) * 100);
}

export function getTotalCompletedStagesCount(progress: NovaProgress): number {
  let total = 0;
  for (let l = 1; l <= 10; l++) {
    total += getCompletedStepsForLevel(l, progress).length;
  }
  return total;
}

export function getCurrentObjectiveSummary(progress: NovaProgress): {
  levelId: number;
  stepIndex: number;
} {
  const levelId = progress.unlockedLevel;
  const stepIndex = getNextUncompletedStepIndex(levelId, progress);
  return { levelId, stepIndex };
}

export function getStageMetadata(levelId: number, stepIndex: number): StageMetadata {
  const safeLevel = Math.max(1, Math.min(10, levelId));
  const safeStep = Math.max(0, Math.min(4, stepIndex));
  const stage = STAGE_METADATA_REGISTRY[safeLevel]?.[safeStep];
  if (stage) return stage;
  return {
    stageNumber: safeStep + 1,
    stepIndex: safeStep,
    title: `Stage ${safeStep + 1}`,
    concept: 'Python Logic',
    subtitle: 'Solve visual circuit',
    xpReward: safeStep === 4 ? 100 : 20,
    isBoss: safeStep === 4,
    thumbnail: '/assets/pixel/bg_power_grid.png',
  };
}

export function getWorldGardenTheme(levelId: number): WorldGardenTheme {
  const safeLevel = Math.max(1, Math.min(10, levelId));
  return WORLD_GARDEN_THEMES[safeLevel] || WORLD_GARDEN_THEMES[1];
}

export { getStageForDifficulty, normalizeDifficultyKey } from '../data/puzzleCurriculum';



export function getWorldBackground(levelId: number): string {
  if (levelId >= 9) return '/assets/pixel/core_citadel.png';
  if (levelId >= 7) return '/assets/pixel/orbital_relay.png';
  if (levelId >= 4) return '/assets/pixel/cyber_facility.png';
  return '/assets/pixel/garden.png';
}

export interface LogicTrackInfo {
  id: string;
  name: string;
  icon: string;
  desc: string;
  status: 'active' | 'coming_soon';
}

export const LOGIC_TRACKS: LogicTrackInfo[] = [
  {
    id: 'Python',
    name: 'Python',
    icon: '🐍',
    desc: 'Clean syntax & beginner-friendly',
    status: 'active',
  },
  {
    id: 'JavaScript',
    name: 'JavaScript',
    icon: '🟨',
    desc: 'Logic of the modern web',
    status: 'coming_soon',
  },
  {
    id: 'Solidity',
    name: 'Solidity',
    icon: '⛓️',
    desc: 'Smart contract logic & state',
    status: 'coming_soon',
  },
  {
    id: 'SQL',
    name: 'SQL',
    icon: '🗄️',
    desc: 'Relational data & query logic',
    status: 'coming_soon',
  },
];

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

function createSeededRng(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic Fisher-Yates shuffle keyed by seed string so options/stages
 * stay stable across React re-renders without mutating source arrays.
 */
export function seededShuffleArray<T>(items: readonly T[], seedStr: string): T[] {
  const result = [...items];
  const rand = createSeededRng(seedStr);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

export function getOrCreateUserSeed(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'kodapop_default_seed';
  }
  try {
    let seed = localStorage.getItem('nova_user_seed');
    if (!seed) {
      seed = Math.random().toString(36).substring(2, 10);
      localStorage.setItem('nova_user_seed', seed);
    }
    return seed;
  } catch {
    return 'kodapop_default_seed';
  }
}

/**
 * Shuffles non-boss Stages 1-4 (indices 0..3) per World while keeping
 * Stage 5 (index 4, Boss Stage) strictly anchored at the end.
 */
export function getShuffledWorldStageOrder(levelId: number, seed?: string): number[] {
  const safeLevel = Math.max(1, Math.min(10, levelId || 1));
  const resolvedSeed = seed || getOrCreateUserSeed();
  const nonBossStages = seededShuffleArray([0, 1, 2, 3], `${resolvedSeed}-world-${safeLevel}`);
  return [...nonBossStages, 4];
}
