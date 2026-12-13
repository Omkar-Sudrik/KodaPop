import React from 'react';

export interface ClayCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  elevation?: 'flat' | 'elevated' | 'cta';
  className?: string;
}

/**
 * Concentric Neo-Clay Card Container
 * Enforces 32px outer squircle radius with dual-inset specular highlights
 * and multi-tiered ambient diffused drop shadows.
 */
export const ClayCard: React.FC<ClayCardProps> = ({
  children,
  elevation = 'flat',
  className = '',
  ...props
}) => {
  // ponytail: surface tone mapping directly via tailwind utility classes
  const bgClass =
    elevation === 'cta'
      ? 'bg-clay-cta text-white'
      : elevation === 'elevated'
      ? 'bg-clay-elevated'
      : 'bg-clay-apricot';

  return (
    <div
      className={`rounded-card shadow-clay-card ${bgClass} border border-white/20 p-6 relative overflow-hidden transition-all duration-200 ${className}`}
      {...props}
    >
      {/* Specular Edge Sheen (Top-left accent light) */}
      <div 
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent" 
        aria-hidden="true"
      />
      {children}
    </div>
  );
};

