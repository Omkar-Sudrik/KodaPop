import React from 'react';
import { Lock } from 'lucide-react';

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'obsidian';

export interface LeagueCrestProps {
  tier: LeagueTier;
  locked?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LeagueCrestProps['size']>, string> = {
  sm: 'w-7 h-7',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

const RANK_ASSET_PATHS: Record<LeagueTier, string> = {
  bronze: '/assets/ranks/bronze.png',
  silver: '/assets/ranks/silver.png',
  gold: '/assets/ranks/gold.png',
  platinum: '/assets/ranks/platinum.png',
  obsidian: '/assets/ranks/obsidian.png',
};

const TIER_LABELS: Record<LeagueTier, string> = {
  bronze: 'Bronze League Emblem',
  silver: 'Silver League Emblem',
  gold: 'Gold League Emblem',
  platinum: 'Platinum League Emblem',
  obsidian: 'Obsidian League Emblem',
};

export const LeagueCrest: React.FC<LeagueCrestProps> = ({
  tier,
  locked = false,
  size = 'md',
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClass} ${className}`}
    >
      <img
        src={RANK_ASSET_PATHS[tier]}
        alt={TIER_LABELS[tier]}
        draggable={false}
        className={`w-full h-full object-contain select-none transition-transform duration-300 ease-out ${
          locked
            ? 'opacity-55 grayscale-[30%]'
            : 'drop-shadow-[0_6px_12px_rgba(249,115,22,0.22)] group-hover:scale-110 group-hover:-translate-y-0.5'
        }`}
      />

      {locked && (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#1C1917] text-[#FFFDF7] border border-stone-600 flex items-center justify-center shadow-sm"
        >
          <Lock className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
};

export default LeagueCrest;

