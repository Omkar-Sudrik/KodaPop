import React, { useMemo, useState, useEffect } from 'react';
import {
  Trophy,
  ArrowLeft,
  Clock,
  Flame,
  Zap,
  Sparkles,
} from 'lucide-react';
import { NovaProgress } from '../../utils/progressionStore';
import { playUiTick, playBossClear } from '../../utils/soundEngine';
import { LeagueCrest, LeagueTier as CrestTier } from '../ui/LeagueCrest';

export const PLAYER_NAME_STORAGE_KEY = 'nova_display_name';
export const LEAGUE_TIER_STORAGE_KEY = 'kodapop_league_tier_v1';

export const LEAGUE_TIER_ORDER: CrestTier[] = [
  'bronze',
  'silver',
  'gold',
  'platinum',
  'obsidian',
];

export const LEAGUE_TIER_CONFIG: Record<
  CrestTier,
  { name: string; minXp: number; conditionText: string }
> = {
  bronze: { name: 'Bronze', minXp: 0, conditionText: 'Starting Tier' },
  silver: { name: 'Silver', minXp: 250, conditionText: 'Top 3 or 250 XP' },
  gold: { name: 'Gold', minXp: 600, conditionText: 'Top 3 or 600 XP' },
  platinum: { name: 'Platinum', minXp: 1200, conditionText: 'Top 3 or 1,200 XP' },
  obsidian: { name: 'Obsidian', minXp: 2500, conditionText: 'Top 3 or 2,500 XP' },
};

export function getHighestXpEarnedTier(totalXP: number): CrestTier {
  const safeXp = Math.max(0, Number(totalXP) || 0);
  if (safeXp >= 2500) return 'obsidian';
  if (safeXp >= 1200) return 'platinum';
  if (safeXp >= 600) return 'gold';
  if (safeXp >= 250) return 'silver';
  return 'bronze';
}

export function resolveActiveLeagueTier(totalXP: number): CrestTier {
  let storedTier: CrestTier = 'bronze';
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = localStorage.getItem(LEAGUE_TIER_STORAGE_KEY);
      if (raw && LEAGUE_TIER_ORDER.includes(raw as CrestTier)) {
        storedTier = raw as CrestTier;
      }
    } catch {
      // Safe fallback
    }
  }
  const xpTier = getHighestXpEarnedTier(totalXP);
  const storedIdx = LEAGUE_TIER_ORDER.indexOf(storedTier);
  const xpIdx = LEAGUE_TIER_ORDER.indexOf(xpTier);
  return LEAGUE_TIER_ORDER[Math.max(storedIdx, xpIdx)] || 'bronze';
}

interface LeagueDashboardProps {
  progress: NovaProgress;
  onBackToLearn?: () => void;
}

interface LearnerStanding {
  id: string;
  name: string;
  monogram: string;
  xp: number;
  isUser: boolean;
  trackNote: string;
}

