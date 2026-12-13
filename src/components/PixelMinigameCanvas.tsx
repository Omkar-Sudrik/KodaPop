import React, { useEffect, useRef, useState } from 'react';
import { MemoryWatchItem } from '../data/puzzleCurriculum';
import {
  MinigameSceneMode,
  getStageVisualConfig,
  MASCOT_POSE_ASSETS,
  StageVisualConfig,
} from '../data/minigameStageRegistry';

export type { MinigameSceneMode };
export type ExecutionPhase = 'editing' | 'running' | 'success' | 'fail';

interface PixelMinigameCanvasProps {
  sceneMode?: MinigameSceneMode;
  levelId?: number;
  stepIndex?: number;
  phase: ExecutionPhase;
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  statusBadge: string;
  memoryWatch: MemoryWatchItem[];
  stageTitle?: string;
  stageSubtitle?: string;
}

export function getSceneModeForPuzzle(_levelId: number, stepIndex: number): MinigameSceneMode {
  const normalizedStep = stepIndex >= 1 && stepIndex <= 5 ? stepIndex : (stepIndex % 5) + 1;
  switch (normalizedStep) {
    case 1:
      return 'power-grid';
    case 2:
      return 'cargo-conveyor';
    case 3:
      return 'security-hack';
    case 4:
      return 'payload-delivery';
    case 5:
    default:
      return 'hacker-defense-boss';
  }
}

