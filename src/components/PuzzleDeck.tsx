import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Sparkles, Terminal, CheckCircle2, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface PuzzleDeckProps {
  isActive?: boolean;
  onOpenLogin?: () => void;
}

export const PuzzleDeck: React.FC<PuzzleDeckProps> = ({ isActive, onOpenLogin }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const isInViewInternal = useInView(containerRef, { amount: 0.35 });
  const isExpanded = isActive !== undefined ? isActive : isInViewInternal;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <section
      id="beat-4"
      ref={containerRef}
      className="h-screen w-full snap-start snap-always relative flex flex-col items-center justify-center overflow-hidden px-4 py-8 pointer-events-none select-none"
    >
      {/* Massive Editorial Headline */}
      <div className="text-center mb-4 sm:mb-6 pointer-events-auto max-w-4xl z-30">
        <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-[#38290E] tracking-tighter leading-[0.95]">
          A dedicated space to build your
        </h2>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isExpanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
          className="text-3xl sm:text-5xl md:text-7xl font-black text-[#FF9B54] tracking-tighter leading-[0.95] drop-shadow-sm mt-1"
        >
          ...muscle memory.
        </motion.div>
      </div>

      {/* The Fanning Puzzle Cards Spread */}
      <div className="relative w-[280px] h-[340px] sm:w-[320px] sm:h-[380px] flex items-center justify-center pointer-events-auto my-1 sm:my-3">
        {/* Card 4 (Far Right: AST Token Stream) */}
        <motion.div
          initial={{ x: 0, rotate: 0 }}
          animate={
            isExpanded
              ? { x: isMobile ? 115 : 220, rotate: 24 }
              : { x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 180, damping: 20, delay: 0.2 }}
          whileHover={{ scale: 1.05, zIndex: 50 }}
          className="absolute inset-0 rounded-[36px] bg-[#FCD8B8] border-[3px] border-white/80 shadow-[0_20px_40px_-10px_rgba(180,105,50,0.25),inset_3px_3px_6px_rgba(255,255,255,0.8),inset_-3px_-3px_6px_rgba(180,105,50,0.15)] p-5 flex flex-col justify-between z-10 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#4A3B18]/70">
              <span>NODE 04</span>
              <span className="px-2 py-0.5 rounded-full bg-white/40 text-[#4A3B18]">AST Parser</span>
            </div>
            <h3 className="text-base font-extrabold text-[#38290E] tracking-tight leading-tight">Token Stream</h3>
            <div className="rounded-xl bg-white/30 p-2.5 font-mono text-[10px] text-[#4A3B18] space-y-1 border border-white/40">
              <div className="text-[#FF9B54]">const tokens = lex(src);</div>
              <div>tokens.map(t =&gt; t.val);</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-[#4A3B18]/80 pt-2 border-t border-white/30">
            <span>+150 XP</span>
            <span className="text-[#FF9B54]">Data Structures</span>
          </div>
        </motion.div>

        {/* Card 3 (Right: Closure Scope Chain) */}
        <motion.div
          initial={{ x: 0, rotate: 0 }}
          animate={
            isExpanded
              ? { x: isMobile ? 60 : 120, rotate: 12 }
              : { x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 190, damping: 21, delay: 0.15 }}
          whileHover={{ scale: 1.05, zIndex: 50 }}
          className="absolute inset-0 rounded-[36px] bg-[#FBCBA1] border-[3px] border-white/80 shadow-[0_20px_40px_-10px_rgba(180,105,50,0.28),inset_3px_3px_6px_rgba(255,255,255,0.8),inset_-3px_-3px_6px_rgba(180,105,50,0.15)] p-5 flex flex-col justify-between z-20 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#4A3B18]/70">
              <span>NODE 03</span>
              <span className="px-2 py-0.5 rounded-full bg-white/40 text-[#4A3B18]">Memory</span>
            </div>
            <h3 className="text-base font-extrabold text-[#38290E] tracking-tight leading-tight">Scope Chain</h3>
            <div className="rounded-xl bg-white/30 p-2.5 font-mono text-[10px] text-[#4A3B18] space-y-1 border border-white/40">
              <div>function outer(x) &#123;</div>
              <div className="pl-2 text-[#FF9B54]">return (y) =&gt; x + y;</div>
              <div>&#125;</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-[#4A3B18]/80 pt-2 border-t border-white/30">
            <span>+120 XP</span>
            <span className="text-emerald-700">Lexical Context</span>
          </div>
        </motion.div>

        {/* Card 2 (Left: Async Await Engine) */}
        <motion.div
          initial={{ x: 0, rotate: 0 }}
          animate={
            isExpanded
              ? { x: isMobile ? -60 : -120, rotate: -12 }
              : { x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 190, damping: 21, delay: 0.15 }}
          whileHover={{ scale: 1.05, zIndex: 50 }}
          className="absolute inset-0 rounded-[36px] bg-[#FABE8A] border-[3px] border-white/80 shadow-[0_22px_45px_-10px_rgba(180,105,50,0.3),inset_3px_3px_6px_rgba(255,255,255,0.8),inset_-3px_-3px_6px_rgba(180,105,50,0.15)] p-5 flex flex-col justify-between z-30 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#4A3B18]/70">
              <span>NODE 02</span>
              <span className="px-2 py-0.5 rounded-full bg-white/40 text-[#4A3B18]">Async</span>
            </div>
            <h3 className="text-base font-extrabold text-[#38290E] tracking-tight leading-tight">Promise Flow</h3>
            <div className="rounded-xl bg-white/30 p-2.5 font-mono text-[10px] text-[#4A3B18] space-y-1 border border-white/40">
              <div>const res = await fetch();</div>
              <div className="text-emerald-700">const data = res.json();</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-[#4A3B18]/80 pt-2 border-t border-white/30">
            <span>+100 XP</span>
            <span className="text-[#4A3B18]">Event Loop</span>
          </div>
        </motion.div>

        {/* Card 1 (Center: Array.reduce Muscle Memory) */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="absolute inset-0 rounded-[36px] bg-[#F8B884] border-[4px] border-white/90 shadow-[0_26px_50px_-12px_rgba(180,105,50,0.35),inset_4px_4px_8px_rgba(255,255,255,0.9),inset_-4px_-4px_8px_rgba(180,105,50,0.18)] p-5 sm:p-6 flex flex-col justify-between z-40 select-none cursor-pointer"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4A3B18]">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#FF9B54]" />
                NODE 01
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/50 text-[#4A3B18] shadow-sm">
                Interactive
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#38290E] tracking-tight leading-tight">
              Array.reduce()
            </h3>
            <div className="rounded-2xl bg-[#4A3B18] p-3 font-mono text-xs text-[#FFF5B8] shadow-inner space-y-1 border border-white/20">
              <div className="text-[#F8B884]">// Sum all values:</div>
              <div className="text-white">items.reduce((a, c) =&gt; a + c, 0);</div>
              <div className="text-emerald-400 text-[10px] pt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Execution: 12ms</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-bold text-[#4A3B18] pt-2 border-t border-white/40">
            <span>3-Min Loop</span>
            <span className="px-2 py-0.5 rounded-chip bg-[#FF9B54] text-white text-[11px] font-mono">
              Solve Now
            </span>
          </div>
        </motion.div>

        {/* Floating Status Pills: @runtime_ready, @sandbox_active, @zero_friction */}
        {/* Badge 1: @runtime_ready (Top-Left) */}
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 15 }}
          animate={isExpanded ? { scale: 1, opacity: 1, y: 0 } : { scale: 0, opacity: 0, y: 15 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.3 }}
          className="absolute -top-6 -left-8 sm:-left-16 z-50 pointer-events-none"
        >
          <div className="bg-[#FFFDF0] text-[#FF9B54] border border-amber-200/90 shadow-[0_14px_28px_-6px_rgba(180,105,50,0.32)] font-black text-xs sm:text-sm px-3.5 py-1.5 rounded-full flex items-center gap-1.5 select-none font-mono">
            <Zap className="w-3.5 h-3.5 text-[#FF9B54] fill-[#FF9B54]" />
            <span>@runtime_ready</span>
          </div>
        </motion.div>

        {/* Badge 2: @sandbox_active (Top-Right) */}
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 15 }}
          animate={isExpanded ? { scale: 1, opacity: 1, y: 0 } : { scale: 0, opacity: 0, y: 15 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.35 }}
          className="absolute -top-5 -right-6 sm:-right-14 z-50 pointer-events-none"
        >
          <div className="bg-[#FFFDF0] text-[#38290E] border border-amber-200/90 shadow-[0_14px_28px_-6px_rgba(180,105,50,0.32)] font-black text-xs sm:text-sm px-3.5 py-1.5 rounded-full flex items-center gap-1.5 select-none font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF9B54]" />
            <span>@sandbox_active</span>
          </div>
        </motion.div>

        {/* Badge 3: @zero_friction (Bottom-Right) */}
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 15 }}
          animate={isExpanded ? { scale: 1, opacity: 1, y: 0 } : { scale: 0, opacity: 0, y: 15 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.4 }}
          className="absolute -bottom-5 -right-8 sm:-right-16 z-50 pointer-events-none"
        >
          <div className="bg-[#FFFDF0] text-emerald-700 border border-emerald-200/90 shadow-[0_14px_28px_-6px_rgba(180,105,50,0.32)] font-black text-xs sm:text-sm px-3.5 py-1.5 rounded-full flex items-center gap-1.5 select-none font-mono">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>@zero_friction</span>
          </div>
        </motion.div>
      </div>

      {/* Primary CTA & Secondary Reassurance */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={isExpanded ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
        className="mt-4 sm:mt-5 pointer-events-auto z-40 text-center"
      >
        <button
          onClick={() => {
            if (onOpenLogin) {
              onOpenLogin();
            } else {
              const beat1 = document.getElementById('beat-1');
              if (beat1) {
                beat1.scrollIntoView({ behavior: 'smooth' });
              }
            }
          }}
          className="px-10 py-4 sm:px-12 sm:py-4.5 rounded-[28px] bg-[#FF9B54] text-white font-black text-lg sm:text-xl tracking-wide shadow-[0_16px_32px_-6px_rgba(220,100,30,0.5),inset_3px_3px_6px_rgba(255,255,255,0.8),inset_-3px_-3px_6px_rgba(140,55,10,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white/40 flex items-center gap-2.5 mx-auto font-sans"
        >
          <span>Start First Puzzle</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        <p className="text-xs font-bold text-[#4A3B18]/75 mt-2 font-mono">
          Free client-side access • No account required to test
        </p>
      </motion.div>
    </section>
  );
};

export default PuzzleDeck;