const RIVAL_BRACKETS_BY_TIER: Record<CrestTier, Omit<LearnerStanding, 'isUser'>[]> = {
  bronze: [
    { id: 'b1', name: 'Kaelen V.', monogram: 'KV', xp: 240, trackNote: 'World 05 • Python Track' },
    { id: 'b2', name: 'Nadia S.', monogram: 'NS', xp: 195, trackNote: 'World 04 • Python Track' },
    { id: 'b3', name: 'Darius M.', monogram: 'DM', xp: 160, trackNote: 'World 04 • Python Track' },
    { id: 'b4', name: 'Elena R.', monogram: 'ER', xp: 125, trackNote: 'World 03 • Python Track' },
    { id: 'b5', name: 'Marcus T.', monogram: 'MT', xp: 90, trackNote: 'World 03 • Python Track' },
    { id: 'b6', name: 'Sora K.', monogram: 'SK', xp: 65, trackNote: 'World 02 • Python Track' },
    { id: 'b7', name: 'Liam P.', monogram: 'LP', xp: 40, trackNote: 'World 02 • Python Track' },
    { id: 'b8', name: 'Maya L.', monogram: 'ML', xp: 20, trackNote: 'World 01 • Python Track' },
    { id: 'b9', name: 'Noah B.', monogram: 'NB', xp: 10, trackNote: 'World 01 • Python Track' },
  ],
  silver: [
    { id: 's1', name: 'Aria C.', monogram: 'AC', xp: 550, trackNote: 'World 06 • Python Track' },
    { id: 's2', name: 'Devon H.', monogram: 'DH', xp: 490, trackNote: 'World 06 • Python Track' },
    { id: 's3', name: 'Tessa W.', monogram: 'TW', xp: 440, trackNote: 'World 05 • Python Track' },
    { id: 's4', name: 'Julian F.', monogram: 'JF', xp: 395, trackNote: 'World 05 • Python Track' },
    { id: 's5', name: 'Mina K.', monogram: 'MK', xp: 360, trackNote: 'World 04 • Python Track' },
    { id: 's6', name: 'Owen G.', monogram: 'OG', xp: 330, trackNote: 'World 04 • Python Track' },
    { id: 's7', name: 'Chloe N.', monogram: 'CN', xp: 310, trackNote: 'World 03 • Python Track' },
    { id: 's8', name: 'Theo B.', monogram: 'TB', xp: 295, trackNote: 'World 03 • Python Track' },
    { id: 's9', name: 'Iris D.', monogram: 'ID', xp: 280, trackNote: 'World 02 • Python Track' },
  ],
  gold: [
    { id: 'g1', name: 'Rohan P.', monogram: 'RP', xp: 1100, trackNote: 'World 08 • Python Track' },
    { id: 'g2', name: 'Freya L.', monogram: 'FL', xp: 1010, trackNote: 'World 08 • Python Track' },
    { id: 'g3', name: 'Caleb S.', monogram: 'CS', xp: 930, trackNote: 'World 07 • Python Track' },
    { id: 'g4', name: 'Zara M.', monogram: 'ZM', xp: 860, trackNote: 'World 07 • Python Track' },
    { id: 'g5', name: 'Victor K.', monogram: 'VK', xp: 800, trackNote: 'World 06 • Python Track' },
    { id: 'g6', name: 'Hannah J.', monogram: 'HJ', xp: 750, trackNote: 'World 06 • Python Track' },
    { id: 'g7', name: 'Lucas E.', monogram: 'LE', xp: 710, trackNote: 'World 05 • Python Track' },
    { id: 'g8', name: 'Nora V.', monogram: 'NV', xp: 680, trackNote: 'World 05 • Python Track' },
    { id: 'g9', name: 'Samir R.', monogram: 'SR', xp: 650, trackNote: 'World 04 • Python Track' },
  ],
  platinum: [
    { id: 'p1', name: 'Kenji T.', monogram: 'KT', xp: 2200, trackNote: 'World 10 • Python Track' },
    { id: 'p2', name: 'Clara M.', monogram: 'CM', xp: 2040, trackNote: 'World 09 • Python Track' },
    { id: 'p3', name: 'Mateo R.', monogram: 'MR', xp: 1890, trackNote: 'World 09 • Python Track' },
    { id: 'p4', name: 'Sienna B.', monogram: 'SB', xp: 1760, trackNote: 'World 08 • Python Track' },
    { id: 'p5', name: 'Axel N.', monogram: 'AN', xp: 1650, trackNote: 'World 08 • Python Track' },
    { id: 'p6', name: 'Leah H.', monogram: 'LH', xp: 1550, trackNote: 'World 07 • Python Track' },
    { id: 'p7', name: 'Gavin D.', monogram: 'GD', xp: 1460, trackNote: 'World 07 • Python Track' },
    { id: 'p8', name: 'Vera C.', monogram: 'VC', xp: 1380, trackNote: 'World 06 • Python Track' },
    { id: 'p9', name: 'Tariq A.', monogram: 'TA', xp: 1300, trackNote: 'World 06 • Python Track' },
  ],
  obsidian: [
    { id: 'o1', name: 'Renata S.', monogram: 'RS', xp: 4200, trackNote: 'World 10 • Python Track' },
    { id: 'o2', name: 'Nikolai Z.', monogram: 'NZ', xp: 3920, trackNote: 'World 10 • Python Track' },
    { id: 'o3', name: 'Mei-Ling W.', monogram: 'MW', xp: 3680, trackNote: 'World 10 • Python Track' },
    { id: 'o4', name: 'Jonas K.', monogram: 'JK', xp: 3450, trackNote: 'World 09 • Python Track' },
    { id: 'o5', name: 'Amara O.', monogram: 'AO', xp: 3240, trackNote: 'World 09 • Python Track' },
    { id: 'o6', name: 'Felix D.', monogram: 'FD', xp: 3050, trackNote: 'World 09 • Python Track' },
    { id: 'o7', name: 'Yuki M.', monogram: 'YM', xp: 2880, trackNote: 'World 08 • Python Track' },
    { id: 'o8', name: 'Rafael G.', monogram: 'RG', xp: 2730, trackNote: 'World 08 • Python Track' },
    { id: 'o9', name: 'Talia P.', monogram: 'TP', xp: 2600, trackNote: 'World 08 • Python Track' },
  ],
};

