import React from 'react';

interface LayoutShellProps {
  children: React.ReactNode;
}

/**
 * Mobile-First Responsive Layout Shell
 * Centered max-w-[430px] mobile phone stage, scaling gracefully on desktop viewports.
 * Enforces overflow-x: clip to protect horizontal scroll bounds without killing sticky/scroll triggers.
 */
export const LayoutShell: React.FC<LayoutShellProps> = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full bg-canvas-base text-ink-primary overflow-x-clip mineral-noise-bg flex justify-center">
      {/* Desktop subtle ambient edge glow / backdrop letterboxing */}
      <div 
        className="fixed inset-0 pointer-events-none hidden md:block bg-[radial-gradient(ellipse_at_top,_rgba(248,184,132,0.18),_transparent_70%)]" 
        aria-hidden="true" 
      />

      {/* Primary Mobile-First Container (max-w-[430px]) */}
      <main className="relative w-full max-w-[430px] min-h-screen px-4 pb-20 pt-24 flex flex-col z-10 transition-all duration-300">
        {children}
      </main>
    </div>
  );
};