export function getMascotAssetForPhase(phase: ExecutionPhase): string {
  return MASCOT_POSE_ASSETS[phase] || MASCOT_POSE_ASSETS.editing;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface FloatingPopup {
  text: string;
  x: number;
  y: number;
  vy: number;
  alpha: number;
  color: string;
}

export const PixelMinigameCanvas: React.FC<PixelMinigameCanvasProps> = ({
  levelId = 1,
  stepIndex = 0,
  phase,
  primaryLabel,
  primaryValue,
  secondaryLabel,
  secondaryValue,
  statusBadge,
  memoryWatch,
  stageTitle,
  stageSubtitle,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<ExecutionPhase>(phase);
  phaseRef.current = phase;

  const stageConfig: StageVisualConfig = getStageVisualConfig(levelId, stepIndex);
  const stageConfigRef = useRef<StageVisualConfig>(stageConfig);
  stageConfigRef.current = stageConfig;

  const [bgSrc, setBgSrc] = useState(stageConfig.bgAssetPath);

  useEffect(() => {
    setBgSrc(stageConfig.bgAssetPath);
  }, [stageConfig.bgAssetPath]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Explicitly sync dimensions before starting loop
    const syncSize = () => {
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 360;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    syncSize();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });
    resizeObserver.observe(container);

    const particles: PixelParticle[] = [];
    let popups: FloatingPopup[] = [];
    let frameCount = 0;
    let animId = 0;
    let failShakeCounter = 0;
    let prevPhase = phaseRef.current;

    const spawnParticles = (
      x: number,
      y: number,
      color: string,
      count: number,
      vxSpread = 2,
      vyMin = -2.5,
      size = 3
    ) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * vxSpread,
          vy: Math.random() * vyMin - 0.5,
          color,
          size: Math.random() > 0.4 ? size : Math.max(2, size - 1),
          life: 0,
          maxLife: 20 + Math.floor(Math.random() * 24),
        });
      }
    };

    const render = () => {
      animId = requestAnimationFrame(render);
      frameCount++;
      const currentPhase = phaseRef.current;
      const currentConfig = stageConfigRef.current;
      const W = canvas.width;
      const H = canvas.height;

      // Calculate dynamic coordinate targets based on stageConfig
      const isMobile = W < 640;
      const mascotX = W * (currentConfig.mascotPlacement.leftPercent / 100) + (isMobile ? 22 : 32);
      const mascotY =
        H * (1 - currentConfig.mascotPlacement.bottomPercent / 100) -
        (isMobile ? 24 : currentConfig.mascotPlacement.heightPx * 0.42);

      const targetX = W * (currentConfig.fxTarget.xPercent / 100);
      const targetY = H * (currentConfig.fxTarget.yPercent / 100);

      // Detect phase transition for burst FX
      if (currentPhase !== prevPhase) {
        if (currentPhase === 'success') {
          // Burst 28 emerald and gold sparkles from target machine/boss
          for (let k = 0; k < 14; k++) {
            spawnParticles(targetX, targetY, '#4ADE80', 1, 5, -4, 4);
            spawnParticles(targetX, targetY, '#FACC15', 1, 5, -4, 3);
          }
          popups.push({
            text: `+50 XP`,
            x: targetX,
            y: targetY - 18,
            vy: -1.2,
            alpha: 1.0,
            color: '#FACC15',
          });
        } else if (currentPhase === 'fail') {
          failShakeCounter = 1;
          for (let k = 0; k < 22; k++) {
            spawnParticles(targetX, targetY, '#EF4444', 1, 4.5, -3.5, 3);
            spawnParticles(targetX, targetY, '#F97316', 1, 4.5, -3, 3);
          }
        }
        prevPhase = currentPhase;
      }

      // 1. Clear canvas transparently so <img> diorama shows through
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = false;

      // Screen shake effect on fail (decaying over ~28 frames / ~450ms)
      let shakeOffsetX = 0;
      let shakeOffsetY = 0;
      if (currentPhase === 'fail') {
        failShakeCounter++;
        if (failShakeCounter < 28) {
          const decay = (28 - failShakeCounter) / 28;
          shakeOffsetX = Math.sin(frameCount * 1.2) * 4 * decay;
          shakeOffsetY = Math.cos(frameCount * 1.1) * 2 * decay;
        }
      } else {
        failShakeCounter = 0;
      }

      ctx.save();
      ctx.translate(shakeOffsetX, shakeOffsetY);

      // Translucent Crimson Warning Pulse on Fail State
      if (currentPhase === 'fail' && failShakeCounter < 28) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.fillRect(0, 0, W, H);
      }

      // 2. STATE-REACTIVE 16-BIT VISUAL CONSEQUENCES
      if (currentPhase === 'editing') {
        // Idle State: subtle floating cyan/gold ambient pixel dust motes rising from target machine
        if (frameCount % 18 === 0 && particles.length < 14) {
          const rx = targetX + (Math.random() - 0.5) * (W * 0.28);
          const ry = targetY + (Math.random() - 0.5) * (H * 0.22);
          const color = Math.random() > 0.45 ? '#38BDF8' : '#FDE047';
          spawnParticles(rx, ry, color, 1, 0.8, -1.2, 2);
        }
      } else if (
        currentPhase === 'running' ||
        (currentPhase === 'success' && currentConfig.sceneMode === 'hacker-defense-boss')
      ) {
        // Laser / Energy beam connecting mascot to target machine
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
        ctx.lineWidth = isMobile ? 3 : 4;
        ctx.beginPath();
        ctx.moveTo(mascotX, mascotY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        ctx.strokeStyle = '#E0F7FF';
        ctx.lineWidth = isMobile ? 1.5 : 2;
        ctx.beginPath();
        ctx.moveTo(mascotX, mascotY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
        ctx.restore();

        if (frameCount % 4 === 0) {
          const lerp = Math.random();
          spawnParticles(
            mascotX + (targetX - mascotX) * lerp,
            mascotY + (targetY - mascotY) * lerp,
            '#00F0FF',
            2,
            2,
            -1.5,
            isMobile ? 2 : 3
          );
        }
      } else if (currentPhase === 'success') {
        // Sustained light celebration sparkles
        if (frameCount % 12 === 0) {
          const sx = targetX + (Math.random() - 0.5) * (W * 0.25);
          const sy = targetY + (Math.random() - 0.5) * (H * 0.2);
          const color = Math.random() > 0.5 ? '#4ADE80' : '#FACC15';
          spawnParticles(sx, sy, color, 2, 1.5, -2, isMobile ? 2 : 3);
        }
      } else if (currentPhase === 'fail') {
        // Occasional red/orange glitch spark
        if (frameCount % 10 === 0 && failShakeCounter < 60) {
          const sx = targetX + (Math.random() - 0.5) * (W * 0.22);
          const sy = targetY + (Math.random() - 0.5) * (H * 0.18);
          spawnParticles(sx, sy, '#EF4444', 2, 2, -2, isMobile ? 2 : 3);
        }
      }

      // Draw & Update Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life++;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      // Draw & Update Floating Popups (+XP / Value)
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.y += pop.vy;
        pop.alpha -= 0.02;

        if (pop.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pop.alpha);
          ctx.font = isMobile ? 'bold 11px monospace' : 'bold 13px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Text shadow
          ctx.fillStyle = '#000000';
          ctx.fillText(pop.text, Math.floor(pop.x) + 1, Math.floor(pop.y) + 1);

          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, Math.floor(pop.x), Math.floor(pop.y));
          ctx.restore();
        } else {
          popups.splice(i, 1);
        }
      }

      ctx.restore();
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [levelId, stepIndex]);

  const mascotSrc = getMascotAssetForPhase(phase);

  // Dynamic CSS state animation classes for the mascot
  const mascotAnimationClass =
    phase === 'running'
      ? 'animate-pulse drop-shadow-[0_0_12px_rgba(0,240,255,0.85)]'
      : phase === 'success'
      ? '-translate-y-2 sm:-translate-y-3 scale-105 drop-shadow-[0_0_14px_rgba(74,222,128,0.9)] transition-all duration-300'
      : phase === 'fail'
      ? 'animate-[wiggle_0.2s_ease-in-out_infinite] drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]'
      : 'animate-[idleBob_2.2s_ease-in-out_infinite]';

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[195px] sm:min-h-[220px] md:min-h-[250px] lg:min-h-0 rounded-[20px] sm:rounded-[24px] bg-[#1A1424] border-2 border-[#3A2D4C] shadow-[inset_0_2px_8px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col justify-between select-none"
    >
      <style>{`
        @keyframes idleBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes wiggle {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
      `}</style>

      {/* 1. BULLETPROOF <img> DIORAMA BACKGROUND LAYER */}
      <img
        key={bgSrc}
        src={bgSrc}
        alt={stageConfig.stageTitle}
        className="absolute inset-0 w-full h-full object-cover z-0 select-none pointer-events-none"
        style={{ imageRendering: 'pixelated' }}
        onError={() => {
          if (bgSrc !== stageConfig.fallbackAssetPath) {
            setBgSrc(stageConfig.fallbackAssetPath);
          } else if (bgSrc !== '/assets/pixel/garden.png') {
            setBgSrc('/assets/pixel/garden.png');
          }
        }}
      />

      {/* World Ambient Tone Overlay */}
      <div
        className={`absolute inset-0 pointer-events-none z-[2] mix-blend-overlay opacity-20 ${
          stageConfig.levelId === 2
            ? 'bg-gradient-to-tr from-[#3B82F6]/30 via-transparent to-[#8B5CF6]/30'
            : stageConfig.levelId === 3
            ? 'bg-gradient-to-tr from-[#EA580C]/30 via-transparent to-[#F59E0B]/30'
            : stageConfig.levelId === 4
            ? 'bg-gradient-to-tr from-[#10B981]/30 via-transparent to-[#06B6D4]/30'
            : stageConfig.levelId === 5
            ? 'bg-gradient-to-tr from-[#6366F1]/30 via-transparent to-[#EC4899]/30'
            : 'bg-transparent'
        }`}
      />

      {/* 2. ISOMETRIC FLOOR SHADOW PAD UNDER MASCOT */}
      <div
        className="absolute rounded-full bg-[#23170F]/45 blur-[1px] pointer-events-none z-10 transition-all duration-300 w-11 sm:w-14 lg:w-16 h-2.5 sm:h-3.5"
        style={{
          bottom: `calc(${stageConfig.mascotPlacement.bottomPercent}% - 4px)`,
          left: `${stageConfig.mascotPlacement.leftPercent}%`,
          transform: 'translateX(-10%)',
        }}
      />

      {/* 3. STANDALONE TRANSPARENT RED PANDA MASCOT OVERLAY (Responsive height: 52px on mobile -> 76px on desktop) */}
      <img
        key={mascotSrc}
        src={mascotSrc}
        alt="Red Panda Engineer"
        className={`absolute z-10 pointer-events-none drop-shadow-md transition-transform h-[52px] sm:h-[62px] lg:h-[76px] w-auto ${mascotAnimationClass}`}
        style={{
          bottom: `${stageConfig.mascotPlacement.bottomPercent}%`,
          left: `${stageConfig.mascotPlacement.leftPercent}%`,
          imageRendering: 'pixelated',
          transform: stageConfig.mascotPlacement.flipX ? 'scaleX(-1)' : undefined,
        }}
      />

      {/* 4. Top Scene World & Stage Badge + Live Telemetry Overlay */}
      <div className="relative z-10 flex items-start justify-between gap-1.5 sm:gap-2 p-2 sm:p-3 pointer-events-none">
        <div className="bg-[#1E1728]/90 backdrop-blur-sm border-2 border-[#3D3050] rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-[0_3px_0_#120D1A] max-w-[58%] sm:max-w-[62%]">
          <div className="text-[8px] sm:text-[9px] font-black tracking-wider text-[#FCE6B4] uppercase truncate">
            {`WORLD 0${levelId} • STAGE 0${stepIndex >= 0 && stepIndex <= 4 ? stepIndex + 1 : stepIndex}`}
          </div>
          <div className="text-[10px] sm:text-[11px] font-black text-[#FFFDF7] tracking-wide truncate">
            {stageTitle || stageConfig.stageTitle}
          </div>
          <div className="text-[8px] sm:text-[9px] font-bold text-[#C4B5D8] truncate hidden sm:block">
            {stageSubtitle || stageConfig.stageSubtitle}
          </div>
        </div>

        {/* Live State Telemetry Pill */}
        <div
          className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl border-2 text-right shadow-[0_3px_0_#120D1A] transition-colors duration-200 shrink-0 whitespace-nowrap ${
            phase === 'success'
              ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D]'
              : phase === 'fail'
              ? 'bg-[#FEE2E2] border-[#B91C1C] text-[#7F1D1D]'
              : 'bg-[#1E1728]/95 border-[#3D3050] text-[#FFFDF7]'
          }`}
        >
          <div className="text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider opacity-80">
            {primaryLabel} • {statusBadge}
          </div>
          <div className="font-mono text-[10px] sm:text-xs font-black">{primaryValue}</div>
        </div>
      </div>

      {/* 5. Floating Center Status Banner (Safely offset below top HUD bar) */}
      {(phase === 'success' || phase === 'fail') && (
        <div className="absolute top-11 sm:top-14 lg:top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-all duration-300">
          {phase === 'success' ? (
            <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#14532D] border-2 border-[#4ADE80] text-[#DCFCE7] font-mono text-[10px] sm:text-xs font-black tracking-wider shadow-[0_4px_12px_rgba(20,83,45,0.45)] animate-bounce whitespace-nowrap">
              <span>ACCESS GRANTED</span>
              <span>✓</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#7F1D1D] border-2 border-[#F87171] text-[#FEE2E2] font-mono text-[10px] sm:text-xs font-black tracking-wider shadow-[0_4px_12px_rgba(127,29,29,0.45)] whitespace-nowrap">
              <span>RUNTIME GLITCH</span>
              <span>✗</span>
            </div>
          )}
        </div>
      )}

      {/* 6. TRANSPARENT <canvas> OVERLAY FOR 60 FPS PARTICLES & STATE EFFECTS */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-15 pointer-events-none"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* 7. Bottom Memory RAM Watch & Secondary Telemetry Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-1 sm:gap-2 p-1.5 sm:p-2.5 bg-gradient-to-t from-[#150F1E]/85 via-[#150F1E]/40 to-transparent pointer-events-none">
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 overflow-hidden">
          {memoryWatch.map((item) => {
            const val =
              phase === 'success'
                ? item.correctFinalValue
                : phase === 'fail'
                ? item.wrongFinalValue
                : item.initialValue;
            return (
              <div
                key={item.name}
                className="px-1.5 sm:px-2 py-0.5 rounded-lg bg-[#1E1728]/95 border border-[#3D3050] shadow-sm flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] whitespace-nowrap shrink-0"
              >
                <span className="font-mono font-black text-[#FCE6B4]">{item.name}</span>
                <span className="px-1 rounded bg-[#3A2D4C] text-[8px] sm:text-[9px] font-extrabold text-[#D8B4E2]">
                  {item.typeLabel}
                </span>
                <span className="font-mono font-bold text-[#34D399]">{val}</span>
              </div>
            );
          })}
        </div>

        <div className="px-1.5 sm:px-2.5 py-0.5 rounded-lg bg-[#1E1728]/90 text-[#FDE68A] font-mono text-[9px] sm:text-[10px] font-bold border border-[#3D3050] whitespace-nowrap shrink-0">
          {secondaryLabel}: {secondaryValue}
        </div>
      </div>
    </div>
  );
};

export default PixelMinigameCanvas;
