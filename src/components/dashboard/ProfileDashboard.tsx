import React, { useState, useEffect } from 'react';
import {
  Flame,
  Zap,
  CheckCircle2,
  Gem,
  ArrowLeft,
  Pencil,
  Check,
  X,
  Settings,
  BookOpen,
  Sliders,
} from 'lucide-react';
import { NovaProgress } from '../../utils/progressionStore';
import { playUiTick } from '../../utils/soundEngine';
import {
  PLAYER_NAME_STORAGE_KEY,
  resolveDisplayName,
  resolveActiveLeagueTier,
  LEAGUE_TIER_CONFIG,
} from './LeagueDashboard';
import { LeagueCrest, LeagueTier } from '../ui/LeagueCrest';

export type DifficultyModeOption = 'Vibe Coder' | 'Beginner' | 'Intermediate';

interface ProfileDashboardProps {
  progress: NovaProgress;
  gems: number;
  difficulty: string;
  onChangeDifficulty: (mode: DifficultyModeOption) => void;
  onBackToLearn?: () => void;
  onOpenSettings?: () => void;
}

const DIFFICULTY_CHOICES: {
  id: DifficultyModeOption;
  label: string;
  desc: string;
}[] = [
  {
    id: 'Vibe Coder',
    label: 'Vibe Coder',
    desc: 'Guided hints expanded with lighter slot density',
  },
  {
    id: 'Beginner',
    label: 'Beginner',
    desc: 'Balanced cues and step-by-step code framing',
  },
  {
    id: 'Intermediate',
    label: 'Intermediate',
    desc: 'Minimal hints with fuller logic construction',
  },
];

function buildMonogram(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'you') return 'Y';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function countWorldStages(progress: NovaProgress, worldIds: number[]): number {
  let total = 0;
  for (const id of worldIds) {
    if (Array.isArray(progress.completedLevels) && progress.completedLevels.includes(id)) {
      total += 5;
    } else if (progress.unlockedLevel > id) {
      total += 5;
    } else {
      const steps = progress.completedSteps?.[id];
      total += Array.isArray(steps) ? Math.min(5, steps.length) : 0;
    }
  }
  return Math.min(25, Math.max(0, total));
}