function sanitizeLegacyName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || /^(returning\s*agent|operative|you\s*\(operative\))$/i.test(trimmed)) {
    return 'You';
  }
  return trimmed;
}

export function resolveDisplayName(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'You';
  }
  try {
    const customName = localStorage.getItem(PLAYER_NAME_STORAGE_KEY);
    if (customName && customName.trim().length > 0) {
      return sanitizeLegacyName(customName);
    }
    const rawUser = localStorage.getItem('nova_user');
    if (rawUser) {
      const trimmed = rawUser.trim();
      if (trimmed.startsWith('{')) {
        const parsed = JSON.parse(trimmed) as {
          username?: string;
          name?: string;
        };
        const candidate = parsed.username || parsed.name;
        if (candidate && candidate.trim().length > 0) {
          return sanitizeLegacyName(candidate);
        }
      } else if (trimmed.length > 0) {
        return sanitizeLegacyName(trimmed);
      }
    }
  } catch {
    // Safe fallback on storage read failure
  }
  return 'You';
}

function buildMonogram(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'you') return 'Y';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) {
    return 'bg-amber-100 text-amber-800 border-amber-300';
  }
  if (rank === 2) {
    return 'bg-stone-200 text-stone-700 border-stone-300';
  }
  if (rank === 3) {
    return 'bg-orange-100 text-orange-800 border-orange-300';
  }
  return 'bg-stone-100 text-stone-700 border-stone-200';
}

