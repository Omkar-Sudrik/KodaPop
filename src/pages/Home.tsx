import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  loadProgress,
  resetAllProgress,
  awardPracticeXp,
  isCourseComplete,
  NovaProgress,
  getCompletedStepsForLevel,
  getActiveStepIndexForGarden,
  getStageNodeStatus,
  saveSelectedGardenLevel,
  loadSelectedGardenLevel,
  getStageMetadata,
  getWorldGardenTheme,
  getWorldBackground,
  loadDifficultyPreference,
  saveDifficultyPreference,
  LOGIC_TRACKS,
  getShuffledWorldStageOrder,
  getOrCreateUserSeed,
} from '../utils/progressionStore';
import { playUiTick, playError, toggleAudioMute, isAudioMuted } from '../utils/soundEngine';
import { PracticeDashboard } from '../components/dashboard/PracticeDashboard';
import { QuestsDashboard, DailyQuestReward } from '../components/dashboard/QuestsDashboard';
import {
  LeagueDashboard,
  resolveActiveLeagueTier,
  LEAGUE_TIER_STORAGE_KEY,
  LEAGUE_TIER_CONFIG,
  LEAGUE_TIER_ORDER,
} from '../components/dashboard/LeagueDashboard';
import { ProfileDashboard, DifficultyModeOption } from '../components/dashboard/ProfileDashboard';
import {
  BookOpen,
  Zap,
  Sparkles,
  Trophy,
  User,
  Lock,
  Play,
  Flame,
  ChevronDown,
  X,
  Info,
  Clock,
  Heart,
  Shield,
  RotateCcw,
  Bug,
  Binary,
  Timer,
  Check,
  Volume2,
  VolumeX,
  ArrowLeft,
  Bell,
  Sliders,
  LogOut,
  HelpCircle,
} from 'lucide-react';
import { AppleSwitch } from '../components/ui/AppleSwitch';
import { ThemeSelect, OptionItem } from '../components/ui/ThemeSelect';
import { LeagueCrest, LeagueTier } from '../components/ui/LeagueCrest';
import { KodapopWordmark } from '../components/ui/KodapopWordmark';

interface HomeProps {
  onResetDemo?: () => void;
  onNavigateLanding?: () => void;
}

type TabType = 'learn' | 'practice' | 'quests' | 'league' | 'profile';

const AVAILABLE_TRACKS = LOGIC_TRACKS;

const WORLD_LEVEL_CARDS = [
  {
    levelId: 1,
    title: 'Foundations & Variables',
    subtitle: 'Object binding & state updates',
    concept: 'Variables, assignment, arithmetic expressions',
    thumbnail: '/assets/pixel/bg_power_grid.png',
  },
  {
    levelId: 2,
    title: 'Conditionals & Booleans',
    subtitle: 'Equality & comparison gates',
    concept: '==, !=, >, <, True, False logic evaluation',
    thumbnail: '/assets/pixel/bg_cargo_conveyor.png',
  },
  {
    levelId: 3,
    title: 'Loops & Iteration',
    subtitle: 'Iteration & running totals',
    concept: 'for loops, while conditions, loop counters',
    thumbnail: '/assets/pixel/bg_security_hack.png',
  },
  {
    levelId: 4,
    title: 'Collections & Intel',
    subtitle: 'Lists, indexing & methods',
    concept: 'Lists [...], indexing items[0], .append(), len()',
    thumbnail: '/assets/pixel/bg_payload_delivery.png',
  },
  {
    levelId: 5,
    title: 'Functions & Error Shields',
    subtitle: 'Functions, returns & program flow',
    concept: 'def statements, return values, composite logic',
    thumbnail: '/assets/pixel/bg_boss_arena.png',
  },
  {
    levelId: 6,
    title: 'Smart Lists & Sets',
    subtitle: 'Fast comprehensions & collections',
    concept: 'List comprehensions, enumerate, zip, match/case',
    thumbnail: '/assets/pixel/bg_power_grid.png',
  },
  {
    levelId: 7,
    title: 'Pro Functions & Fast Counters',
    subtitle: 'Kwargs, lambdas & generators',
    concept: 'Default kwargs, *args, lambda expressions, yield',
    thumbnail: '/assets/pixel/bg_cargo_conveyor.png',
  },
  {
    levelId: 8,
    title: 'Files, JSON & Secret Codes',
    subtitle: 'Disk I/O, regex & serialization',
    concept: 'with open, json.loads, Path.exists, re.findall',
    thumbnail: '/assets/pixel/bg_security_hack.png',
  },
  {
    levelId: 9,
    title: 'Timers, RNG & Security Locks',
    subtitle: 'Crypto hashing, random & clocks',
    concept: 'datetime, random.randint, hashlib.sha256, raise',
    thumbnail: '/assets/pixel/bg_payload_delivery.png',
  },
  {
    levelId: 10,
    title: 'Cyber-Ops Classes',
    subtitle: 'Object-oriented combat bots',
    concept: 'class blueprints, __init__, methods, super()',
    thumbnail: '/assets/pixel/bg_boss_arena.png',
  },
];

const S_CURVE_SEGMENTS = [
  'M 200 75 C 200 135, 115 145, 115 210',
  'M 115 210 C 115 275, 200 285, 200 350',
  'M 200 350 C 200 415, 285 425, 285 490',
  'M 285 490 C 285 555, 200 565, 200 625',
];

const GARDEN_STAGE_NODES = [
  { stepIndex: 0, leftPercent: '50%', topPercent: '11.03%', side: 'right' as const },
  { stepIndex: 1, leftPercent: '28.75%', topPercent: '30.88%', side: 'right' as const },
  { stepIndex: 2, leftPercent: '50%', topPercent: '51.47%', side: 'left' as const },
  { stepIndex: 3, leftPercent: '71.25%', topPercent: '72.06%', side: 'left' as const },
  { stepIndex: 4, leftPercent: '50%', topPercent: '91.91%', side: 'right' as const },
];

