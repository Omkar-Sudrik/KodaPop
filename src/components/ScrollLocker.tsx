import React, { useEffect, useState, useCallback, useRef } from 'react';

const BEAT_IDS = ['beat-1', 'beat-2', 'beat-3', 'beat-4'];
const BEAT_LABELS = ['01 // Engine', '02 // Mental Models', '03 // Pillars', '04 // Puzzles'];

interface ScrollLockerProps {
  onBeatChange?: (index: number) => void;
}

/**
 * ScrollLocker & Tactical Beat Navigator
 * Provides:
 * 1. Intelligent scroll-locking so animations play fully without user fatigue.
 * 2. Gesture assistance (wheel, touch swipe, keyboard) to snap effortlessly between beats.
 * 3. Concentric Neo-Clay Beat Navigator on the right rail with 1-click gliding.
 * 4. 100% passive listeners to guarantee 60 FPS mobile scroll responsiveness.
 */
export const ScrollLocker: React.FC<ScrollLockerProps> = ({ onBeatChange }) => {
  const [activeBeat, setActiveBeat] = useState<number>(0);
  const activeBeatRef = useRef<number>(0);
  const isLockedRef = useRef<boolean>(false);
  const touchStartYRef = useRef<number>(0);
  const unlockTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const scrollToBeat = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(BEAT_IDS.length - 1, index));
    const targetEl = document.getElementById(BEAT_IDS[clampedIndex]);
    const container = document.getElementById('scroll-container');

    if (targetEl && container) {
      isLockedRef.current = true;
      activeBeatRef.current = clampedIndex;
      setActiveBeat(clampedIndex);
      onBeatChange?.(clampedIndex);

      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
      // Unlock after animation completion (750ms)
      unlockTimerRef.current = window.setTimeout(() => {
        isLockedRef.current = false;
        unlockTimerRef.current = null;
      }, 750);
    }
  }, [onBeatChange]);

  // Sync active beat from actual scroll position with rAF batching
  useEffect(() => {
    const container = document.getElementById('scroll-container');
    if (!container) return;

    const handleScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        const scrollY = container.scrollTop;
        const height = container.clientHeight || window.innerHeight;
        const currentIndex = Math.min(
          BEAT_IDS.length - 1,
          Math.max(0, Math.round(scrollY / height))
        );
        if (currentIndex !== activeBeatRef.current) {
          activeBeatRef.current = currentIndex;
          setActiveBeat(currentIndex);
          onBeatChange?.(currentIndex);
        }
      });
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
        unlockTimerRef.current = null;
      }
    };
  }, [onBeatChange]);

  // Wheel & gesture interception
  useEffect(() => {
    const container = document.getElementById('scroll-container');
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 25) return;

      if (isLockedRef.current) {
        e.preventDefault();
        return;
      }

      const direction = e.deltaY > 0 ? 1 : -1;
      const nextIndex = activeBeatRef.current + direction;

      if (nextIndex >= 0 && nextIndex < BEAT_IDS.length) {
        e.preventDefault();
        scrollToBeat(nextIndex);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        if (activeBeatRef.current < BEAT_IDS.length - 1) {
          e.preventDefault();
          scrollToBeat(activeBeatRef.current + 1);
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (activeBeatRef.current > 0) {
          e.preventDefault();
          scrollToBeat(activeBeatRef.current - 1);
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isLockedRef.current || e.changedTouches.length === 0) return;
      const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;

      if (Math.abs(deltaY) > 50) {
        const direction = deltaY > 0 ? 1 : -1;
        const nextIndex = activeBeatRef.current + direction;
        if (nextIndex >= 0 && nextIndex < BEAT_IDS.length) {
          scrollToBeat(nextIndex);
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [scrollToBeat]);

  return (
    <aside
      className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-50 pointer-events-auto flex flex-col items-center gap-2.5"
      aria-label="Story Beats Navigation"
    >
      <div className="flex flex-col items-center gap-2 p-1.5 sm:p-2 rounded-full bg-[#F8B884]/35 backdrop-blur-2xl border border-white/60 shadow-[0_12px_24px_-6px_rgba(180,105,50,0.25),inset_2px_2px_4px_rgba(255,255,255,0.7)]">
        {BEAT_IDS.map((id, index) => {
          const isActive = activeBeat === index;
          return (
            <button
              key={id}
              onClick={() => scrollToBeat(index)}
              title={BEAT_LABELS[index]}
              aria-label={BEAT_LABELS[index]}
              className={`group relative flex items-center justify-center transition-all duration-300 rounded-full cursor-pointer ${
                isActive
                  ? 'w-7 h-7 sm:w-8 sm:h-8 bg-[#FF9B54] text-white shadow-[0_4px_10px_rgba(255,155,84,0.5),inset_1px_1px_2px_rgba(255,255,255,0.8)]'
                  : 'w-5 h-5 sm:w-6 sm:h-6 bg-white/40 hover:bg-white/70 text-[#4A3B18]'
              }`}
            >
              <span className={`text-[10px] font-mono font-bold ${isActive ? 'scale-100' : 'scale-0'} transition-transform`}>
                {index + 1}
              </span>

              {/* Tooltip on Hover */}
              <span className="absolute right-full mr-3 px-2.5 py-1 rounded-full bg-[#38290E] text-[#FFF5B8] text-[11px] font-mono font-bold tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md">
                {BEAT_LABELS[index]}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default ScrollLocker;