export const ProfileDashboard: React.FC<ProfileDashboardProps> = ({
  progress,
  gems,
  difficulty,
  onChangeDifficulty,
  onBackToLearn,
  onOpenSettings,
}) => {
  const [displayName, setDisplayName] = useState<string>(() => resolveDisplayName());
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>(displayName);

  useEffect(() => {
    const syncName = () => {
      const resolved = resolveDisplayName();
      setDisplayName(resolved);
    };
    window.addEventListener('nova-profile-updated', syncName);
    window.addEventListener('storage', syncName);
    return () => {
      window.removeEventListener('nova-profile-updated', syncName);
      window.removeEventListener('storage', syncName);
    };
  }, []);

  const unlockedLevel = Math.max(1, Number(progress.unlockedLevel) || 1);
  const totalXP = Math.max(0, Number(progress.totalXP) || 0);
  const streak = Math.max(0, Number(progress.bestStreak) || Number(progress.currentStreak) || 0);

  const [activeTier, setActiveTier] = useState<LeagueTier>(() =>
    resolveActiveLeagueTier(totalXP)
  );

  useEffect(() => {
    const syncTier = () => setActiveTier(resolveActiveLeagueTier(totalXP));
    syncTier();
    window.addEventListener('kodapop-league-updated', syncTier);
    window.addEventListener('storage', syncTier);
    return () => {
      window.removeEventListener('kodapop-league-updated', syncTier);
      window.removeEventListener('storage', syncTier);
    };
  }, [totalXP]);

  const coreCleared = countWorldStages(progress, [1, 2, 3, 4, 5]);
  const advCleared = countWorldStages(progress, [6, 7, 8, 9, 10]);
  const completedStages = coreCleared + advCleared;
  const corePercent = Math.round((coreCleared / 25) * 100);
  const advPercent = Math.round((advCleared / 25) * 100);

  const handleSaveName = () => {
    const trimmed = draftName.trim() || 'You';
    setDisplayName(trimmed);
    setDraftName(trimmed);
    setIsEditingName(false);
    try {
      localStorage.setItem(PLAYER_NAME_STORAGE_KEY, trimmed);
      window.dispatchEvent(new CustomEvent('nova-profile-updated', { detail: { name: trimmed } }));
    } catch {
      // Ignore storage error
    }
    playUiTick();
  };

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      {/* 1. Rich Charcoal Identity Header Card */}
      <div className="bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-800 border-b-4 border-b-black rounded-3xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F97316] border-2 border-orange-400 border-b-4 border-b-orange-700 text-white font-mono font-black text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-sm">
              {buildMonogram(displayName)}
            </div>

            <div className="space-y-1.5 min-w-0">
              {isEditingName ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    autoFocus
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') {
                        setDraftName(displayName);
                        setIsEditingName(false);
                      }
                    }}
                    placeholder="Enter display name"
                    className="px-3 py-1.5 rounded-xl bg-stone-900 border-2 border-orange-500 text-[#FFFDF7] text-sm font-bold focus:outline-none w-44 sm:w-56"
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="px-3 py-1.5 rounded-xl bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs border-2 border-orange-600 border-b-4 border-b-orange-700 active:translate-y-0.5 active:border-b-2 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playUiTick();
                      setDraftName(displayName);
                      setIsEditingName(false);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-xs border border-stone-700 cursor-pointer flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#FFFDF7] tracking-tight truncate">
                    {displayName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      playUiTick();
                      setDraftName(displayName);
                      setIsEditingName(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 hover:text-orange-400 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Name</span>
                  </button>
                </div>
              )}

              <p className="text-xs font-mono font-bold text-orange-400">
                Python Track • World {String(unlockedLevel).padStart(2, '0')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-900 border-2 border-stone-700 text-xs font-mono font-bold text-amber-300">
              <LeagueCrest tier={activeTier} size="sm" />
              <span>{LEAGUE_TIER_CONFIG[activeTier].name} League</span>
            </div>

            {onOpenSettings && (
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  onOpenSettings();
                }}
                aria-label="Open Settings"
                title="Settings"
                className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-[#FFFDF7] font-medium text-xs border-2 border-stone-700 border-b-4 border-b-black transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Settings</span>
              </button>
            )}

            {onBackToLearn && (
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  onBackToLearn();
                }}
                className="px-4 py-2 bg-[#FFFDF7] hover:bg-orange-50 text-[#1C1917] font-semibold text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Back to Worlds</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. 4-Card Telemetry Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          style={{ animationDelay: '40ms' }}
          className="animate-fade-in-up bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400 transition-all duration-200 ease-out space-y-2"
        >
          <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
            <Flame className="w-4 h-4 text-[#F97316] fill-[#F97316]" />
          </div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
            Current Streak
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#1C1917] font-mono">
            {streak} Days
          </div>
        </div>

        <div
          style={{ animationDelay: '80ms' }}
          className="animate-fade-in-up bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400 transition-all duration-200 ease-out space-y-2"
        >
          <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#F97316] fill-[#F97316]" />
          </div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
            Total XP
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#1C1917] font-mono">
            {totalXP} XP
          </div>
        </div>

        <div
          style={{ animationDelay: '120ms' }}
          className="animate-fade-in-up bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400 transition-all duration-200 ease-out space-y-2"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
            Stages Cleared
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#1C1917] font-mono">
            {completedStages} / 50
          </div>
        </div>

        <div
          style={{ animationDelay: '160ms' }}
          className="animate-fade-in-up bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400 transition-all duration-200 ease-out space-y-2"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center">
            <Gem className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
            Gems Balance
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#1C1917] font-mono">{gems}</div>
        </div>
      </div>

      {/* 3. Python Mastery Progress Card */}
      <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#F97316]" />
            </div>
            <h2 className="text-lg font-black text-[#1C1917] tracking-tight">Curriculum Mastery</h2>
          </div>
          <span className="text-xs font-mono font-bold text-stone-500">
            {Math.round((completedStages / 50) * 100)}% Overall
          </span>
        </div>

        <div className="space-y-4">
          {/* Core Python */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#1C1917]">
              <span>
                Core Python <span className="text-stone-500 font-medium">(Worlds 01–05)</span>
              </span>
              <span className="font-mono text-xs text-stone-700">
                {coreCleared} / 25 Stages ({corePercent}%)
              </span>
            </div>
            <div className="h-3 w-full bg-stone-200/80 rounded-full overflow-hidden border border-stone-300/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500 ease-out"
                style={{ width: `${corePercent}%` }}
              />
            </div>
          </div>

          {/* Advanced Python */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#1C1917]">
              <span>
                Advanced Python <span className="text-stone-500 font-medium">(Worlds 06–10)</span>
              </span>
              <span className="font-mono text-xs text-stone-700">
                {advCleared} / 25 Stages ({advPercent}%)
              </span>
            </div>
            <div className="h-3 w-full bg-stone-200/80 rounded-full overflow-hidden border border-stone-300/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500 ease-out"
                style={{ width: `${advPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Learning Mode Preferences Card */}
      <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
            <Sliders className="w-4 h-4 text-[#F97316]" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#1C1917] tracking-tight">
              Learning Mode Preferences
            </h2>
            <p className="text-xs font-medium text-stone-600">
              Adjust puzzle hint depth and chip layout density across Worlds.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DIFFICULTY_CHOICES.map((mode) => {
            const isSelected = difficulty === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  playUiTick();
                  onChangeDifficulty(mode.id);
                }}
                className={`rounded-2xl p-4 text-left border-2 border-b-4 transition-all duration-150 ease-out cursor-pointer ${
                  isSelected
                    ? 'bg-orange-50/70 border-orange-400 border-b-orange-500 shadow-sm'
                    : 'bg-[#FFFDF7] border-stone-200/90 border-b-stone-300/90 hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-sm text-[#1C1917]">{mode.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      isSelected
                        ? 'bg-[#F97316] text-white'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {isSelected ? 'ACTIVE' : 'SELECT'}
                  </span>
                </div>
                <p className="text-xs font-medium text-stone-600 mt-1.5 leading-relaxed">
                  {mode.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProfileDashboard;