export const Home: React.FC<HomeProps> = ({ onResetDemo: _onResetDemo, onNavigateLanding }) => {
  const navigate = useNavigate();
  const [activeTrack, setActiveTrack] = useState<string>('Python');
  const [activeTab, setActiveTab] = useState<TabType>('learn');
  const [isTrackModalOpen, setIsTrackModalOpen] = useState<boolean>(false);
  const [comingSoonTrackNotice, setComingSoonTrackNotice] = useState<string | null>(null);
  const [userSeed, setUserSeed] = useState<string>(() => getOrCreateUserSeed());
  const [isLessonModalOpen, setIsLessonModalOpen] = useState<boolean>(false);
  const [selectedDrillModal, setSelectedDrillModal] = useState<string | null>(null);

  // Persistent progression engine state (Examples 51–53)
  const [progress, setProgress] = useState<NovaProgress>(() => loadProgress());
  const [resetConfirmStep, setResetConfirmStep] = useState<number>(0);

  const unlockedLevel = progress.unlockedLevel || 1;
  const totalXP = Number(progress.totalXP) || 0;
  const puzzlesCompleted = Object.values(progress.completedSteps || {}).reduce(
    (acc, steps) => acc + (Array.isArray(steps) ? steps.length : 0),
    0
  );
  const [hearts, setHearts] = useState<number>(() => {
    try {
      const parsed = Number(localStorage.getItem('nova_hearts'));
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
    } catch {
      return 5;
    }
  });
  const [gems, setGems] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('nova_gems');
      if (raw === null) return 50;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 50;
    } catch {
      return 50;
    }
  });

  // Active objective level calculation & synchronizer (Subagent 2)
  const targetLevel = Math.min(Math.max(unlockedLevel, 1), 10);
  const targetWorld = useMemo(() => {
    return WORLD_LEVEL_CARDS.find((b) => b.levelId === targetLevel) || WORLD_LEVEL_CARDS[0];
  }, [targetLevel]);

  const completedStepsForLevel = useMemo(() => {
    return progress.completedSteps[targetLevel] || [];
  }, [progress.completedSteps, targetLevel]);

  const completedCount = completedStepsForLevel.length;
  const nextStepIdx = useMemo(() => {
    const nextIdx = [0, 1, 2, 3, 4].find((s) => !completedStepsForLevel.includes(s));
    return nextIdx !== undefined ? nextIdx : 0;
  }, [completedStepsForLevel]);

  const courseFinished = isCourseComplete(progress);

  const heroCtaText = useMemo(() => {
    const lvlStr = targetLevel < 10 ? `0${targetLevel}` : `${targetLevel}`;
    if (courseFinished) {
      return `REPLAY WORLD ${lvlStr} • STEP 1/5 ▶`;
    }
    if (completedCount === 0) {
      return `START WORLD ${lvlStr} • STEP 1/5 ▶`;
    }
    if (completedCount < 5) {
      return `RESUME WORLD ${lvlStr} • STEP ${nextStepIdx + 1}/5 ▶`;
    }
    return `REPLAY WORLD ${lvlStr} • STEP 1/5 ▶`;
  }, [courseFinished, completedCount, targetLevel, nextStepIdx]);

  // Settings view toggle inside Profile tab
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Audio State (Mute Audio toggle: when true, audio is silenced)
  const [isMuted, setIsMuted] = useState<boolean>(() => isAudioMuted());
  const [activeLeagueTier, setActiveLeagueTier] = useState<LeagueTier>(() =>
    resolveActiveLeagueTier(progress.totalXP)
  );

  // Interactive Wiggle States
  const [wigglingNodeId, setWigglingNodeId] = useState<number | null>(null);
  const [wigglingStageIdx, setWigglingStageIdx] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // World Stage Path Garden state (Subagent 2)
  const [selectedGardenLevel, setSelectedGardenLevel] = useState<number | null>(() =>
    loadSelectedGardenLevel(progress)
  );

  const activeGardenTheme = useMemo(() => {
    if (selectedGardenLevel === null) return null;
    return getWorldGardenTheme(selectedGardenLevel);
  }, [selectedGardenLevel]);

  const gardenStageOrder = useMemo(() => {
    if (selectedGardenLevel === null) return [0, 1, 2, 3, 4];
    return getShuffledWorldStageOrder(selectedGardenLevel, userSeed);
  }, [selectedGardenLevel, userSeed]);

  const completedStepsForActiveGarden = useMemo(() => {
    if (selectedGardenLevel === null) return [];
    return getCompletedStepsForLevel(selectedGardenLevel, progress);
  }, [selectedGardenLevel, progress]);

  const isSelectedGardenMastered = useMemo(() => {
    if (selectedGardenLevel === null) return false;
    return progress.completedLevels.includes(selectedGardenLevel);
  }, [selectedGardenLevel, progress]);

  const pandaStageIdx = useMemo(() => {
    if (selectedGardenLevel === null) return 0;
    return getActiveStepIndexForGarden(selectedGardenLevel, progress);
  }, [selectedGardenLevel, progress]);

  const handleStageClick = (stepIdx: number) => {
    if (selectedGardenLevel === null) return;
    const status = getStageNodeStatus(selectedGardenLevel, stepIdx, progress);
    if (status === 'locked') {
      playError();
      setWigglingStageIdx(stepIdx);
      const prevLogicalIdx = gardenStageOrder[Math.max(0, stepIdx - 1)] ?? Math.max(0, stepIdx - 1);
      const prevMeta = getStageMetadata(selectedGardenLevel, prevLogicalIdx);
      showToast(`Clear Stage ${stepIdx} (${prevMeta.title}) first to unlock Stage ${stepIdx + 1}!`);
      setTimeout(() => setWigglingStageIdx(null), 500);
      return;
    }
    playUiTick();
    saveSelectedGardenLevel(selectedGardenLevel);
    navigate(`/puzzle?level=${selectedGardenLevel}&step=${stepIdx}`);
  };

  // Stored User Preferences
  const [userPrefs, setUserPrefs] = useState<{
    experience: string;
    track: string;
    dailyGoal: string;
  }>({
    experience: 'Total Beginner',
    track: 'Python',
    dailyGoal: '7 mins / day',
  });

  // Settings States with localStorage persistence
  const [motionEnabled, setMotionEnabled] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_motion') !== 'false';
  });
  const [autoAdvance, setAutoAdvance] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_autoadvance') !== 'false';
  });
  const [dailyReminder, setDailyReminder] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_reminder') !== 'false';
  });
  const [reminderTime, setReminderTime] = useState<string>(() => {
    return localStorage.getItem('nova_setting_reminder_time') || '6:00 PM';
  });
  const [streakFreezeAlerts, setStreakFreezeAlerts] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_streak_alerts') !== 'false';
  });
  const [weeklyDigest, setWeeklyDigest] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_weekly_digest') === 'true';
  });
  const [privateProfile, setPrivateProfile] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_private_profile') === 'true';
  });
  const [showActivity, setShowActivity] = useState<boolean>(() => {
    return localStorage.getItem('nova_setting_show_activity') !== 'false';
  });
  const [difficultyCalibration, setDifficultyCalibration] = useState<string>(() =>
    loadDifficultyPreference()
  );

  const showToast = (msg: string, durationMs = 2200) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), durationMs);
  };

  useEffect(() => {
    if (!isTrackModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setComingSoonTrackNotice(null);
        setIsTrackModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTrackModalOpen]);

  useEffect(() => {
    const syncFromStorage = () => {
      const p = loadProgress();
      setProgress(p);
      setActiveLeagueTier(resolveActiveLeagueTier(p.totalXP));
      setUserSeed(getOrCreateUserSeed());
      const savedGarden = loadSelectedGardenLevel(p);
      setSelectedGardenLevel(savedGarden);
      setIsMuted(isAudioMuted());
      setDifficultyCalibration(loadDifficultyPreference());
      try {
        const rawGems = localStorage.getItem('nova_gems');
        if (rawGems !== null) {
          const parsedGems = Number(rawGems);
          setGems(Number.isFinite(parsedGems) && parsedGems >= 0 ? parsedGems : 50);
        } else {
          setGems(50);
        }
        const rawHearts = localStorage.getItem('nova_hearts');
        if (rawHearts !== null) {
          const parsedHearts = Number(rawHearts);
          setHearts(Number.isFinite(parsedHearts) && parsedHearts > 0 ? parsedHearts : 5);
        } else {
          setHearts(5);
        }
      } catch {
        // Ignore storage read errors
      }
    };

    const handleDifficultySync = () => {
      setDifficultyCalibration(loadDifficultyPreference());
    };

    const handleAudioMuteSync = (e: Event) => {
      const customEvt = e as CustomEvent<{ muted: boolean }>;
      if (customEvt.detail && typeof customEvt.detail.muted === 'boolean') {
        setIsMuted(customEvt.detail.muted);
      } else {
        setIsMuted(isAudioMuted());
      }
    };

    const handleLeagueSync = () => {
      const latest = loadProgress();
      setActiveLeagueTier(resolveActiveLeagueTier(latest.totalXP));
    };

    syncFromStorage();
    window.addEventListener('nova-progress-updated', syncFromStorage);
    window.addEventListener('nova-difficulty-updated', handleDifficultySync);
    window.addEventListener('nova-audio-mute-changed', handleAudioMuteSync);
    window.addEventListener('kodapop-league-updated', handleLeagueSync);
    window.addEventListener('focus', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);

    const savedTrack = localStorage.getItem('nova_active_track');
    if (savedTrack && savedTrack.toLowerCase() === 'python') {
      setActiveTrack('Python');
    } else {
      setActiveTrack('Python');
      try {
        localStorage.setItem('nova_active_track', 'Python');
      } catch {
        // Ignore storage error
      }
    }
    const savedPrefs = localStorage.getItem('nova_user_prefs');
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs);
        const normalizedDiff = loadDifficultyPreference();
        setUserPrefs({ ...parsed, experience: normalizedDiff });
        setDifficultyCalibration(normalizedDiff);
      } catch (e) {
        console.error('Failed to parse user prefs', e);
      }
    }

    return () => {
      window.removeEventListener('nova-progress-updated', syncFromStorage);
      window.removeEventListener('nova-difficulty-updated', handleDifficultySync);
      window.removeEventListener('nova-audio-mute-changed', handleAudioMuteSync);
      window.removeEventListener('kodapop-league-updated', handleLeagueSync);
      window.removeEventListener('focus', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const handleSelectTrack = (trackId: string) => {
    const resolvedTrack = trackId === 'Python' ? 'Python' : 'Python';
    setActiveTrack(resolvedTrack);
    setComingSoonTrackNotice(null);
    localStorage.setItem('nova_active_track', resolvedTrack);
    setIsTrackModalOpen(false);
  };

  const getTrackIcon = (trackName: string) => {
    const found = AVAILABLE_TRACKS.find((t) => t.id === trackName);
    return found ? found.icon : '⚡';
  };

  const handleLockedNodeClick = (nodeId: number) => {
    playError();
    setWigglingNodeId(nodeId);
    showToast(`Clear Level ${nodeId - 1} Step 5/5 Boss first!`);
    setTimeout(() => setWigglingNodeId(null), 350);
  };

  const handleToggleMute = (newVal: boolean) => {
    const current = isAudioMuted();
    const resolved = newVal !== current ? toggleAudioMute() : current;
    setIsMuted(resolved);
    if (!resolved) {
      playUiTick();
    }
    showToast(resolved ? 'Audio Muted' : 'Audio Enabled');
  };

  const handleClaimQuestReward = (reward: DailyQuestReward) => {
    const rewardParts: string[] = [];
    if (reward.xp && reward.xp > 0) {
      const updated = awardPracticeXp(reward.xp);
      setProgress(updated);
      rewardParts.push(`+${reward.xp} XP`);
    }
    if (reward.gems && reward.gems > 0) {
      setGems((prev) => {
        const next = prev + reward.gems!;
        try {
          localStorage.setItem('nova_gems', String(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
      rewardParts.push(`+${reward.gems} Gems`);
    }
    if (reward.hearts && reward.hearts > 0) {
      setHearts((prev) => {
        const next = prev + reward.hearts!;
        try {
          localStorage.setItem('nova_hearts', String(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
      rewardParts.push(`+${reward.hearts} Heart`);
    }
    if (rewardParts.length > 0) {
      showToast(`Quest claimed: ${rewardParts.join(' & ')}!`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nova_onboarded');
    localStorage.removeItem('nova_user_prefs');
    localStorage.removeItem('nova_active_track');
    if (onNavigateLanding) {
      onNavigateLanding();
    } else {
      window.history.pushState(null, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleDevReset = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (resetConfirmStep === 0) {
      setResetConfirmStep(1);
      showToast('Tap again to confirm reset');
      setTimeout(() => setResetConfirmStep(0), 4000);
    } else {
      const cleanProgress = resetAllProgress();
      try {
        localStorage.removeItem(LEAGUE_TIER_STORAGE_KEY);
        window.dispatchEvent(new CustomEvent('kodapop-league-updated', { detail: 'bronze' }));
      } catch {
        // Ignore storage errors
      }
      setActiveLeagueTier('bronze');
      setProgress(cleanProgress);
      setUserSeed(getOrCreateUserSeed());
      setGems(50);
      setHearts(5);
      setSelectedGardenLevel(null);
      setResetConfirmStep(0);
      showToast('Progression reset to Level 1');
    }
  };

  // 5 Navigation Tabs Configuration
  const NAV_TABS: { id: TabType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'practice', label: 'Practice', icon: Zap },
    { id: 'quests', label: 'Quests', icon: Sparkles },
    { id: 'league', label: 'League', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // Quick Drills
  const quickDrills = [
    {
      id: 'bug-hunt',
      title: 'Bug Hunt',
      subtitle: 'Spot the broken logic block',
      icon: Bug,
      badge: 'Logic Debug',
      tint: 'bg-[#FAD6BD]/90 border-[#F8B884]',
      badgeColor: 'bg-[#FF9B54] text-white',
      desc: 'Inspect live code and swap the broken operator to prevent infinite money glitches and app crashes.',
    },
    {
      id: 'output-predictor',
      title: 'Output Predictor',
      subtitle: 'Trace what the code prints',
      icon: Binary,
      badge: 'Mental Model',
      tint: 'bg-[#FFF0B3]/90 border-[#FFE380]',
      badgeColor: 'bg-[#E5A812] text-[#38290E]',
      desc: 'Mentally trace variable state rebinding top-to-bottom and predict the exact console output.',
    },
    {
      id: 'speed-loops',
      title: 'Speed Loops',
      subtitle: 'Beat the accumulator timer',
      icon: Timer,
      badge: 'Speed Run',
      tint: 'bg-[#E2EED7]/90 border-[#C4DCB2]',
      badgeColor: 'bg-[#6D9F48] text-white',
      desc: 'Calculate the final sum of loop accumulators and test your iteration intuition.',
    },
  ];

  // Daily Quests Data
  const dailyQuests = [
    {
      id: 1,
      title: 'Complete 1 Logic Puzzle',
      progress: Math.min(puzzlesCompleted, 1),
      total: 1,
      reward: '+10 XP',
    },
    {
      id: 2,
      title: 'Earn 20 XP in Daily Drills',
      progress: Math.min(totalXP, 20),
      total: 20,
      reward: '+5 💎',
    },
    {
      id: 3,
      title: 'Complete 3 Puzzles',
      progress: Math.min(puzzlesCompleted, 3),
      total: 3,
      reward: '+1 ❤️',
    },
  ];

  // Track Select Options
  const trackSelectOptions: OptionItem[] = AVAILABLE_TRACKS.map((t) => ({
    value: t.id,
    label: t.name,
    icon: t.icon,
    desc: t.desc,
  }));

  // Daily Pace Options
  const paceOptions: OptionItem[] = [
    { value: '3 mins / day', label: '3 mins / day', icon: '☕', desc: 'Quick coffee-break pace' },
    { value: '7 mins / day', label: '7 mins / day', icon: '🔥', desc: 'Steady daily habit' },
    { value: '15 mins / day', label: '15 mins / day', icon: '🚀', desc: 'Deep logic builder' },
  ];

  // Difficulty Options
  const difficultyOptions: OptionItem[] = [
    { value: 'Beginner', label: 'Beginner', icon: '🌱', desc: 'Zero code experience' },
    { value: 'Vibe Coder', label: 'Vibe Coder', icon: '✨', desc: 'Build with AI, learning logic' },
    { value: 'Intermediate', label: 'Intermediate', icon: '⚡', desc: 'Knows loops & functions' },
  ];

  // Reminder Times
  const reminderTimeOptions: OptionItem[] = [
    { value: '8:00 AM', label: '8:00 AM', icon: '🌅', desc: 'Morning warmup' },
    { value: '6:00 PM', label: '6:00 PM', icon: '🌇', desc: 'Evening habit' },
    { value: '9:00 PM', label: '9:00 PM', icon: '🌙', desc: 'Night owl session' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF5B8] text-[#4A3B18] flex flex-col justify-between selection:bg-[#FF9B54] selection:text-white select-none relative overflow-x-hidden font-sans">
      {/* Toast Notification Container (Rule 74) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-stone-900 text-amber-300 text-xs sm:text-sm font-bold shadow-xl border border-white/20 flex items-center gap-2 pointer-events-none select-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF9B54] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          1. DESKTOP LEFT SIDEBAR (lg:flex)
          ========================================================================= */}
      <aside className="hidden lg:flex lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[#FFF9D6]/90 backdrop-blur-2xl border-r border-white/80 p-6 flex-col justify-between shadow-[4px_0_24px_-8px_rgba(180,105,50,0.12)]">
        {/* Top: Brand Badge & Active Language Switcher */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pt-0.5">
            <button
              onClick={onNavigateLanding}
              className="group cursor-pointer text-left transition-transform hover:scale-[1.02] active:scale-[0.98]"
              title="Return to Landing"
            >
              <KodapopWordmark className="text-2xl leading-none" />
            </button>
          </div>

          {/* Active Track Pill */}
          <button
            onClick={() => {
              setComingSoonTrackNotice(null);
              setIsTrackModalOpen(true);
            }}
            className="w-full flex items-center justify-between p-3 rounded-[20px] bg-white/70 hover:bg-white border border-white text-[#4A3B18] shadow-sm font-bold text-xs cursor-pointer active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl">{getTrackIcon(activeTrack)}</span>
              <div className="text-left">
                <span className="block font-black text-sm leading-tight">{activeTrack}</span>
                <span className="block text-[10px] text-[#5A451E]/75 font-mono">Tap to switch</span>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#FF9B54]" />
          </button>

          {/* Middle: 5 Vertical Navigation Pills */}
          <nav className="space-y-1.5 pt-2">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    playUiTick();
                    if (tab.id === 'learn' && activeTab === 'learn') {
                      setSelectedGardenLevel(null);
                      saveSelectedGardenLevel(null);
                    }
                    setActiveTab(tab.id);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-[20px] transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#FF9B54]/20 border-2 border-[#FF9B54] text-[#38290E] font-black shadow-[0_4px_0_#D97D36] translate-y-0.5'
                      : 'bg-transparent hover:bg-white/60 text-[#5A451E] font-bold border-2 border-transparent hover:border-white/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#FF9B54]' : 'text-[#5A451E]/70'}`} />
                  <span className="text-sm tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Dev Reset Button (Example 72) */}
        <div className="pt-4 border-t border-white/60 space-y-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleDevReset(e);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-full bg-white/40 hover:bg-white/80 text-rose-700 font-mono font-bold text-[11px] border border-white/60 cursor-pointer active:scale-95 transition-all shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {resetConfirmStep === 0 ? 'Reset Progress (Dev)' : '⚠️ Tap again to confirm reset'}
            </span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          2. MOBILE TOP HEADER (lg:hidden)
          ========================================================================= */}
      <header className="lg:hidden sticky top-2 z-30 px-3 w-full">
        <div className="max-w-md mx-auto px-4 py-2.5 rounded-[24px] bg-[#FFF9D6]/90 backdrop-blur-2xl border border-white/80 shadow-[0_8px_20px_-6px_rgba(180,105,50,0.18)] flex items-center justify-between">
          {/* Active Track Switcher */}
          <button
            onClick={() => {
              setComingSoonTrackNotice(null);
              setIsTrackModalOpen(true);
            }}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 hover:bg-white text-[#4A3B18] border border-white shadow-sm font-mono font-bold text-xs cursor-pointer active:scale-95 transition-all"
          >
            <span>{getTrackIcon(activeTrack)}</span>
            <span className="font-sans font-black text-xs">{activeTrack}</span>
            <ChevronDown className="w-3 h-3 text-[#FF9B54]" />
          </button>

          {/* Gamified Stats (Examples 52, 53) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0DB] border border-[#FF9B54]/40 font-mono font-bold text-xs text-[#38290E]">
              <Flame className="w-3.5 h-3.5 text-[#FF9B54] fill-[#FF9B54]" />
              <span>{progress.bestStreak}x</span>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/60 border border-white font-mono font-bold text-xs text-[#38290E]">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>⚡ {progress.totalXP}</span>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 font-mono font-bold text-xs text-rose-700">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>{hearts}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextVal = toggleAudioMute();
                setIsMuted(nextVal);
                if (!nextVal) {
                  playUiTick();
                }
                showToast(nextVal ? 'Audio Muted' : 'Audio Enabled');
              }}
              className="flex items-center justify-center px-1.5 py-0.5 rounded-full bg-white/60 border border-white text-xs cursor-pointer select-none active:scale-95 transition-transform"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              <span>{isMuted ? '🔇' : '🔊'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          3. DESKTOP RIGHT STICKY RAIL (hidden xl:block)
          ========================================================================= */}
      <aside className="hidden xl:block xl:w-80 xl:fixed xl:inset-y-0 xl:right-0 p-6 space-y-5 overflow-y-auto z-20">
        {/* Top Stats Pill (Subagent 1: Single-Line No-Wrap Baseline) */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white/90 backdrop-blur-xl border border-stone-200/80 shadow-sm text-xs xl:text-sm font-bold">
          <div
            className="whitespace-nowrap shrink-0 flex items-center gap-1.5 font-mono font-black text-[#38290E]"
            title={`Best Streak: ${progress.bestStreak}x`}
          >
            <span>🔥 {progress.bestStreak}x</span>
          </div>
          <div className="h-4 w-px bg-stone-200 shrink-0" aria-hidden="true" />
          <div
            className="whitespace-nowrap shrink-0 flex items-center gap-1.5 font-mono font-black text-[#38290E]"
            title={`Total XP: ${progress.totalXP}`}
          >
            <span>⚡ {progress.totalXP} XP</span>
          </div>
          <div className="h-4 w-px bg-stone-200 shrink-0" aria-hidden="true" />
          <div
            className="whitespace-nowrap shrink-0 flex items-center gap-1.5 font-mono font-black text-sky-700"
            title={`Gems: ${gems}`}
          >
            <span>💎 {gems}</span>
          </div>
          <div className="h-4 w-px bg-stone-200 shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              const nextVal = toggleAudioMute();
              setIsMuted(nextVal);
              if (!nextVal) {
                playUiTick();
              }
              showToast(nextVal ? 'Audio Muted' : 'Audio Enabled');
            }}
            className="whitespace-nowrap shrink-0 flex items-center justify-center text-xs cursor-pointer select-none active:scale-95 transition-transform"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            <span>{isMuted ? '🔇' : '🔊'}</span>
          </button>
        </div>

        {/* Daily Quests Card */}
        <div className="rounded-[32px] bg-[#FFF9D6]/85 backdrop-blur-xl border border-white p-5 shadow-[0_12px_24px_-8px_rgba(180,105,50,0.15),inset_2px_2px_4px_rgba(255,255,255,0.8)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-base text-[#38290E] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF9B54]" />
              <span>Daily Quests</span>
            </h3>
            <span className="text-[10px] font-mono font-bold text-[#5A451E]/70 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>14h left</span>
            </span>
          </div>

          <div className="space-y-3">
            {dailyQuests.map((quest) => (
              <div key={quest.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#38290E]">
                  <span>{quest.title}</span>
                  <span className="font-mono text-[#FF9B54]">{quest.reward}</span>
                </div>
                <div className="h-2.5 w-full bg-white/70 rounded-full overflow-hidden border border-white shadow-inner">
                  <div
                    className="h-full bg-[#FF9B54] rounded-full transition-all"
                    style={{ width: `${(quest.progress / quest.total) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] font-mono font-bold text-right text-[#5A451E]/70">
                  {quest.progress} / {quest.total}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* League Card */}
        {(() => {
          const activeTierIdx = LEAGUE_TIER_ORDER.indexOf(activeLeagueTier);
          const nextTierId =
            activeTierIdx >= 0 && activeTierIdx < LEAGUE_TIER_ORDER.length - 1
              ? LEAGUE_TIER_ORDER[activeTierIdx + 1]
              : null;
          return (
            <div className="rounded-[32px] bg-[#FFF9D6]/85 backdrop-blur-xl border border-white p-5 shadow-[0_12px_24px_-8px_rgba(180,105,50,0.15),inset_2px_2px_4px_rgba(255,255,255,0.8)] space-y-2.5">
              <div className="flex items-center gap-2.5">
                <LeagueCrest tier={activeLeagueTier} size="sm" />
                <div>
                  <div className="text-xs font-mono font-bold text-[#FF9B54] uppercase tracking-wider">
                    Weekly League
                  </div>
                  <h4 className="font-black text-sm text-[#38290E]">
                    {LEAGUE_TIER_CONFIG[activeLeagueTier].name} League
                  </h4>
                </div>
              </div>
              <p className="text-xs font-bold text-[#5A451E]/80 leading-relaxed">
                {nextTierId
                  ? `Earn XP to reach Top 3 and advance to ${LEAGUE_TIER_CONFIG[nextTierId].name} League.`
                  : "Defend your Obsidian League standing on this week's leaderboard."}
              </p>
              <button
                onClick={() => {
                  playUiTick();
                  setActiveTab('league');
                }}
                className="w-full mt-1 bg-white/70 hover:bg-white text-[#38290E] font-bold text-xs py-2 rounded-full border border-white shadow-sm cursor-pointer transition-all active:scale-95"
              >
                View Standings →
              </button>
            </div>
          );
        })()}
      </aside>

      {/* =========================================================================
          4. CENTER MAIN SCROLL FEED (lg:pl-64 xl:pr-80)
          ========================================================================= */}
      <main className="lg:pl-64 xl:pr-80 w-full min-h-screen">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-28 lg:pb-12 flex-1">
          {/* =========================================================================
              TAB: LEARN (Drops Hero Banner + Seamless Garden Path + Quick Drills)
              ========================================================================= */}
          {activeTab === 'learn' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-10"
            >
              {/* =========================================================================
                  A. HERO RESUME BANNER (Examples 54–57)
                  ========================================================================= */}
              <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#FF9B54] to-[#F48438] text-[#38290E] p-6 sm:p-8 shadow-[0_16px_32px_-8px_rgba(217,125,54,0.4),inset_2px_2px_4px_rgba(255,255,255,0.5)]">
                {/* Decorative background watermark brackets */}
                <div
                  className="absolute -right-4 -bottom-6 text-9xl font-mono font-black text-[#38290E] opacity-15 select-none pointer-events-none"
                  aria-hidden="true"
                >
                  &#123; &#125;
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38290E]/15 text-[#38290E] text-xs font-mono font-black uppercase tracking-widest mb-3 border border-white/20">
                      <span>
                        {courseFinished
                          ? '🏆 PYTHON FUNDAMENTALS CERTIFIED'
                          : completedCount === 0 && targetLevel === 1
                          ? 'NEW LOGIC OPERATOR • WORLD 01'
                          : `CURRENT OBJECTIVE • WORLD ${targetLevel < 10 ? `0${targetLevel}` : targetLevel}`}
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                      {courseFinished
                        ? 'All 10 Worlds Conquered!'
                        : targetWorld.title}
                    </h1>

                    <p className="text-xs sm:text-sm font-bold text-[#38290E]/85 mt-2 max-w-md leading-relaxed">
                      {courseFinished
                        ? '50 logic challenges mastered! Replay any world anytime or sharpen skills in the logic gym.'
                        : `${targetWorld.subtitle} • ${targetWorld.concept}`}
                    </p>

                    {/* Progress Row (Subagent 2: Synchronized Count & Fill) */}
                    <div className="mt-5 flex items-center gap-3">
                      <div className="h-3 w-44 sm:w-56 bg-[#38290E]/20 rounded-full overflow-hidden border border-white/30 shadow-inner">
                        <div
                          className="h-full bg-[#FFF5B8] rounded-full shadow-sm transition-all duration-300"
                          style={{
                            width: `${(completedCount / 5) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono font-black text-[#38290E]">
                        {completedCount} / 5 Steps
                      </span>
                    </div>

                    {/* Primary Hero Resume Button (Subagent 2: Synchronized Step Target) */}
                    <button
                      onClick={() => {
                        playUiTick();
                        navigate(`/puzzle?level=${targetLevel}&step=${nextStepIdx}`);
                      }}
                      className="mt-6 inline-flex items-center gap-2.5 bg-[#FFF5B8] hover:bg-white active:translate-y-0.5 text-[#38290E] font-black text-sm sm:text-base px-7 py-3.5 rounded-[22px] shadow-[0_5px_0_#D97D36,0_10px_20px_-4px_rgba(56,41,14,0.25)] transition-all cursor-pointer touch-manipulation"
                    >
                      <span>{heroCtaText}</span>
                    </button>
                  </div>

                  {/* Mascot Showcase (Example 57) */}
                  <div className="hidden sm:flex flex-col items-center shrink-0">
                    <img
                      src={
                        isCourseComplete(progress)
                          ? '/assets/pixel/panda_win.png'
                          : '/assets/pixel/panda_idle.png'
                      }
                      alt="Koda the Red Panda"
                      className="h-28 w-auto object-contain drop-shadow-lg"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>
                </div>
              </div>

              {/* =========================================================================
                  B. 5-LEVEL WORLD PROGRESSION & WINDING PATH GARDEN (Examples 41–95)
                  ========================================================================= */}
              {selectedGardenLevel === null ? (
                <div className="space-y-8">
                  {/* Section 1: Core Python (Worlds 01–05) */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h2 className="text-xl sm:text-2xl font-black text-[#38290E] tracking-tight">
                        Worlds
                      </h2>
                    </div>

                    {/* Level Cards Grid: Worlds 01–05 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {WORLD_LEVEL_CARDS.filter((w) => w.levelId <= 5).map((world) => {
                        const stepsDone = progress.completedSteps[world.levelId] || [];
                        const completedCount = stepsDone.length;
                        const isCompleted = completedCount >= 5 || progress.completedLevels.includes(world.levelId);
                        const isUnlocked = world.levelId === 1 || world.levelId <= progress.unlockedLevel;
                        const isActive = isUnlocked && !isCompleted && world.levelId === progress.unlockedLevel;
                        const isLocked = !isUnlocked;
                        const isWiggling = wigglingNodeId === world.levelId;

                        const handleCardClick = (e?: React.MouseEvent) => {
                          if (e) {
                            e.preventDefault();
                          }
                          if (isLocked) {
                            playError();
                            handleLockedNodeClick(world.levelId);
                          } else {
                            playUiTick();
                            setSelectedGardenLevel(world.levelId);
                            saveSelectedGardenLevel(world.levelId);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        };

                        return (
                          <motion.div
                            key={world.levelId}
                            animate={isWiggling ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                            transition={{ duration: 0.35 }}
                            onClick={(e) => handleCardClick(e)}
                            className={`rounded-[28px] p-5 flex flex-col justify-between transition-all select-none relative cursor-pointer ${
                              isCompleted
                                ? 'bg-[#FFFDF7] border-2 border-emerald-500/60 shadow-[0_8px_20px_-6px_rgba(34,197,94,0.2)] hover:border-emerald-500'
                                : isActive
                                ? 'bg-[#FFFDF7] border-2 border-[#FF9B54] shadow-[0_10px_24px_-6px_rgba(255,155,84,0.35),0_0_0_2px_rgba(255,155,84,0.25)] hover:border-[#FF8833]'
                                : isUnlocked
                                ? 'bg-[#FFFDF7] border-2 border-[#E6D7A8] shadow-sm hover:border-[#FF9B54]/60'
                                : 'bg-[#FFFDF7]/70 border-2 border-[#E6D7A8]/80 opacity-70 grayscale-[25%] shadow-sm'
                            }`}
                          >
                            <div>
                              {/* Card Header: Level ID + Status Badges */}
                              <div className="flex items-center justify-between gap-1.5 mb-2.5">
                                <span className="font-mono text-xs font-black text-[#8C7A5B] tracking-wider uppercase">
                                  WORLD {world.levelId < 10 ? `0${world.levelId}` : world.levelId}
                                </span>
                                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                  {isCompleted ? (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] font-mono text-[10px] font-black border border-[#86EFAC]">
                                      COMPLETED
                                    </span>
                                  ) : isActive ? (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF9B54] text-[#38290E] font-mono text-[10px] font-black shadow-sm">
                                      ACTIVE
                                    </span>
                                  ) : isUnlocked ? (
                                    null
                                  ) : (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#E5E7EB] text-[#6B7280] font-mono text-[10px] font-black flex items-center gap-1">
                                      <Lock className="w-2.5 h-2.5" /> LOCKED
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Isometric World Thumbnail Preview (Example 68) */}
                              <div className="relative h-28 sm:h-32 w-full rounded-2xl overflow-hidden mb-3 bg-[#1E192B] border border-white/80 shadow-inner">
                                <img
                                  src={world.thumbnail}
                                  alt={world.title}
                                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                                  style={{ imageRendering: 'pixelated' }}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = '/assets/pixel/bg_power_grid.png';
                                  }}
                                />
                                {isLocked && (
                                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
                                    <div className="w-10 h-10 rounded-2xl bg-black/60 border border-white/30 flex items-center justify-center text-white shadow-lg">
                                      <Lock className="w-5 h-5 text-white/90" />
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Title & CS Concept */}
                              <h3 className="font-black text-base sm:text-lg text-[#38290E] leading-snug">
                                {world.title}
                              </h3>

                              {/* 5 Step Dots Indicator */}
                              <div className="flex items-center gap-1.5 my-3.5">
                                {[0, 1, 2, 3, 4].map((stepIdx) => {
                                  const isDone = stepsDone.includes(stepIdx);
                                  return (
                                    <span
                                      key={stepIdx}
                                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black font-mono transition-all ${
                                        isDone
                                          ? 'bg-[#22C55E] text-white shadow-sm'
                                          : isActive && stepIdx === stepsDone.length
                                          ? 'bg-[#FF9B54] text-[#38290E] border-2 border-white ring-2 ring-[#FF9B54]'
                                          : 'bg-[#E8DCB5] text-[#8C7A5B]'
                                      }`}
                                    >
                                      {isDone ? '●' : '○'}
                                    </span>
                                  );
                                })}
                                <span className="text-[11px] font-mono font-bold text-[#8C7A5B] ml-auto">
                                  {stepsDone.length}/5
                                </span>
                              </div>
                            </div>

                            {/* Action Button */}
                            <div className="pt-2">
                              {isLocked ? (
                                <button
                                  type="button"
                                  disabled
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleLockedNodeClick(world.levelId);
                                  }}
                                  className="w-full py-2.5 rounded-xl bg-[#E8DCB5]/60 text-[#8C7A5B] font-bold text-xs border border-[#D8C690] cursor-not-allowed flex items-center justify-center gap-1.5 transition-all select-none"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Locked</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCardClick();
                                  }}
                                  className={`w-full py-2.5 rounded-xl font-black text-xs shadow-sm transition-all cursor-pointer touch-manipulation active:translate-y-0.5 ${
                                    isCompleted
                                      ? 'bg-white hover:bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                                      : 'bg-[#FF9B54] hover:bg-[#FF8833] text-[#38290E]'
                                  }`}
                                >
                                  {isCompleted ? 'Replay →' : 'Continue →'}
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: Advanced Python (Worlds 06–10) */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h2 className="text-xl sm:text-2xl font-black text-[#38290E] tracking-tight">
                        Advanced Python
                      </h2>
                    </div>

                    {/* Level Cards Grid: Worlds 06–10 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {WORLD_LEVEL_CARDS.filter((w) => w.levelId >= 6).map((world) => {
                        const stepsDone = progress.completedSteps[world.levelId] || [];
                        const completedCount = stepsDone.length;
                        const isCompleted = completedCount >= 5 || progress.completedLevels.includes(world.levelId);
                        const isUnlocked = world.levelId === 1 || world.levelId <= progress.unlockedLevel;
                        const isActive = isUnlocked && !isCompleted && world.levelId === progress.unlockedLevel;
                        const isLocked = !isUnlocked;
                        const isWiggling = wigglingNodeId === world.levelId;

                        const handleCardClick = (e?: React.MouseEvent) => {
                          if (e) {
                            e.preventDefault();
                          }
                          if (isLocked) {
                            playError();
                            handleLockedNodeClick(world.levelId);
                          } else {
                            playUiTick();
                            setSelectedGardenLevel(world.levelId);
                            saveSelectedGardenLevel(world.levelId);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        };

                        return (
                          <motion.div
                            key={world.levelId}
                            animate={isWiggling ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                            transition={{ duration: 0.35 }}
                            onClick={(e) => handleCardClick(e)}
                            className={`rounded-[28px] p-5 flex flex-col justify-between transition-all select-none relative cursor-pointer ${
                              isCompleted
                                ? 'bg-[#FFFDF7] border-2 border-emerald-500/60 shadow-[0_8px_20px_-6px_rgba(34,197,94,0.2)] hover:border-emerald-500'
                                : isActive
                                ? 'bg-[#FFFDF7] border-2 border-[#FF9B54] shadow-[0_10px_24px_-6px_rgba(255,155,84,0.35),0_0_0_2px_rgba(255,155,84,0.25)] hover:border-[#FF8833]'
                                : isUnlocked
                                ? 'bg-[#FFFDF7] border-2 border-[#E6D7A8] shadow-sm hover:border-[#FF9B54]/60'
                                : 'bg-[#FFFDF7]/70 border-2 border-[#E6D7A8]/80 opacity-70 grayscale-[25%] shadow-sm'
                            }`}
                          >
                            <div>
                              {/* Card Header: Level ID + Status Badges */}
                              <div className="flex items-center justify-between gap-1.5 mb-2.5">
                                <span className="font-mono text-xs font-black text-[#8C7A5B] tracking-wider uppercase">
                                  WORLD {world.levelId < 10 ? `0${world.levelId}` : world.levelId}
                                </span>
                                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                  {isCompleted ? (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] font-mono text-[10px] font-black border border-[#86EFAC]">
                                      COMPLETED
                                    </span>
                                  ) : isActive ? (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF9B54] text-[#38290E] font-mono text-[10px] font-black shadow-sm">
                                      ACTIVE
                                    </span>
                                  ) : isUnlocked ? (
                                    null
                                  ) : (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#E5E7EB] text-[#6B7280] font-mono text-[10px] font-black flex items-center gap-1">
                                      <Lock className="w-2.5 h-2.5" /> LOCKED
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Isometric World Thumbnail Preview (Example 68) */}
                              <div className="relative h-28 sm:h-32 w-full rounded-2xl overflow-hidden mb-3 bg-[#1E192B] border border-white/80 shadow-inner">
                                <img
                                  src={world.thumbnail}
                                  alt={world.title}
                                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                                  style={{ imageRendering: 'pixelated' }}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = '/assets/pixel/bg_power_grid.png';
                                  }}
                                />
                                {isLocked && (
                                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
                                    <div className="w-10 h-10 rounded-2xl bg-black/60 border border-white/30 flex items-center justify-center text-white shadow-lg">
                                      <Lock className="w-5 h-5 text-white/90" />
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Title & CS Concept */}
                              <h3 className="font-black text-base sm:text-lg text-[#38290E] leading-snug">
                                {world.title}
                              </h3>

                              {/* 5 Step Dots Indicator */}
                              <div className="flex items-center gap-1.5 my-3.5">
                                {[0, 1, 2, 3, 4].map((stepIdx) => {
                                  const isDone = stepsDone.includes(stepIdx);
                                  return (
                                    <span
                                      key={stepIdx}
                                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black font-mono transition-all ${
                                        isDone
                                          ? 'bg-[#22C55E] text-white shadow-sm'
                                          : isActive && stepIdx === stepsDone.length
                                          ? 'bg-[#FF9B54] text-[#38290E] border-2 border-white ring-2 ring-[#FF9B54]'
                                          : 'bg-[#E8DCB5] text-[#8C7A5B]'
                                      }`}
                                    >
                                      {isDone ? '●' : '○'}
                                    </span>
                                  );
                                })}
                                <span className="text-[11px] font-mono font-bold text-[#8C7A5B] ml-auto">
                                  {stepsDone.length}/5
                                </span>
                              </div>
                            </div>

                            {/* Action Button */}
                            <div className="pt-2">
                              {isLocked ? (
                                <button
                                  type="button"
                                  disabled
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleLockedNodeClick(world.levelId);
                                  }}
                                  className="w-full py-2.5 rounded-xl bg-[#E8DCB5]/60 text-[#8C7A5B] font-bold text-xs border border-[#D8C690] cursor-not-allowed flex items-center justify-center gap-1.5 transition-all select-none"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Locked</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCardClick();
                                  }}
                                  className={`w-full py-2.5 rounded-xl font-black text-xs shadow-sm transition-all cursor-pointer touch-manipulation active:translate-y-0.5 ${
                                    isCompleted
                                      ? 'bg-white hover:bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                                      : 'bg-[#FF9B54] hover:bg-[#FF8833] text-[#38290E]'
                                  }`}
                                >
                                  {isCompleted ? 'Replay →' : 'Continue →'}
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                /* =========================================================================
                   WORLD STAGE PATH GARDEN (Selected World View)
                   ========================================================================= */
                <div className="space-y-4">
                  {/* Path Garden Header Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          playUiTick();
                          setSelectedGardenLevel(null);
                          saveSelectedGardenLevel(null);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-stone-200/80 text-stone-800 font-bold text-xs sm:text-sm shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:translate-y-0.5"
                        title="Return to Worlds"
                      >
                        <ArrowLeft className="w-4 h-4 text-stone-700" />
                        <span>← Worlds</span>
                      </button>
                      <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight leading-tight">
                        World {selectedGardenLevel < 10 ? `0${selectedGardenLevel}` : selectedGardenLevel} • {activeGardenTheme?.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-xs font-mono font-black text-stone-800">
                          {completedStepsForActiveGarden.length} / 5
                        </span>
                        <div className="w-28 sm:w-36 h-2 bg-stone-200 rounded-full overflow-hidden mt-1 ml-auto">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{
                              width: `${(completedStepsForActiveGarden.length / 5) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Outer Garden Container with garden.png */}
                  <div
                    className="relative w-full rounded-3xl border-2 border-stone-300 p-4 sm:p-8 shadow-sm overflow-hidden select-none"
                  >
                    {/* Explicit Background <img> Layer (with 4-zone regional map & garden.png fallback) */}
                    <img
                      src={getWorldBackground(selectedGardenLevel)}
                      alt="Path Garden"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0"
                      style={{ imageRendering: 'pixelated' }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/pixel/garden.png';
                      }}
                    />
                    {/* Subtle readability scrim */}
                    <div className="absolute inset-0 bg-black/10 pointer-events-none z-0" />

                    {/* Path Garden Vertical Trail Canvas */}
                    <div className="relative w-full h-[680px] overflow-hidden z-10">
                      {/* Responsive Connecting SVG Winding Path */}
                      <svg
                        viewBox="0 0 400 680"
                        className="absolute inset-0 w-full h-full pointer-events-none z-0"
                        preserveAspectRatio="none"
                      >
                        {S_CURVE_SEGMENTS.map((pathD, idx) => {
                          const isDone = completedStepsForActiveGarden.includes(idx);
                          return (
                            <React.Fragment key={idx}>
                              {/* Subtle progress line between completed stones */}
                              {isDone && (
                                <path
                                  d={pathD}
                                  fill="none"
                                  stroke="#10B981"
                                  strokeWidth="7"
                                  strokeLinecap="round"
                                />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </svg>

                      {/* 5 Stepping Stone Nodes */}
                      {GARDEN_STAGE_NODES.map((node) => {
                        const logicalStepIdx = gardenStageOrder[node.stepIndex] ?? node.stepIndex;
                        const stageMeta = getStageMetadata(selectedGardenLevel, logicalStepIdx);
                        const status = getStageNodeStatus(
                          selectedGardenLevel,
                          node.stepIndex,
                          progress
                        );
                        const isWiggling = wigglingStageIdx === node.stepIndex;
                        const isBoss = node.stepIndex === 4;
                        const isCurrentPanda = node.stepIndex === pandaStageIdx;

                        return (
                          <div
                            key={'garden-node-' + node.stepIndex}
                            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10"
                            style={{ left: node.leftPercent, top: node.topPercent }}
                          >
                            {/* Stepping Stone Button */}
                            <motion.button
                              type="button"
                              animate={isWiggling ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                              transition={{ duration: 0.35 }}
                              onClick={() => handleStageClick(node.stepIndex)}
                              aria-label={`World ${selectedGardenLevel} Stage ${
                                node.stepIndex + 1
                              }: ${stageMeta.title} - ${status} - Click to play`}
                              title={`Stage 0${node.stepIndex + 1}: ${stageMeta.title} (${
                                stageMeta.concept
                              })`}
                              className={`transition-all flex flex-col items-center justify-center relative cursor-pointer select-none active:translate-y-1 ${
                                isBoss
                                  ? `w-20 h-20 sm:w-24 sm:h-24 rounded-3xl border-4 ${
                                      status === 'completed'
                                        ? 'border-emerald-300 bg-emerald-500 text-white shadow-[0_8px_0_#047857] ring-4 ring-emerald-400/40'
                                        : status === 'active'
                                        ? 'border-white bg-amber-400 text-stone-900 shadow-[0_8px_0_#D97D36] ring-4 ring-amber-400/80 animate-pulse'
                                        : 'border-stone-300 bg-stone-200/90 text-stone-400 shadow-[0_6px_0_#D6D3D1] opacity-80'
                                    }`
                                  : `w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 ${
                                      status === 'completed'
                                        ? 'border-emerald-300 bg-emerald-500 text-white shadow-[0_6px_0_#047857]'
                                        : status === 'active'
                                        ? 'border-white bg-amber-400 text-stone-900 shadow-[0_8px_0_#D97D36] ring-4 ring-amber-300/60 animate-pulse'
                                        : 'border-stone-300 bg-stone-200/90 text-stone-400 shadow-[0_5px_0_#D6D3D1] opacity-80'
                                    }`
                              }`}
                            >
                              {/* Stone Icons */}
                              {status === 'completed' ? (
                                <>
                                  <Check className="w-5 h-5 sm:w-6 sm:h-6 text-white stroke-[3]" />
                                  <span className="text-[10px] sm:text-xs font-mono font-black leading-none mt-0.5">
                                    0{node.stepIndex + 1}
                                  </span>
                                </>
                              ) : status === 'active' ? (
                                <>
                                  <Play className="w-5 h-5 sm:w-6 sm:h-6 text-stone-900 fill-stone-900 ml-0.5" />
                                  <span className="text-[10px] sm:text-xs font-mono font-black leading-none mt-0.5">
                                    0{node.stepIndex + 1}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-stone-500" />
                                  <span className="text-[10px] sm:text-xs font-mono font-black leading-none mt-0.5 text-stone-500">
                                    0{node.stepIndex + 1}
                                  </span>
                                </>
                              )}

                              {/* Red Panda Mascot: positioned cleanly on the right side of the active level stone */}
                              {isCurrentPanda && (
                                <img
                                  src={
                                    isSelectedGardenMastered
                                      ? '/assets/pixel/panda_win.png'
                                      : '/assets/pixel/panda_garden.png'
                                  }
                                  alt="Red Panda Mascot"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      '/assets/pixel/panda_idle.png';
                                  }}
                                  className={`absolute top-1/2 -translate-y-1/2 left-full ml-2.5 sm:ml-3.5 w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-md pointer-events-none z-30 ${
                                    isSelectedGardenMastered ? 'animate-bounce' : ''
                                  }`}
                                  style={{ imageRendering: 'pixelated' }}
                                />
                              )}

                              {/* Active CTA Floating Bubble */}
                              {status === 'active' && (
                                <div className="absolute -bottom-7 sm:-bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-20">
                                  <div className="bg-stone-900 text-amber-300 px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-black shadow-md whitespace-nowrap">
                                    {`START STAGE ${node.stepIndex + 1} ▶`}
                                  </div>
                                </div>
                              )}
                            </motion.button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Garden Footer Summary Banner */}
                    <div className="mt-8 p-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-stone-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left z-10 relative">
                      <div>
                        <h4 className="font-black text-sm text-stone-800">
                          {isSelectedGardenMastered
                            ? `World ${selectedGardenLevel < 10 ? `0${selectedGardenLevel}` : selectedGardenLevel} Completed`
                            : `Stage ${completedStepsForActiveGarden.length + 1} of 5 in Progress`}
                        </h4>
                        <p className="text-xs text-stone-600 mt-0.5">
                          {isSelectedGardenMastered
                            ? 'All stages cleared. Replay anytime or continue.'
                            : `${5 - completedStepsForActiveGarden.length} stage(s) remaining in this world.`}
                        </p>
                      </div>
                      {isSelectedGardenMastered && selectedGardenLevel < 10 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextWorld = selectedGardenLevel + 1;
                            playUiTick();
                            setSelectedGardenLevel(nextWorld);
                            saveSelectedGardenLevel(nextWorld);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                        >
                          World {selectedGardenLevel + 1 < 10 ? `0${selectedGardenLevel + 1}` : selectedGardenLevel + 1} →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* C. Drops-Inspired Horizontal Topic Cards ("Quick Drills") */}
              <div className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-[#38290E] tracking-tight">
                      Quick Logic Drills
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-[#5A451E]/80 mt-0.5">
                      3-minute visual mini-games to sharpen pattern recognition.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {quickDrills.map((drill) => {
                    const DrillIcon = drill.icon;
                    return (
                      <div
                        key={drill.id}
                        onClick={() => {
                          playUiTick();
                          navigate(`/puzzle?drill=${drill.id}`);
                        }}
                        className={`rounded-[28px] p-5 border border-white/80 shadow-[0_10px_20px_-6px_rgba(180,105,50,0.18),inset_2px_2px_4px_rgba(255,255,255,0.7)] relative cursor-pointer active:scale-98 transition-all flex flex-col justify-between ${drill.tint}`}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playUiTick();
                            setSelectedDrillModal(drill.id);
                          }}
                          className="absolute top-4 right-4 w-6 h-6 rounded-full bg-white/60 hover:bg-white flex items-center justify-center text-[#4A3B18] border border-white shadow-sm transition-all cursor-pointer"
                          title="Drill Details"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>

                        <div>
                          <div className="w-10 h-10 rounded-2xl bg-white/80 border border-white flex items-center justify-center mb-3 shadow-inner">
                            <DrillIcon className="w-5 h-5 text-[#38290E]" />
                          </div>
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase mb-1 shadow-sm ${drill.badgeColor}`}
                          >
                            {drill.badge}
                          </span>
                          <h3 className="font-black text-base text-[#38290E] mt-1">
                            {drill.title}
                          </h3>
                          <p className="text-xs font-bold text-[#5A451E] mt-1 leading-snug">
                            {drill.subtitle}
                          </p>
                        </div>

                        <div className="pt-4 flex items-center justify-between text-xs font-mono font-bold text-[#38290E]/80">
                          <span>~3 mins</span>
                          <span className="text-[#FF9B54] font-black">+50 XP</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              TAB: PRACTICE (Full Drills Hub & Timed Sandbox)
              ========================================================================= */}
          {activeTab === 'practice' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full flex-1 max-w-5xl"
            >
              <PracticeDashboard
                unlockedLevel={unlockedLevel}
                onAwardXp={(xp) => {
                  const updated = awardPracticeXp(xp);
                  setProgress(updated);
                }}
                onBackToLearn={() => setActiveTab('learn')}
              />
            </motion.div>
          )}

          {/* =========================================================================
              TAB: QUESTS (Daily & Weekly Challenges)
              ========================================================================= */}
          {activeTab === 'quests' && (
            <div className="w-full flex-1 max-w-5xl">
              <QuestsDashboard
                progress={progress}
                gems={gems}
                hearts={hearts}
                onClaimQuestReward={handleClaimQuestReward}
                onBackToLearn={() => setActiveTab('learn')}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            </div>
          )}

          {/* =========================================================================
              TAB: LEAGUE (Weekly Leaderboard Standings)
              ========================================================================= */}
          {activeTab === 'league' && (
            <div className="w-full flex-1 max-w-5xl">
              <LeagueDashboard
                progress={progress}
                onBackToLearn={() => setActiveTab('learn')}
              />
            </div>
          )}

          {/* =========================================================================
              TAB: PROFILE & APPLE-STYLE SETTINGS PANEL
              ========================================================================= */}
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {!isSettingsOpen ? (
                /* -----------------------------------------------------------------
                   A. NORMAL PROFILE VIEW
                   ----------------------------------------------------------------- */
                <div className="w-full flex-1 max-w-5xl">
                  <ProfileDashboard
                    progress={progress}
                    gems={gems}
                    difficulty={difficultyCalibration}
                    onChangeDifficulty={(val: DifficultyModeOption) => {
                      const normalized = saveDifficultyPreference(val);
                      setDifficultyCalibration(normalized);
                      const next = { ...userPrefs, experience: normalized };
                      setUserPrefs(next);
                      showToast(`Difficulty calibrated to ${normalized}`);
                    }}
                    onBackToLearn={() => setActiveTab('learn')}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                  />
                </div>
              ) : (
                /* -----------------------------------------------------------------
                   B. APPLE-STYLE SETTINGS PANEL
                   ----------------------------------------------------------------- */
                <div className="space-y-6">
                  {/* Settings Top Bar Navigation */}
                  <div className="flex items-center justify-between pb-1">
                    <button
                      onClick={() => {
                        playUiTick();
                        setIsSettingsOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 hover:bg-white text-[#4A3B18] text-xs font-mono font-bold border border-white shadow-sm cursor-pointer active:scale-95 transition-all"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-[#FF9B54]" />
                      <span>Back to Profile</span>
                    </button>

                    <h2 className="text-xl font-black text-[#38290E]">Settings</h2>

                    <button
                      onClick={() => {
                        playUiTick();
                        setIsSettingsOpen(false);
                      }}
                      aria-label="Close Settings"
                      className="w-9 h-9 rounded-full bg-white/70 hover:bg-white text-[#4A3B18] border border-white shadow-sm flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 1. Account & Preferences Card */}
                  <div className="rounded-[28px] bg-[#FFF9D6]/85 border border-white/80 p-5 shadow-[0_10px_24px_-8px_rgba(180,105,50,0.12)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/60 pb-3">
                      <Sliders className="w-4 h-4 text-[#FF9B54]" />
                      <h3 className="font-black text-sm uppercase tracking-wider text-[#38290E]">
                        Account &amp; Preferences
                      </h3>
                    </div>

                    {/* Active Track */}
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Active Track</div>
                        <div className="text-xs text-[#5A451E]/75">Python Track</div>
                      </div>
                      <ThemeSelect
                        value={activeTrack}
                        options={trackSelectOptions}
                        onChange={(val) => {
                          handleSelectTrack(val);
                          showToast(`Track changed to ${val}`);
                        }}
                      />
                    </div>

                    {/* Daily Goal Pace */}
                    <div className="flex items-center justify-between gap-4 pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Daily Goal Pace</div>
                        <div className="text-xs text-[#5A451E]/75">Target learning habit</div>
                      </div>
                      <ThemeSelect
                        value={userPrefs.dailyGoal}
                        options={paceOptions}
                        onChange={(val) => {
                          const next = { ...userPrefs, dailyGoal: val };
                          setUserPrefs(next);
                          localStorage.setItem('nova_user_prefs', JSON.stringify(next));
                          showToast(`Daily pace set to ${val}`);
                        }}
                      />
                    </div>

                    {/* Difficulty Calibration */}
                    <div className="flex items-center justify-between gap-4 pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Difficulty Level</div>
                        <div className="text-xs text-[#5A451E]/75">Calibrated challenge curve</div>
                      </div>
                      <ThemeSelect
                        value={difficultyCalibration}
                        options={difficultyOptions}
                        onChange={(val) => {
                          playUiTick();
                          const normalized = saveDifficultyPreference(val);
                          setDifficultyCalibration(normalized);
                          const next = { ...userPrefs, experience: normalized };
                          setUserPrefs(next);
                          showToast(`Difficulty calibrated to ${normalized}`);
                        }}
                      />
                    </div>

                    {/* Edit Profile Details Row */}
                    <button
                      type="button"
                      onClick={() => showToast('Profile details updated (Cloud sync ready)')}
                      className="w-full pt-2 flex items-center justify-between text-xs font-bold text-[#FF9B54] hover:text-[#d97d36] transition-colors cursor-pointer border-t border-white/40"
                    >
                      <span>Name, Email &amp; Connected Accounts</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* 2. Audio & Experience Card */}
                  <div className="rounded-[28px] bg-[#FFF9D6]/85 border border-white/80 p-5 shadow-[0_10px_24px_-8px_rgba(180,105,50,0.12)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/60 pb-3">
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-[#FF9B54]" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-[#FF9B54]" />
                      )}
                      <h3 className="font-black text-sm uppercase tracking-wider text-[#38290E]">
                        Audio &amp; Experience
                      </h3>
                    </div>

                    {/* Mute Audio (AppleSwitch: when ON, isMuted=true silences audio) */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Mute Audio</div>
                        <div className="text-xs text-[#5A451E]/75">Silence all feedback sound effects</div>
                      </div>
                      <AppleSwitch
                        checked={isMuted}
                        onChange={handleToggleMute}
                        ariaLabel="Mute audio toggle"
                      />
                    </div>

                    {/* Animations & Motion */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Animations &amp; Motion</div>
                        <div className="text-xs text-[#5A451E]/75">Smooth spring transitions</div>
                      </div>
                      <AppleSwitch
                        checked={motionEnabled}
                        onChange={(val) => {
                          playUiTick();
                          setMotionEnabled(val);
                          localStorage.setItem('nova_setting_motion', String(val));
                          showToast(val ? 'Animations Enabled' : 'Reduced Motion Enabled');
                        }}
                        ariaLabel="Animations toggle"
                      />
                    </div>

                    {/* Auto-Advance Puzzles */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Auto-Advance Puzzles</div>
                        <div className="text-xs text-[#5A451E]/75">Continue upon correct validation</div>
                      </div>
                      <AppleSwitch
                        checked={autoAdvance}
                        onChange={(val) => {
                          playUiTick();
                          setAutoAdvance(val);
                          localStorage.setItem('nova_setting_autoadvance', String(val));
                          showToast(val ? 'Auto-Advance On' : 'Auto-Advance Off');
                        }}
                        ariaLabel="Auto-advance toggle"
                      />
                    </div>
                  </div>

                  {/* 3. Notifications & Reminders Card */}
                  <div className="rounded-[28px] bg-[#FFF9D6]/85 border border-white/80 p-5 shadow-[0_10px_24px_-8px_rgba(180,105,50,0.12)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/60 pb-3">
                      <Bell className="w-4 h-4 text-[#FF9B54]" />
                      <h3 className="font-black text-sm uppercase tracking-wider text-[#38290E]">
                        Notifications &amp; Reminders
                      </h3>
                    </div>

                    {/* Daily Practice Reminder + Time Dropdown */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-black text-sm text-[#38290E]">Daily Practice Reminder</div>
                          <div className="text-xs text-[#5A451E]/75">Keep your habit streak alive</div>
                        </div>
                        <AppleSwitch
                          checked={dailyReminder}
                          onChange={(val) => {
                            playUiTick();
                            setDailyReminder(val);
                            localStorage.setItem('nova_setting_reminder', String(val));
                            showToast(val ? 'Daily Reminder Active' : 'Reminder Disabled');
                          }}
                          ariaLabel="Daily reminder toggle"
                        />
                      </div>

                      {dailyReminder && (
                        <div className="flex items-center justify-between pl-3 border-l-2 border-[#FF9B54]">
                          <span className="text-xs font-bold text-[#5A451E]">Reminder Time</span>
                          <ThemeSelect
                            value={reminderTime}
                            options={reminderTimeOptions}
                            onChange={(val) => {
                              setReminderTime(val);
                              localStorage.setItem('nova_setting_reminder_time', val);
                              showToast(`Reminder set for ${val}`);
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Streak Freeze Alerts */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Streak Freeze Alerts</div>
                        <div className="text-xs text-[#5A451E]/75">Notify before streak expiration</div>
                      </div>
                      <AppleSwitch
                        checked={streakFreezeAlerts}
                        onChange={(val) => {
                          playUiTick();
                          setStreakFreezeAlerts(val);
                          localStorage.setItem('nova_setting_streak_alerts', String(val));
                          showToast(val ? 'Streak Alerts On' : 'Streak Alerts Off');
                        }}
                        ariaLabel="Streak freeze alerts toggle"
                      />
                    </div>

                    {/* Weekly Progress Digest */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Weekly Progress Digest</div>
                        <div className="text-xs text-[#5A451E]/75">Summary email of logic concepts learned</div>
                      </div>
                      <AppleSwitch
                        checked={weeklyDigest}
                        onChange={(val) => {
                          playUiTick();
                          setWeeklyDigest(val);
                          localStorage.setItem('nova_setting_weekly_digest', String(val));
                          showToast(val ? 'Weekly Digest Subscribed' : 'Digest Off');
                        }}
                        ariaLabel="Weekly digest toggle"
                      />
                    </div>
                  </div>

                  {/* 4. Privacy & Security Card */}
                  <div className="rounded-[28px] bg-[#FFF9D6]/85 border border-white/80 p-5 shadow-[0_10px_24px_-8px_rgba(180,105,50,0.12)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/60 pb-3">
                      <Shield className="w-4 h-4 text-[#FF9B54]" />
                      <h3 className="font-black text-sm uppercase tracking-wider text-[#38290E]">
                        Privacy &amp; Security
                      </h3>
                    </div>

                    {/* Private Profile */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Private Profile</div>
                        <div className="text-xs text-[#5A451E]/75">Hide profile from public leaderboards</div>
                      </div>
                      <AppleSwitch
                        checked={privateProfile}
                        onChange={(val) => {
                          playUiTick();
                          setPrivateProfile(val);
                          localStorage.setItem('nova_setting_private_profile', String(val));
                          showToast(val ? 'Profile is now Private' : 'Profile is Public');
                        }}
                        ariaLabel="Private profile toggle"
                      />
                    </div>

                    {/* Show Activity Status */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="font-black text-sm text-[#38290E]">Show Activity Status</div>
                        <div className="text-xs text-[#5A451E]/75">Display online status to peers</div>
                      </div>
                      <AppleSwitch
                        checked={showActivity}
                        onChange={(val) => {
                          playUiTick();
                          setShowActivity(val);
                          localStorage.setItem('nova_setting_show_activity', String(val));
                          showToast(val ? 'Activity Status Visible' : 'Activity Status Hidden');
                        }}
                        ariaLabel="Activity status toggle"
                      />
                    </div>

                    {/* Data & Privacy Policy Row */}
                    <button
                      type="button"
                      onClick={() => showToast('Data stored locally on client-side')}
                      className="w-full pt-2 flex items-center justify-between text-xs font-bold text-[#FF9B54] hover:text-[#d97d36] transition-colors cursor-pointer border-t border-white/40"
                    >
                      <span>Manage Data &amp; Terms</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* 5. Support & Session Card */}
                  <div className="rounded-[28px] bg-[#FFF9D6]/85 border border-white/80 p-5 shadow-[0_10px_24px_-8px_rgba(180,105,50,0.12)] space-y-3">
                    <button
                      type="button"
                      onClick={() => showToast('Support & Bug reports: support@kodapop.dev')}
                      className="w-full flex items-center justify-between py-2 text-xs font-bold text-[#38290E] hover:text-[#FF9B54] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#FF9B54]" />
                        <span>Help Center &amp; Report a Bug</span>
                      </span>
                      <span>→</span>
                    </button>

                    <div className="border-t border-white/60 pt-3">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full py-2.5 text-center text-sm font-black text-[#C84B31] hover:text-red-700 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>

      {/* =========================================================================
          5. MOBILE 5-TAB BOTTOM DOCK (lg:hidden)
          ========================================================================= */}
      <nav className="lg:hidden fixed bottom-4 inset-x-4 max-w-md mx-auto z-40">
        <div className="px-3 py-2 rounded-[28px] bg-[#FFFAF0]/90 backdrop-blur-2xl border border-white shadow-[0_12px_32px_-8px_rgba(74,59,24,0.25),inset_2px_2px_4px_rgba(255,255,255,0.9)] grid grid-cols-5 gap-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playUiTick();
                  setActiveTab(tab.id);
                  if (tab.id !== 'profile') {
                    setIsSettingsOpen(false);
                  }
                }}
                className={`py-1.5 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FF9B54] text-white shadow-[0_3px_8px_rgba(217,125,54,0.35)] scale-105'
                    : 'text-[#5A451E] hover:text-[#38290E]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-bold tracking-tight mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* =========================================================================
          MODAL 1: LESSON PREVIEW MODAL
          ========================================================================= */}
      <AnimatePresence>
        {isLessonModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#38290E]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="w-full max-w-md p-6 sm:p-8 rounded-[36px] bg-[#FFF5B8]/95 backdrop-blur-2xl border border-white/80 shadow-[0_24px_48px_-12px_rgba(180,105,50,0.3),inset_3px_3px_6px_rgba(255,255,255,0.9)] relative"
            >
              <button
                onClick={() => setIsLessonModalOpen(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/60 hover:bg-white flex items-center justify-center text-[#4A3B18] cursor-pointer transition-all border border-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-4 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFAF0] text-[#FF9B54] text-xs font-mono font-black border border-[#DDCAB3] shadow-sm">
                  <span>Level 1</span>
                  <span>•</span>
                  <span>Lesson 1</span>
                </div>

                <h2 className="text-2xl font-black text-[#38290E]">
                  Variables &amp; State Rebinding
                </h2>

                <p className="text-sm font-bold text-[#5A451E] leading-relaxed">
                  Manipulate labeled value boxes and see how programs hold onto information in memory without terminal friction.
                </p>

                <div className="rounded-[24px] bg-[#FFF0DB] p-4 border border-[#FF9B54]/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4A3B18]">
                    <span>Interactive Sandbox Ready</span>
                    <span className="text-[#FF9B54] font-black">+150 XP</span>
                  </div>
                  <p className="text-xs font-medium text-[#5A451E]">
                    Visual syntax snapping with instant under-50ms visual feedback.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      playUiTick();
                      setIsLessonModalOpen(false);
                      navigate('/puzzle?level=1');
                    }}
                    className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-3.5 rounded-[20px] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 text-[#38290E] fill-[#38290E]" />
                    <span>Launch Puzzle</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL 2: DRILL DETAILS MODAL
          ========================================================================= */}
      <AnimatePresence>
        {selectedDrillModal !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#38290E]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="w-full max-w-md p-6 sm:p-8 rounded-[36px] bg-[#FFF5B8]/95 backdrop-blur-2xl border border-white/80 shadow-[0_24px_48px_-12px_rgba(180,105,50,0.3),inset_3px_3px_6px_rgba(255,255,255,0.9)] relative"
            >
              <button
                onClick={() => setSelectedDrillModal(null)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/60 hover:bg-white flex items-center justify-center text-[#4A3B18] cursor-pointer transition-all border border-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-4 text-left">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9B54]">
                  Quick Drill Info
                </span>

                <h2 className="text-2xl font-black text-[#38290E]">
                  {quickDrills.find((d) => d.id === selectedDrillModal)?.title}
                </h2>

                <p className="text-sm font-bold text-[#5A451E] leading-relaxed">
                  {quickDrills.find((d) => d.id === selectedDrillModal)?.desc}
                </p>

                <div className="p-4 rounded-[22px] bg-white/60 border border-white text-xs font-mono font-bold text-[#5A451E] flex items-center justify-between">
                  <span>Target Time: ~3 mins</span>
                  <span className="text-[#FF9B54] font-black">+50 XP</span>
                </div>

                <button
                  onClick={() => {
                    playUiTick();
                    const drillId = selectedDrillModal || 'bug-hunt';
                    setSelectedDrillModal(null);
                    navigate(`/puzzle?drill=${drillId}`);
                  }}
                  className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-3.5 rounded-[20px] shadow-[0_6px_0_#D97D36] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Start Drill →</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL 3: ALL TRACKS SWITCHER
          ========================================================================= */}
      <AnimatePresence>
        {isTrackModalOpen && (
          <div
            onClick={() => {
              setComingSoonTrackNotice(null);
              setIsTrackModalOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#38290E]/35 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg p-6 sm:p-8 rounded-[36px] bg-[#FFF5B8]/95 backdrop-blur-2xl border border-white/80 shadow-[0_24px_48px_-12px_rgba(180,105,50,0.3),inset_3px_3px_6px_rgba(255,255,255,0.9)] relative"
            >
              <button
                onClick={() => {
                  setComingSoonTrackNotice(null);
                  setIsTrackModalOpen(false);
                }}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/60 hover:bg-white flex items-center justify-center text-[#4A3B18] cursor-pointer transition-all border border-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-left mb-6">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9B54]">
                  All Tracks
                </span>
                <h2 className="text-2xl font-black text-[#38290E]">
                  Switch Logic Track
                </h2>
                <p className="text-xs font-bold text-[#5A451E] mt-0.5">
                  Your progress in each language is securely preserved.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {AVAILABLE_TRACKS.map((track) => {
                  const isCurrent = activeTrack === track.id;
                  const isComingSoon = track.status === 'coming_soon';
                  return (
                    <button
                      key={track.id}
                      onClick={() => {
                        if (isComingSoon) {
                          playError();
                          setComingSoonTrackNotice(
                            `${track.name} is coming soon! Start with Python first—your logic progress carries forward.`
                          );
                          showToast(`${track.name} track is in development — Python is ready to play!`, 2200);
                          return;
                        }
                        playUiTick();
                        handleSelectTrack(track.id);
                      }}
                      className={`p-4 rounded-[22px] text-left transition-all flex flex-col justify-between ${
                        isComingSoon
                          ? 'bg-[#F5F2EB] border border-stone-200 opacity-60 grayscale cursor-not-allowed select-none'
                          : isCurrent
                          ? 'bg-[#FFF0DB] border-2 border-[#FF9B54] shadow-[0_4px_0_#D97D36] translate-y-0.5 cursor-pointer'
                          : 'bg-[#FFFAF0] hover:bg-white border border-white shadow-[0_4px_0_#DDCAB3] active:translate-y-0.5 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-2xl">{track.icon}</span>
                        {isCurrent && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF9B54] text-white text-[9px] font-black uppercase tracking-wider">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Active</span>
                          </div>
                        )}
                        {isComingSoon && (
                          <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[9px] font-black uppercase tracking-wider font-mono">
                            COMING SOON
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="font-black text-sm text-[#38290E]">{track.name}</div>
                        <div className="text-[11px] font-medium text-[#5A451E]/75 leading-tight mt-0.5">
                          {track.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {comingSoonTrackNotice && (
                <div className="mb-4 p-3 rounded-2xl bg-[#FFFDF7] border-2 border-orange-300 text-xs font-bold text-[#4A3B18] shadow-sm">
                  {comingSoonTrackNotice}
                </div>
              )}

              <button
                onClick={() => {
                  setComingSoonTrackNotice(null);
                  setIsTrackModalOpen(false);
                }}
                className="w-full bg-white/80 hover:bg-white text-[#4A3B18] font-bold py-3.5 rounded-[20px] border border-white shadow-sm cursor-pointer transition-all"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
