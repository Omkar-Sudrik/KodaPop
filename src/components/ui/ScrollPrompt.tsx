import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';

interface ScrollPromptProps {
  containerId?: string;
  targetBeatId?: string;
  threshold?: number;
  className?: string;
}

/**
 * ScrollPrompt Component
 * Compact Neo-Clay bouncing scroll indicator for Hero fold (Beat 1).
 * Smoothly glides to Beat 2 on click and auto-hides past threshold (60px).
 */
export const ScrollPrompt: React.FC<ScrollPromptProps> = ({
  containerId = 'scroll-container',
  targetBeatId = 'beat-2',
  threshold = 60,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(true);

  useEffect(() => {
    const container = document.getElementById(containerId);
    let isCurrentlyVisible = true;

    const handleScroll = () => {
      const scrollY = container ? container.scrollTop : window.scrollY;
      const shouldBeVisible = scrollY <= threshold;

      if (shouldBeVisible !== isCurrentlyVisible) {
        isCurrentlyVisible = shouldBeVisible;
        setIsVisible(shouldBeVisible);
      }
    };

    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, [containerId, threshold]);

  const handleScrollToNext = useCallback(() => {
    const targetEl = document.getElementById(targetBeatId);
    const container = document.getElementById(containerId);

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (container) {
      container.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    }
  }, [targetBeatId, containerId]);

  return (
    <div
      onClick={handleScrollToNext}
      role="button"
      tabIndex={0}
      aria-label="Scroll to explore next section"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleScrollToNext();
        }
      }}
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-30 bg-[#FFFAF0]/85 backdrop-blur-md border border-white/90 px-4 py-2 rounded-full shadow-[0_6px_16px_rgba(180,105,50,0.18)] flex items-center gap-2 cursor-pointer select-none transition-all duration-300 hover:scale-105 active:scale-95 group ${
        isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      } ${className}`}
    >
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FF9B54]/20 text-[#FF9B54]">
        <ChevronDown className="w-3.5 h-3.5 stroke-[2.5] animate-bounce" />
      </span>
      <span className="text-xs font-mono font-bold text-[#4A3B18] tracking-tight group-hover:text-[#38290E]">
        Scroll to explore
      </span>
    </div>
  );
};

export default ScrollPrompt;