export const LeagueDashboard: React.FC<LeagueDashboardProps> = ({ progress, onBackToLearn }) => {
  const [displayName, setDisplayName] = useState<string>(() => resolveDisplayName());
  const playerXp = Math.max(0, Number(progress.totalXP) || 0);
  const playerLevel = Math.max(1, Number(progress.unlockedLevel) || 1);
  const playerStreak = Math.max(0, Number(progress.bestStreak) || Number(progress.currentStreak) || 0);

  const [activeTier, setActiveTier] = useState<CrestTier>(() => resolveActiveLeagueTier(playerXp));
  const [promotedNotice, setPromotedNotice] = useState<string | null>(null);

  useEffect(() => {
    const syncName = () => setDisplayName(resolveDisplayName());
    const syncLeagueTier = () => {
      setActiveTier(resolveActiveLeagueTier(playerXp));
    };
    window.addEventListener('nova-profile-updated', syncName);
    window.addEventListener('kodapop-league-updated', syncLeagueTier);
    window.addEventListener('storage', syncName);
    window.addEventListener('storage', syncLeagueTier);
    return () => {
      window.removeEventListener('nova-profile-updated', syncName);
      window.removeEventListener('kodapop-league-updated', syncLeagueTier);
      window.removeEventListener('storage', syncName);
      window.removeEventListener('storage', syncLeagueTier);
    };
  }, [playerXp]);

  // Auto-promote when playerXp crosses a higher tier threshold
  useEffect(() => {
    const resolved = resolveActiveLeagueTier(playerXp);
    const resolvedIdx = LEAGUE_TIER_ORDER.indexOf(resolved);
    const activeIdx = LEAGUE_TIER_ORDER.indexOf(activeTier);
    if (resolvedIdx > activeIdx) {
      setActiveTier(resolved);
      try {
        localStorage.setItem(LEAGUE_TIER_STORAGE_KEY, resolved);
        window.dispatchEvent(new CustomEvent('kodapop-league-updated', { detail: resolved }));
      } catch {
        // Ignore storage write errors
      }
    }
  }, [playerXp, activeTier]);

  // Clear inline promotion celebration cleanly
  useEffect(() => {
    if (!promotedNotice) return;
    const timer = setTimeout(() => setPromotedNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [promotedNotice]);

  const activeTierIdx = LEAGUE_TIER_ORDER.indexOf(activeTier);
  const nextTier: CrestTier | null =
    activeTierIdx >= 0 && activeTierIdx < LEAGUE_TIER_ORDER.length - 1
      ? LEAGUE_TIER_ORDER[activeTierIdx + 1]
      : null;

  const standings = useMemo(() => {
    const levelText = String(playerLevel).padStart(2, '0');
    const playerEntry: LearnerStanding = {
      id: 'current-user',
      name: displayName,
      monogram: buildMonogram(displayName),
      xp: playerXp,
      isUser: true,
      trackNote: `World ${levelText} • Python Track`,
    };

    const rivals = RIVAL_BRACKETS_BY_TIER[activeTier] || RIVAL_BRACKETS_BY_TIER.bronze;
    const merged: LearnerStanding[] = [
      ...rivals.map((r) => ({ ...r, isUser: false })),
      playerEntry,
    ];

    merged.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (a.isUser !== b.isUser) return a.isUser ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return merged;
  }, [displayName, playerXp, playerLevel, activeTier]);

  const userRank = standings.findIndex((entry) => entry.isUser) + 1;
  const rank3Xp = standings[2]?.xp ?? 0;
  const xpToTop3 = Math.max(0, rank3Xp - playerXp);

  const handleClaimPromotion = () => {
    if (userRank > 3 || !nextTier) return;
    playBossClear();
    setActiveTier(nextTier);
    setPromotedNotice(`Promoted to ${LEAGUE_TIER_CONFIG[nextTier].name} League!`);
    try {
      localStorage.setItem(LEAGUE_TIER_STORAGE_KEY, nextTier);
      window.dispatchEvent(new CustomEvent('kodapop-league-updated', { detail: nextTier }));
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      {/* Header & 5-Tier Ladder Card */}
      <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-3xl p-6 shadow-sm space-y-5 transition-all duration-200 ease-out">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 border border-orange-200 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-[#F97316]" />
              <span>WEEKLY LEADERBOARD • ENDS SUNDAY</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917] tracking-tight">
              {LEAGUE_TIER_CONFIG[activeTier].name} League
            </h1>
            <p className="text-xs sm:text-sm font-medium text-stone-600 max-w-2xl leading-relaxed">
              {nextTier
                ? `Earn XP across Learn Worlds and Practice drills to finish in the top 3 or reach ${LEAGUE_TIER_CONFIG[nextTier].minXp.toLocaleString()} XP to advance to ${LEAGUE_TIER_CONFIG[nextTier].name} League.`
                : "You've reached the highest tier in Kodapop! Defend your standing among Python's top learners."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-800 border-b-4 border-b-black text-xs font-mono font-bold">
              <Zap className="w-3.5 h-3.5 text-[#F97316] fill-[#F97316]" />
              <span>Rank #{userRank}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 text-[#1C1917] text-xs font-mono font-bold">
              <Flame className="w-3.5 h-3.5 text-[#F97316] fill-[#F97316]" />
              <span>{playerStreak}x</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-stone-200 border-b-4 border-b-stone-300 text-stone-700 text-xs font-mono font-bold">
              <Clock className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Ends Sunday</span>
            </div>

            {onBackToLearn && (
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  onBackToLearn();
                }}
                className="px-4 py-1.5 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-2 cursor-pointer shrink-0 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4 text-[#F97316]" />
                <span>Back to Worlds</span>
              </button>
            )}
          </div>
        </div>

        {promotedNotice && (
          <div className="px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-900 text-xs sm:text-sm font-black flex items-center gap-2 shadow-sm animate-fade-in-up">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{promotedNotice}</span>
          </div>
        )}

        {/* 5-Tier Interactive Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          {LEAGUE_TIER_ORDER.map((tierId, idx) => {
            const tierMeta = LEAGUE_TIER_CONFIG[tierId];
            const isCurrent = idx === activeTierIdx;
            const isUnlocked = idx < activeTierIdx;
            const isLocked = idx > activeTierIdx;
            const subtitle = isCurrent
              ? 'Active Tier'
              : isUnlocked
              ? 'Unlocked'
              : tierMeta.conditionText;

            return (
              <div
                key={tierId}
                title={
                  isCurrent
                    ? 'Current Active League Tier'
                    : isUnlocked
                    ? `${tierMeta.name} Tier Unlocked`
                    : `${tierMeta.name} Tier unlocks at ${tierMeta.conditionText}`
                }
                className={`group rounded-2xl p-4 border-2 border-b-4 transition-all duration-200 ease-out hover:-translate-y-1 flex flex-col items-center text-center justify-between gap-2.5 ${
                  isCurrent
                    ? 'bg-orange-50/80 border-orange-400 border-b-orange-500 shadow-sm'
                    : isUnlocked
                    ? 'bg-[#FFFDF7] border-emerald-300 border-b-emerald-400 hover:border-emerald-400'
                    : 'bg-[#FFFDF7] border-stone-200 border-b-stone-300 hover:border-orange-300'
                }`}
              >
                <div className="w-full flex justify-end">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider ${
                      isCurrent
                        ? 'bg-[#F97316] text-white'
                        : isUnlocked
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-stone-200/80 text-stone-600'
                    }`}
                  >
                    {isCurrent ? 'CURRENT' : isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>

                <LeagueCrest tier={tierId} locked={isLocked} size="lg" />

                <div>
                  <div className="font-black text-sm text-[#1C1917] leading-tight">
                    {tierMeta.name}
                  </div>
                  <div className="text-[11px] font-medium text-stone-500 mt-0.5">{subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 10 Weekly Standings */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg sm:text-xl font-black text-[#1C1917] tracking-tight">
            Weekly Standings
          </h2>
          <span className="text-xs font-mono font-bold text-stone-600">
            Your Score: <strong className="text-[#F97316]">{playerXp} XP</strong>
          </span>
        </div>

        <div className="space-y-2.5">
          {standings.map((row, index) => {
            const rank = index + 1;

            return (
              <React.Fragment key={row.id}>
                <div
                  style={{ animationDelay: `${index * 35}ms` }}
                  className={`animate-fade-in-up rounded-2xl px-5 py-3.5 border-2 border-b-4 shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 flex items-center justify-between gap-3 ${
                    row.isUser
                      ? 'border-orange-400 border-b-orange-500 bg-orange-50/80'
                      : 'bg-[#FFFDF7] border-stone-200/90 border-b-stone-300/90 hover:border-orange-300 hover:border-b-orange-400'
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    {/* Rank Badge */}
                    <span
                      className={`w-9 h-8 rounded-xl border-2 font-mono font-black text-xs flex items-center justify-center shrink-0 ${getRankBadgeStyle(
                        rank
                      )}`}
                    >
                      #{rank}
                    </span>

                    {/* Circular Monogram */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-mono font-black text-xs shrink-0 border-2 ${
                        row.isUser
                          ? 'bg-[#F97316] border-orange-600 text-white'
                          : 'bg-[#1C1917] border-stone-800 text-[#FFFDF7]'
                      }`}
                    >
                      {row.monogram}
                    </div>

                    {/* Name & Track Subtitle */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-sm text-[#1C1917] truncate">
                          {row.name}
                        </span>
                        {row.isUser && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F97316] text-white text-[10px] font-mono font-bold uppercase tracking-wider">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-stone-500 truncate">
                        {row.trackNote}
                      </div>
                    </div>
                  </div>

                  {/* Right-aligned XP Pill */}
                  <div
                    className={`px-3.5 py-1.5 rounded-full font-mono font-bold text-xs shrink-0 ${
                      row.isUser
                        ? 'bg-[#1C1917] text-[#F97316]'
                        : 'bg-stone-100 border border-stone-200 text-[#1C1917]'
                    }`}
                  >
                    {row.xp} XP
                  </div>
                </div>

                {/* Promotion Zone Divider between #3 and #4 */}
                {rank === 3 && (
                  userRank <= 3 && nextTier ? (
                    <button
                      type="button"
                      onClick={handleClaimPromotion}
                      className="w-full my-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 border-2 border-emerald-600 border-b-4 border-b-emerald-700 flex items-center justify-center text-white text-xs font-mono font-black uppercase tracking-wider text-center cursor-pointer transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm"
                    >
                      <span>
                        ▲ PROMOTION ZONE — CLAIM PROMOTION TO {LEAGUE_TIER_CONFIG[nextTier].name.toUpperCase()} LEAGUE →
                      </span>
                    </button>
                  ) : activeTier === 'obsidian' && userRank === 1 ? (
                    <div className="my-2 px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 border-b-4 border-b-amber-400 flex items-center justify-center text-amber-800 text-[11px] font-mono font-bold uppercase tracking-wider text-center">
                      <span>👑 TOP TIER REACHED — DEFENDING OBSIDIAN CHAMPION</span>
                    </div>
                  ) : activeTier === 'obsidian' ? (
                    <div className="my-2 px-4 py-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 border-b-4 border-b-emerald-400 flex items-center justify-center text-emerald-700 text-[11px] font-mono font-bold uppercase tracking-wider text-center">
                      <span>👑 OBSIDIAN TIER — TOP 3 HOLD CHAMPIONSHIP STANDING</span>
                    </div>
                  ) : (
                    <div className="my-2 px-4 py-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 border-b-4 border-b-emerald-400 flex items-center justify-center text-emerald-700 text-[11px] font-mono font-bold uppercase tracking-wider text-center">
                      <span>
                        ▲ PROMOTION ZONE — EARN {xpToTop3.toLocaleString()} MORE XP FOR TOP 3 ({nextTier ? LEAGUE_TIER_CONFIG[nextTier].name.toUpperCase() : ''} TIER)
                      </span>
                    </div>
                  )
                )}

                {/* Demotion Zone Divider between #8 and #9 */}
                {rank === 8 && (
                  <div className="my-2 px-4 py-2.5 rounded-2xl bg-rose-50/80 border-2 border-rose-200 border-b-4 border-b-rose-300 flex items-center justify-center text-rose-700 text-[11px] font-mono font-bold uppercase tracking-wider text-center">
                    <span>▼ DEMOTION ZONE — BOTTOM 2</span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default LeagueDashboard;
