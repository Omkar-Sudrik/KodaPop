import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Flame,
  Gem,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Trophy,
  Zap,
  Target,
  ShieldCheck,
  Award,
  ArrowRight,
} from 'lucide-react';
import { NovaProgress, isCourseComplete } from '../../utils/progressionStore';
import { playUiTick, playBossClear } from '../../utils/soundEngine';

const CLAIMED_QUESTS_STORAGE_KEY = 'nova_claimed_daily_quests_v1';

export interface DailyQuestReward {
  questId: number;
  xp?: number;
  gems?: number;
  hearts?: number;
}

interface QuestsDashboardProps {
  progress: NovaProgress;
  gems: number;
  hearts?: number;
  onClaimQuestReward: (reward: DailyQuestReward) => void;
  onBackToLearn?: () => void;
  onNavigateTab?: (tab: 'learn' | 'practice') => void;
}

interface DailyQuestDefinition {
  id: number;
  title: string;
  description: string;
  current: number;
  target: number;
  rewardLabel: string;
  reward: DailyQuestReward;
  actionTab: 'learn' | 'practice';
  actionLabel: string;
}

interface CareerMilestone {
  id: string;
  title: string;
  condition: string;
  rewardLabel: string;
  current: number;
  target: number;
  isUnlocked: boolean;
}

function loadClaimedQuestIds(): number[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = localStorage.getItem(CLAIMED_QUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map(Number).filter((n) => !Number.isNaN(n));
    }
    return [];
  } catch {
    return [];
  }
}

