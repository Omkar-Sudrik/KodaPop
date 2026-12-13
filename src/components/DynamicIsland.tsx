import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KodapopWordmark } from './ui/KodapopWordmark';

interface DynamicIslandProps {
  /** Optional external scroll progress (0.0 to 1.0) */
  scrollProgress?: number;
  /** Active beat index (0, 1, 2, 3) */
  activeBeat?: number;
  /** Callback to trigger the dedicated Login view */
  onOpenLogin?: () => void;
}

// Apple iOS Dynamic Island cubic bezier spring & ease curves
const appleSpring = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 28,
  mass: 0.8,
};

const appleEase = [0.32, 0.72, 0, 1] as const;

/**
 * DynamicIsland Navigation Component
 * Default (Beats 1-3): Floating Top-Center puck / pill.
 * Beat 4: Slides gracefully to the top-right and expands from LEFT to RIGHT.
 * Uses authentic Apple-tier cubic-bezier curves & physics springs.
 */
export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  scrollProgress: externalProgress,
  activeBeat: externalBeat,
  onOpenLogin,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isBeat4Fallback, setIsBeat4Fallback] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<number | null>(null);

  // Monitor scroll depth only if externalBeat is not provided
  useEffect(() => {
    if (externalBeat !== undefined) return;
    if (typeof externalProgress === 'number') {
      setIsBeat4Fallback(externalProgress >= 0.75);
      return;
    }

    let isPast = false;
    const handleScroll = () => {
      const container = document.getElementById('scroll-container');
      const maxScroll = container
        ? container.scrollHeight - container.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = container ? container.scrollTop : window.scrollY;
      if (maxScroll <= 0) return;
      const progress = currentScroll / maxScroll;
      const nextIsPast = progress >= 0.75;
      if (nextIsPast !== isPast) {
        isPast = nextIsPast;
        setIsBeat4Fallback(nextIsPast);
      }
    };

    const container = document.getElementById('scroll-container');
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, [externalBeat, externalProgress]);

  // Is Beat 4 active? (either passed explicitly or via fallback threshold)
  const isBeat4 = externalBeat !== undefined ? externalBeat === 3 : isBeat4Fallback;

  // Auto-expand on Beat 4 arrival
  useEffect(() => {
    if (isBeat4) {
      setIsExpanded(true);
    }
  }, [isBeat4]);

  // Idle timer to collapse when user is not active
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      if (!isBeat4) {
        setIsExpanded(false);
      }
    }, 4500);
  }, [isBeat4]);

  // Outside click collapse
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (!isBeat4) {
          setIsExpanded(false);
        }
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [isBeat4]);

  const toggleExpand = () => {
    const nextState = !isExpanded;
    setIsExpanded(nextState);
    if (nextState) {
      resetIdleTimer();
    }
  };

  return (
    <motion.nav
      className="fixed top-4 z-50 pointer-events-none"
      initial={false}
      animate={{
        // On Beat 4: Anchor to right side with Apple ease curve
        left: isBeat4 ? 'auto' : '50%',
        right: isBeat4 ? '1.5rem' : 'auto',
        x: isBeat4 ? 0 : '-50%',
      }}
      transition={{
        duration: 0.65,
        ease: appleEase,
      }}
    >
      <motion.div
        ref={containerRef}
        role="button"
        tabIndex={0}
        aria-label="Kodapop Quick Navigation"
        onMouseEnter={() => {
          setIsExpanded(true);
          resetIdleTimer();
        }}
        onMouseLeave={() => {
          if (!isBeat4) {
            setIsExpanded(false);
          }
        }}
        onClick={toggleExpand}
        // Expand from LEFT TO RIGHT using origin-left
        style={{ transformOrigin: 'left center' }}
        initial={false}
        animate={{
          width: isExpanded ? 280 : 48,
          borderRadius: 24,
        }}
        transition={appleSpring}
        className={`pointer-events-auto cursor-pointer relative h-12 bg-clay-apricot overflow-hidden flex items-center select-none shadow-clay-pill border border-white/50 ${
          isExpanded ? 'px-3.5 justify-between' : 'justify-center hover:scale-105 active:scale-95'
        }`}
      >
        {/* Specular curved Apple glint highlight across the top */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent"
          aria-hidden="true"
        />

        {/* Left Side: Interactive Brand Mark (Always pinned to the left edge) */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-ink-primary/10 flex items-center justify-center flex-shrink-0 shadow-inner">
            <svg
              className="w-4 h-4 text-ink-primary"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="2" y="6" width="20" height="12" rx="5" />
              <circle cx="8" cy="12" r="2.5" fill="#FF9B54" />
              <circle cx="16" cy="12" r="2.5" fill="#FF9B54" />
            </svg>
          </div>

          {/* Animated Logotype revealing from left to right */}
          <AnimatePresence>
            {isExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: -8, filter: 'blur(2px)' }}
                transition={{ duration: 0.28, ease: appleEase }}
                className="font-black text-sm tracking-wider text-ink-primary font-mono whitespace-nowrap"
              >
                <KodapopWordmark className="text-base tracking-tight" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: Quick Action Gateway */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, x: -15, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: 0.95 }}
              transition={{ duration: 0.32, delay: 0.06, ease: appleEase }}
              className="flex items-center flex-shrink-0"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenLogin) {
                    onOpenLogin();
                  } else {
                    const beat4 = document.getElementById('beat-4');
                    if (beat4) {
                      beat4.scrollIntoView({ behavior: 'smooth' });
                    }
                  }
                }}
                className="text-xs font-bold uppercase tracking-wider text-ink-primary/90 hover:text-white bg-white/35 hover:bg-[#FF9B54] transition-all py-1.5 px-3 rounded-full shadow-sm font-mono whitespace-nowrap active:scale-95 cursor-pointer"
              >
                Sign up / Log in
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.nav>
  );
};

export default DynamicIsland;
