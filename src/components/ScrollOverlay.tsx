import React from 'react';
import { ClayCard } from './ClayCard';
import { Sparkles, Terminal, Flame, Zap, Clock, ShieldCheck, ArrowRight, Play, CheckCircle2 } from 'lucide-react';

interface ScrollOverlayProps {
  scrollProgress: number;
  mascotTapped: boolean;
  onSolveChallenge?: () => void;
  challengeSolved?: boolean;
}

/**
 * ScrollOverlay Component
 * Renders the 4-Beat narrative HTML story layer synchronized with Three.js camera & mascot poses.
 */
export const ScrollOverlay: React.FC<ScrollOverlayProps> = ({
  scrollProgress,
  mascotTapped,
  onSolveChallenge,
  challengeSolved = false,
}) => {
  return (
    <div className="relative w-full flex flex-col space-y-36 pb-28">
      {/* =========================================================================
          BEAT 1: Hero / Dev Pain (Scroll 0.00 - 0.25)
          ========================================================================= */}
      <section className="min-h-[75vh] flex flex-col justify-center space-y-4 pt-4">
        {/* Micro-tag */}
        <div className="flex items-center justify-between w-full">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-chip bg-clay-apricot shadow-clay-chip text-[11px] font-mono font-bold tracking-wider text-ink-primary border border-white/40">
            <Terminal className="w-3.5 h-3.5 text-clay-cta" />
            <span>[ THE SYNTAX TRAP ]</span>
          </div>
          <div className="text-[11px] font-mono font-bold text-ink-subtle">
            {Math.round(scrollProgress * 100)}%
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary leading-[1.15]">
          Ready to code, or did another 40-hour tutorial just put you to sleep?
        </h1>

        {/* Subtext */}
        <p className="text-sm font-medium text-ink-muted leading-relaxed">
          Be honest: how many unfinished video courses, broken dependencies, and open documentation tabs are sitting in your graveyard right now? You don’t hate programming. <strong className="text-ink-primary font-bold">You hate passive watching.</strong>
        </p>

        {/* Interactive Tap Hint for 3D Mascot */}
        <div className="pt-2">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-inner bg-white/40 border border-white/60 text-xs font-semibold text-ink-primary shadow-sm transition-all duration-300 ${
              mascotTapped ? 'bg-clay-cta/20 border-clay-cta/40 scale-105' : 'hover:bg-white/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-clay-cta animate-pulse" />
            <span>
              {mascotTapped
                ? '✨ Mascot inspect triggered!'
                : '💡 Tap the 3D Red Panda above to inspect'}
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          BEAT 2: The Twist & Solution Bubble (Scroll 0.25 - 0.50)
          ========================================================================= */}
      <section className="min-h-[75vh] flex flex-col justify-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-chip bg-white/40 text-[11px] font-mono font-bold tracking-wider text-ink-primary border border-white/50 self-start">
          <span>// THE SHIFT</span>
        </div>

        {/* Solution Bubble Card */}
        <ClayCard elevation="flat" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-clay-cta">
              Interactive Muscle Memory
            </span>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-clay-elevated/40 text-[10px] font-bold text-ink-primary">
              <Flame className="w-3 h-3 text-clay-cta" />
              <span>Node 1 of 10</span>
            </div>
          </div>

          <h2 className="text-2xl font-black text-ink-primary leading-tight">
            Stop memorizing syntax. Build muscle memory.
          </h2>

          <p className="text-xs sm:text-sm font-medium text-ink-muted leading-relaxed">
            Bite-sized logic puzzles designed exclusively for your phone. No terminal configuration, no boilerplate setup. Just pure interactive problem solving in 3-minute loops.
          </p>

          <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-ink-subtle border-t border-ink-primary/10">
            <span>Client AST Engine</span>
            <span>Zero Setup • &lt;100ms</span>
          </div>
        </ClayCard>
      </section>

      {/* =========================================================================
          BEAT 3: The 3 Core Pillars (Scroll 0.50 - 0.75)
          ========================================================================= */}
      <section className="min-h-[85vh] flex flex-col justify-center space-y-5">
        <div className="space-y-1">
          <span className="text-[11px] font-mono font-bold tracking-wider text-ink-subtle uppercase">
            Architected for Thumbs
          </span>
          <h2 className="text-2xl font-black text-ink-primary">
            The Three Core Pillars
          </h2>
          <p className="text-xs text-ink-muted">
            The visor pops open to reveal the client logic runtime.
          </p>
        </div>

        {/* Pillar 1 */}
        <ClayCard elevation="flat" className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-clay-cta/20 flex items-center justify-center text-clay-cta font-bold">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-ink-primary">1. Touch Real Syntax</h3>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            Tap, drag, and snap actual AST code tokens with your thumb instead of fighting clumsy mobile keyboard autocorrect.
          </p>
        </ClayCard>

        {/* Pillar 2 */}
        <ClayCard elevation="flat" className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-clay-cta/20 flex items-center justify-center text-clay-cta font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-ink-primary">2. Zero Terminal Friction</h3>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            Isolated client-side web sandbox. Hit verify, execute JavaScript in &lt;100ms with zero server latency.
          </p>
        </ClayCard>

        {/* Pillar 3 */}
        <ClayCard elevation="flat" className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-clay-cta/20 flex items-center justify-center text-clay-cta font-bold">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-ink-primary">3. 3-Minute Atomic Nodes</h3>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            Engineered specifically for bus commutes, coffee breaks, and waiting rooms. Never lose your state.
          </p>
        </ClayCard>
      </section>

      {/* =========================================================================
          BEAT 4: Sky Drop & Impact CTA (Scroll 0.75 - 1.00)
          ========================================================================= */}
      <section id="cta-target-zone" className="min-h-[85vh] flex flex-col justify-center space-y-5 pt-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-chip bg-clay-cta/20 text-clay-cta text-xs font-mono font-bold tracking-wider border border-clay-cta/30">
            <Flame className="w-3.5 h-3.5" />
            <span>DAY 1 STREAK ACTIVATED</span>
          </div>

          <h2 className="text-3xl font-black text-ink-primary tracking-tight">
            Your first streak starts now.
          </h2>
          <p className="text-xs sm:text-sm font-medium text-ink-muted max-w-[320px] mx-auto">
            Solve Level 1 directly in your browser. No registration required to test your logic.
          </p>
        </div>

        {/* Interactive Micro-Challenge Sandbox (Phase 4 Client-Side Execution) */}
        <ClayCard elevation="elevated" className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-white font-bold flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-white" />
              Node 1 // Array.push()
            </span>
            <span className="text-white/80 font-bold px-2 py-0.5 rounded-full bg-white/20">
              3 Lives • 100 XP
            </span>
          </div>

          {/* Interactive Code Puzzle */}
          <div className="rounded-inner bg-ink-primary p-4 text-canvas-base font-mono text-xs shadow-inner space-y-2">
            <div className="text-white/60">// Complete the logic:</div>
            <div>
              <span className="text-clay-apricot">const</span> inventory = [<span className="text-white">'visor'</span>];
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <span>inventory.</span>
              <span className="px-2 py-1 rounded bg-clay-cta text-white font-bold">push</span>
              <span>(<span className="text-white">'logic_core'</span>);</span>
            </div>
            <div className="text-emerald-400 text-[11px] pt-1">
              {challengeSolved ? '✓ Result: ["visor", "logic_core"]' : '// Status: Ready to run'}
            </div>
          </div>

          {/* Verification Button */}
          <button
            onClick={onSolveChallenge}
            className={`w-full py-3.5 rounded-btn font-extrabold text-sm flex items-center justify-center gap-2 clay-interactive border border-white/40 transition-all ${
              challengeSolved
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white/90 text-ink-primary hover:bg-white'
            }`}
          >
            {challengeSolved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Challenge Solved! +100 XP</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-clay-cta fill-clay-cta" />
                <span>Run Sandbox Logic (&lt;100ms)</span>
              </>
            )}
          </button>
        </ClayCard>

        {/* Primary Fitts's Law Full-Width CTA (>= 64px Target Height) */}
        <div className="pt-2">
          <a
            href="#join"
            onClick={(e) => {
              e.preventDefault();
              alert('🎉 Welcome to Kodapop! Routing straight to JavaScript Track Node 1.');
            }}
            className="w-full h-16 rounded-[24px] bg-clay-cta text-white font-black text-lg tracking-wider shadow-clay-btn active:shadow-clay-btn-active clay-interactive flex items-center justify-center gap-2 border border-white/40 select-none cursor-pointer"
          >
            <span>Let&apos;s Go &rarr;</span>
            <ArrowRight className="w-5 h-5" />
          </a>
          <p className="text-[11px] text-center text-ink-subtle mt-2">
            Zero dependencies • Client sandbox • Fitts&apos;s Law 64px thumb target
          </p>
        </div>
      </section>
    </div>
  );
};