function saveClaimedQuestIds(ids: number[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(CLAIMED_QUESTS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors
  }
}

export const QuestsDashboard: React.FC<QuestsDashboardProps> = ({
  progress,
  gems,
  onClaimQuestReward,
  onBackToLearn,
  onNavigateTab,
}) => {
  const [claimedIds, setClaimedIds] = useState<number[]>(() => loadClaimedQuestIds());
  const [justClaimedId, setJustClaimedId] = useState<number | null>(null);
  const claimingGuardRef = useRef<Set<number>>(new Set(loadClaimedQuestIds()));

  useEffect(() => {
    const syncClaimed = () => {
      const fresh = loadClaimedQuestIds();
      claimingGuardRef.current = new Set(fresh);
      setClaimedIds(fresh);
    };
    window.addEventListener('nova-progress-updated', syncClaimed);
    window.addEventListener('storage', syncClaimed);
    return () => {
      window.removeEventListener('nova-progress-updated', syncClaimed);
      window.removeEventListener('storage', syncClaimed);
    };
  }, []);

  const unlockedLevel = Math.max(1, Number(progress.unlockedLevel) || 1);
  const totalXP = Math.max(0, Number(progress.totalXP) || 0);
  const streak = Math.max(0, Number(progress.bestStreak) || Number(progress.currentStreak) || 0);
  const completedLevels = Array.isArray(progress.completedLevels) ? progress.completedLevels : [];

  const puzzlesCompleted = Object.values(progress.completedSteps || {}).reduce(
    (acc, steps) => acc + (Array.isArray(steps) ? steps.length : 0),
    0
  );

  const dailyQuests: DailyQuestDefinition[] = [
    {
      id: 1,
      title: 'Complete 1 Logic Puzzle',
      description: 'Finish any World stage in Learn mode to build daily momentum.',
      current: Math.min(puzzlesCompleted, 1),
      target: 1,
      rewardLabel: '+10 XP',
      reward: { questId: 1, xp: 10 },
      actionTab: 'learn',
      actionLabel: 'Open Worlds →',
    },
    {
      id: 2,
      title: 'Earn 20 XP in Daily Drills',
      description: 'Reach 20 Total XP through Puzzles or Daily Practice exercises.',
      current: Math.min(totalXP, 20),
      target: 20,
      rewardLabel: '+5 Gems',
      reward: { questId: 2, gems: 5 },
      actionTab: 'practice',
      actionLabel: 'Practice Now →',
    },
    {
      id: 3,
      title: 'Complete 3 Puzzles',
      description: 'Complete 3 World stages to strengthen your Python fundamentals.',
      current: Math.min(puzzlesCompleted, 3),
      target: 3,
      rewardLabel: '+1 Heart',
      reward: { questId: 3, hearts: 1 },
      actionTab: 'learn',
      actionLabel: 'Open Worlds →',
    },
  ];

  const allWorldsCleared =
    unlockedLevel > 10 ||
    isCourseComplete(progress) ||
    completedLevels.length >= 10 ||
    puzzlesCompleted >= 50;

  const milestones: CareerMilestone[] = [
    {
      id: 'first-steps',
      title: 'First Steps',
      condition: 'Clear World 01',
      rewardLabel: '+50 XP',
      current: unlockedLevel >= 2 ? 1 : 0,
      target: 1,
      isUnlocked: unlockedLevel >= 2,
    },
    {
      id: 'core-foundations',
      title: 'Core Foundations',
      condition: 'Complete Core Python, Worlds 01–05',
      rewardLabel: '+150 XP',
      current: Math.min(Math.max(unlockedLevel - 1, 0), 5),
      target: 5,
      isUnlocked: unlockedLevel >= 6,
    },
    {
      id: 'advanced-systems',
      title: 'Advanced Systems',
      condition: 'Unlock World 07',
      rewardLabel: '+25 Gems',
      current: Math.min(unlockedLevel, 7),
      target: 7,
      isUnlocked: unlockedLevel >= 7,
    },
    {
      id: 'python-architect',
      title: 'Python Architect',
      condition: 'Complete all 10 Worlds',
      rewardLabel: '+500 XP',
      current: Math.min(allWorldsCleared ? 10 : completedLevels.length, 10),
      target: 10,
      isUnlocked: allWorldsCleared,
    },
    {
      id: 'consistent-practice',
      title: 'Consistent Practice',
      condition: 'Reach 100 Total XP',
      rewardLabel: '+15 Gems',
      current: Math.min(totalXP, 100),
      target: 100,
      isUnlocked: totalXP >= 100,
    },
    {
      id: 'dedicated-streak',
      title: 'Dedicated Streak',
      condition: 'Maintain a 3-Day Streak',
      rewardLabel: '+20 Gems',
      current: Math.min(streak, 3),
      target: 3,
      isUnlocked: streak >= 3,
    },
  ];

  const handleClaim = (quest: DailyQuestDefinition) => {
    if (
      quest.current < quest.target ||
      claimedIds.includes(quest.id) ||
      claimingGuardRef.current.has(quest.id) ||
      loadClaimedQuestIds().includes(quest.id)
    ) {
      return;
    }
    claimingGuardRef.current.add(quest.id);
    playBossClear();
    const nextClaimed = Array.from(new Set([...claimedIds, quest.id]));
    setClaimedIds(nextClaimed);
    saveClaimedQuestIds(nextClaimed);
    setJustClaimedId(quest.id);
    onClaimQuestReward(quest.reward);
    setTimeout(() => setJustClaimedId(null), 500);
  };

  const unlockedMilestoneCount = milestones.filter((m) => m.isUnlocked).length;

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      {/* Header Card */}
      <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-3xl p-6 shadow-sm transition-all duration-200 ease-out">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 border border-orange-200 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
              <span>DAILY &amp; MILESTONE GOALS</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917] tracking-tight">
              Quests &amp; Milestones
            </h1>
            <p className="text-xs sm:text-sm font-medium text-stone-600 max-w-2xl leading-relaxed">
              Track your daily momentum and unlock permanent mastery rewards as you advance through Python.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-800 border-b-4 border-b-black text-xs font-mono font-bold"
                title={`Current Streak: ${streak}x`}
              >
                <Flame className="w-3.5 h-3.5 text-[#F97316] fill-[#F97316]" />
                <span>{streak}x Streak</span>
              </div>

              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 text-[#1C1917] text-xs font-mono font-bold"
                title={`Gems Balance: ${gems}`}
              >
                <Gem className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{gems} Gems</span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 text-stone-700 text-xs font-mono font-bold">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                <span>14h left</span>
              </div>
            </div>

            {onBackToLearn && (
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  onBackToLearn();
                }}
                className="px-4 py-2 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-2 cursor-pointer shrink-0 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4 text-[#F97316]" />
                <span>Back to Worlds</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Section 1: Daily Quests */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#F97316]" />
            <h2 className="text-lg sm:text-xl font-black text-[#1C1917] tracking-tight">
              Daily Quests
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-stone-600">
            {dailyQuests.filter((q) => q.current >= q.target).length} / {dailyQuests.length} Ready
          </span>
        </div>

        <div className="space-y-3.5">
          {dailyQuests.map((quest, idx) => {
            const isComplete = quest.current >= quest.target;
            const isClaimed = claimedIds.includes(quest.id);
            const isReadyToClaim = isComplete && !isClaimed;
            const pct = Math.min(100, Math.round((quest.current / quest.target) * 100));

            return (
              <div
                key={quest.id}
                style={{ animationDelay: `${idx * 50}ms` }}
                className={`animate-fade-in-up rounded-2xl p-5 border-2 border-b-4 shadow-sm transition-all duration-200 ease-out flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isReadyToClaim
                    ? 'bg-orange-50/70 border-orange-400 border-b-orange-500 hover:-translate-y-0.5'
                    : isClaimed
                    ? 'bg-[#FFFDF7] border-emerald-300 border-b-emerald-400'
                    : 'bg-[#FFFDF7] border-stone-200/90 border-b-stone-300/90 hover:-translate-y-0.5 hover:border-orange-300 hover:border-b-orange-400 hover:shadow-md'
                } ${justClaimedId === quest.id ? 'scale-[1.01]' : ''}`}
              >
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isClaimed
                            ? 'bg-emerald-500 border-emerald-600 text-white'
                            : isReadyToClaim
                            ? 'bg-[#F97316] border-orange-600 text-white'
                            : 'bg-orange-50 border-orange-200 text-[#F97316]'
                        }`}
                      >
                        {isClaimed ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Zap className="w-4 h-4 fill-current" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-base text-[#1C1917] leading-tight">
                          {quest.title}
                        </h3>
                        <p className="text-xs font-medium text-stone-600 mt-0.5">
                          {quest.description}
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-orange-100/80 text-orange-800 border border-orange-200 font-mono font-bold text-xs shrink-0">
                      {quest.rewardLabel}
                    </span>
                  </div>

                  {/* Animated Progress Fill */}
                  <div className="space-y-1.5">
                    <div className="h-3 w-full bg-stone-200/80 rounded-full overflow-hidden border border-stone-300/60">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${
                          isClaimed
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-orange-500 to-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold text-stone-500">
                      <span>
                        {isClaimed ? 'Reward claimed' : isComplete ? 'Ready to claim' : 'In progress'}
                      </span>
                      <span className="text-[#1C1917]">
                        {quest.current} / {quest.target}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive Action Button */}
                <div className="flex items-center gap-2 shrink-0 md:pl-3">
                  {isClaimed ? (
                    <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 border-b-4 border-b-emerald-400 text-emerald-700 font-bold text-xs whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Claimed ✓</span>
                    </span>
                  ) : isReadyToClaim ? (
                    <button
                      type="button"
                      onClick={() => handleClaim(quest)}
                      className="px-5 py-2.5 bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs border-2 border-orange-600 border-b-4 border-b-orange-700 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm cursor-pointer whitespace-nowrap animate-pulse"
                    >
                      Claim Reward
                    </button>
                  ) : (
                    onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => {
                          playUiTick();
                          onNavigateTab(quest.actionTab);
                        }}
                        className="px-4 py-2.5 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-semibold text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 shadow-sm"
                      >
                        <span>{quest.actionLabel.replace(' →', '')}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Career Milestones */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F97316]" />
            <h2 className="text-lg sm:text-xl font-black text-[#1C1917] tracking-tight">
              Career Milestones
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-stone-600">
            {unlockedMilestoneCount} / {milestones.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {milestones.map((milestone, idx) => {
            const pct = Math.min(100, Math.round((milestone.current / milestone.target) * 100));

            return (
              <div
                key={milestone.id}
                style={{ animationDelay: `${(idx + 3) * 45}ms` }}
                className={`animate-fade-in-up rounded-2xl p-5 border-2 border-b-4 shadow-sm transition-all duration-200 ease-out flex flex-col justify-between gap-4 hover:-translate-y-0.5 ${
                  milestone.isUnlocked
                    ? 'bg-[#FFFDF7] border-emerald-400 border-b-emerald-500'
                    : 'bg-[#FFFDF7] border-stone-200/90 border-b-stone-300/90 hover:border-orange-300 hover:border-b-orange-400'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                        milestone.isUnlocked
                          ? 'bg-emerald-500 border-emerald-600 text-white'
                          : 'bg-stone-100 border-stone-200 text-stone-700'
                      }`}
                    >
                      {milestone.isUnlocked ? (
                        <Award className="w-3 h-3" />
                      ) : (
                        <Target className="w-3 h-3 text-[#F97316]" />
                      )}
                      <span>{milestone.isUnlocked ? 'Unlocked' : 'In Progress'}</span>
                    </span>

                    <span className="px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#1C1917] font-mono font-bold text-[11px]">
                      {milestone.rewardLabel}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center shrink-0 ${
                        milestone.isUnlocked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : 'bg-orange-50 border-orange-200 text-[#F97316]'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-base text-[#1C1917] leading-tight">
                        {milestone.title}
                      </h3>
                      <p className="text-xs font-medium text-stone-600 mt-0.5">
                        {milestone.condition}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full bg-stone-200/80 rounded-full overflow-hidden border border-stone-300/60">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        milestone.isUnlocked
                          ? 'bg-emerald-500'
                          : 'bg-gradient-to-r from-orange-500 to-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold text-stone-500">
                    <span>{milestone.isUnlocked ? 'Milestone reached' : 'Progress'}</span>
                    <span className={milestone.isUnlocked ? 'text-emerald-600' : 'text-[#1C1917]'}>
                      {milestone.current} / {milestone.target}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default QuestsDashboard;
