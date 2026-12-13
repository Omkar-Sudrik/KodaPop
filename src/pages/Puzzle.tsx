import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PYTHON_LEVELS,
  QUICK_DRILL_CHALLENGES,
  PuzzleStep,
  ChipOption,
  CompiledPuzzleStep,
  NormalizedDifficulty,
  compilePuzzleForUser,
} from '../data/puzzleCurriculum';
import {
  PixelMinigameCanvas,
  getSceneModeForPuzzle,
  ExecutionPhase,
} from '../components/PixelMinigameCanvas';
import {
  loadProgress,
  recordStepSuccess,
  recordAttemptResult,
  recordBossVictory,
  awardPracticeXp,
  resolveValidLevel,
  resolveValidStepIndex,
  saveResumePoint,
  saveSelectedGardenLevel,
  getStreakBadge,
  loadDifficultyPreference,
  getOrCreateUserSeed,
  getShuffledWorldStageOrder,
  seededShuffleArray,
  NovaProgress,
} from '../utils/progressionStore';
import {
  playChipSnap,
  playChipPop,
  playUiTick,
  playSuccess,
  playError,
  playBossClear,
} from '../utils/soundEngine';

const WORLD_NAMES: Record<number, string> = {
  1: 'Foundations & Variables',
  2: 'Conditionals & Booleans',
  3: 'Loops & Iteration',
  4: 'Collections & Intel',
  5: 'Functions & Error Shields',
  6: 'Smart Lists & Sets',
  7: 'Pro Functions & Fast Counters',
  8: 'Files, JSON & Secret Codes',
  9: 'Timers, RNG & Security Locks',
  10: 'Cyber-Ops Classes',
};

export const Puzzle: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Persistent progression engine state
  const [progress, setProgress] = useState<NovaProgress>(() => loadProgress());

  // Listen to progression updates across window
  useEffect(() => {
    const handleProgressUpdate = (e: Event) => {
      const custom = e as CustomEvent<NovaProgress>;
      if (custom.detail) {
        setProgress(custom.detail);
      } else {
        setProgress(loadProgress());
      }
    };
    window.addEventListener('nova-progress-updated', handleProgressUpdate);
    window.addEventListener('storage', handleProgressUpdate);
    return () => {
      window.removeEventListener('nova-progress-updated', handleProgressUpdate);
      window.removeEventListener('storage', handleProgressUpdate);
    };
  }, []);

  // Preload all 4 Red Panda mascot poses to eliminate network switch flicker (Example 82)
  useEffect(() => {
    const poses = [
      '/assets/pixel/panda_idle.png',
      '/assets/pixel/panda_hack.png',
      '/assets/pixel/panda_win.png',
      '/assets/pixel/panda_fail.png',
    ];
    poses.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // URL route guard & parameter sanitization (Examples 19–22, 96–98)
  const rawLevelQuery = searchParams.get('level');
  const rawStepQuery = searchParams.get('step');
  const drillParam = searchParams.get('drill');
  const isDrillMode = Boolean(
    drillParam || searchParams.get('mode') === 'drill' || searchParams.get('mode') === 'practice'
  );

  const resolvedLevelId = useMemo(() => {
    return resolveValidLevel(rawLevelQuery, progress);
  }, [rawLevelQuery, progress]);

  const resolvedStepIdx = useMemo(() => {
    if (isDrillMode) return 0;
    return resolveValidStepIndex(rawStepQuery, resolvedLevelId, progress);
  }, [rawStepQuery, resolvedLevelId, progress, isDrillMode]);

  // Sync URL query if invalid or locked level/step was provided
  useEffect(() => {
    if (!isDrillMode) {
      const needsLevelSync = rawLevelQuery !== String(resolvedLevelId);
      const needsStepSync = rawStepQuery !== String(resolvedStepIdx);
      if (needsLevelSync || needsStepSync) {
        setSearchParams(
          { level: String(resolvedLevelId), step: String(resolvedStepIdx) },
          { replace: true }
        );
      }
    }
  }, [isDrillMode, rawLevelQuery, rawStepQuery, resolvedLevelId, resolvedStepIdx, setSearchParams]);

  const activeLevel = useMemo(() => {
    return PYTHON_LEVELS.find((l) => l.levelId === resolvedLevelId) || PYTHON_LEVELS[0];
  }, [resolvedLevelId]);

  const userSeed = useMemo(() => getOrCreateUserSeed(), []);

  const puzzleList: PuzzleStep[] = useMemo(() => {
    if (drillParam && QUICK_DRILL_CHALLENGES[drillParam]) {
      return [QUICK_DRILL_CHALLENGES[drillParam]];
    }
    const stageOrder = getShuffledWorldStageOrder(activeLevel.levelId, userSeed);
    return stageOrder.map((idx) => activeLevel.puzzles[idx]).filter(Boolean);
  }, [activeLevel, drillParam, userSeed]);

  // Step state initialized from URL / resolvedStepIdx
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(resolvedStepIdx);

  useEffect(() => {
    setCurrentStepIdx(resolvedStepIdx);
  }, [resolvedStepIdx]);

  // Bookmark resume point & active garden level (Examples 105, 106)
  useEffect(() => {
    if (!isDrillMode) {
      saveResumePoint(activeLevel.levelId, currentStepIdx);
      saveSelectedGardenLevel(activeLevel.levelId);
    }
  }, [activeLevel.levelId, currentStepIdx, isDrillMode]);

  const [activeTier, setActiveTier] = useState<NormalizedDifficulty>(() =>
    loadDifficultyPreference()
  );

  useEffect(() => {
    const handleDifficultyChange = () => {
      setActiveTier(loadDifficultyPreference());
    };
    window.addEventListener('nova-difficulty-updated', handleDifficultyChange);
    window.addEventListener('storage', handleDifficultyChange);
    return () => {
      window.removeEventListener('nova-difficulty-updated', handleDifficultyChange);
      window.removeEventListener('storage', handleDifficultyChange);
    };
  }, []);

  const [shuffleSalt, setShuffleSalt] = useState<number>(0);

  const rawPuzzle = puzzleList[currentStepIdx] || puzzleList[0];

  const currentPuzzle: CompiledPuzzleStep = useMemo(() => {
    const compiled = compilePuzzleForUser(rawPuzzle, activeTier, userSeed);
    const seedKey = `${userSeed}-${activeLevel.levelId}-${currentStepIdx}-${activeTier}-${shuffleSalt}-${compiled.id}`;
    const shuffledChips = seededShuffleArray(compiled.chipOptions, seedKey);
    return {
      ...compiled,
      chipOptions: shuffledChips,
      chips: shuffledChips,
    };
  }, [rawPuzzle, activeTier, userSeed, activeLevel.levelId, currentStepIdx, shuffleSalt]);

  // Interactive step states
  const [filledSlots, setFilledSlots] = useState<Record<string, string>>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [phase, setPhase] = useState<ExecutionPhase>('editing');
  const [activeTraceLine, setActiveTraceLine] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [mistakesOnStep, setMistakesOnStep] = useState<number>(0);
  const [sessionXp, setSessionXp] = useState<number>(0);
  const [attemptedCurrentStep, setAttemptedCurrentStep] = useState<boolean>(false);
  const [draggedChipId, setDraggedChipId] = useState<string | null>(null);

  // Victory Modal state (Examples 36–44)
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState<boolean>(false);

  // Timer & Transition Refs (Examples 77, 78)
  const traceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoAdvanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTransitioningRef = useRef<boolean>(false);

  // Clear all running timers helper (Example 78)
  const clearAllTimers = useCallback(() => {
    if (traceIntervalRef.current) {
      clearInterval(traceIntervalRef.current);
      traceIntervalRef.current = null;
    }
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
  }, []);

  // Cleanup on unmount (Example 78)
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Extract ordered list of slot IDs in current puzzle
  const orderedSlotIds = useMemo(() => {
    const ids: string[] = [];
    currentPuzzle.codeLines.forEach((line) => {
      line.segments.forEach((seg) => {
        if (seg.kind === 'slot' || seg.kind === 'bug-chip') {
          ids.push(seg.slotId);
        }
      });
    });
    return ids;
  }, [currentPuzzle]);

  // Reset puzzle state when currentStepIdx or levelId changes (Examples 28, 29, 86, 90)
  useEffect(() => {
    clearAllTimers();
    isTransitioningRef.current = false;
    setFilledSlots({ ...(currentPuzzle.autoFilledSlots || {}) });
    const firstUnfilled = orderedSlotIds.find((id) => !currentPuzzle.autoFilledSlots?.[id]);
    setActiveSlotId(firstUnfilled || orderedSlotIds[0] || null);
    setPhase('editing');
    setActiveTraceLine(null);
    setShowHint(Boolean(currentPuzzle.autoExpandHint));
    setAttemptedCurrentStep(false);
    setMistakesOnStep(0);
    setIsVictoryModalOpen(false);
  }, [currentStepIdx, activeLevel.levelId, currentPuzzle, orderedSlotIds, clearAllTimers]);

  // Lookup chip option by id
  const getChipById = (chipId: string | undefined): ChipOption | undefined => {
    if (!chipId) return undefined;
    const found = currentPuzzle.chipOptions.find((c) => c.id === chipId);
    if (found) return found;
    return { id: chipId, label: chipId };
  };

  const allSlotsFilled = useMemo(() => {
    return (
      orderedSlotIds.length > 0 &&
      orderedSlotIds.every((id) => Boolean(filledSlots[id]))
    );
  }, [orderedSlotIds, filledSlots]);

  // Active Consequence calculation for fail state
  const activeConsequence = useMemo(() => {
    for (const slotId of orderedSlotIds) {
      const selectedChipId = filledSlots[slotId];
      if (selectedChipId && selectedChipId !== currentPuzzle.correctSlotMap[slotId]) {
        const chip = currentPuzzle.chipOptions.find((c) => c.id === selectedChipId);
        if (chip?.wrongConsequenceTitle) {
          return {
            title: chip.wrongConsequenceTitle,
            detail: chip.wrongConsequenceDetail || currentPuzzle.widgetDefaultFailState.consequenceReason,
            primaryValue: chip.wrongWidgetStateValue || currentPuzzle.widgetDefaultFailState.primaryValue,
            statusBadge: chip.wrongWidgetStatusBadge || currentPuzzle.widgetDefaultFailState.statusBadge,
          };
        }
      }
    }
    return {
      title: 'Logic Bug Triggered in App!',
      detail: currentPuzzle.widgetDefaultFailState.consequenceReason,
      primaryValue: currentPuzzle.widgetDefaultFailState.primaryValue,
      statusBadge: currentPuzzle.widgetDefaultFailState.statusBadge,
    };
  }, [filledSlots, orderedSlotIds, currentPuzzle]);

  // Handle selecting a chip from Options dock (Example 88)
  const handleSelectChip = (chipId: string) => {
    if (phase === 'running') return;
    if (phase === 'fail' || phase === 'success') {
      setPhase('editing');
    }

    // If chip already in a slot, unbind it back to tray (tap-to-clear, Example 87)
    const existingSlot = Object.entries(filledSlots).find(([, cId]) => cId === chipId)?.[0];
    if (existingSlot) {
      if (currentPuzzle.autoFilledSlots?.[existingSlot]) return; // Pre-anchored slot is locked
      const updated = { ...filledSlots };
      delete updated[existingSlot];
      setFilledSlots(updated);
      setActiveSlotId(existingSlot);
      playChipPop();
      return;
    }

    // Target slot: activeSlotId (if open) or first unfilled open slot
    const targetSlot =
      activeSlotId && orderedSlotIds.includes(activeSlotId) && !currentPuzzle.autoFilledSlots?.[activeSlotId]
        ? activeSlotId
        : orderedSlotIds.find((id) => !filledSlots[id] && !currentPuzzle.autoFilledSlots?.[id]) ||
          orderedSlotIds.find((id) => !currentPuzzle.autoFilledSlots?.[id]);

    if (!targetSlot) return;

    const nextFilled = { ...filledSlots, [targetSlot]: chipId };
    setFilledSlots(nextFilled);
    playChipSnap();

    // Auto-advance active slot focus to next empty open slot
    const nextEmpty = orderedSlotIds.find((id) => !nextFilled[id] && !currentPuzzle.autoFilledSlots?.[id]);
    setActiveSlotId(nextEmpty || targetSlot);
  };

  // Handle tapping a slot inside code stage (Example 87)
  const handleSlotClick = (slotId: string) => {
    if (phase === 'running') return;
    if (currentPuzzle.autoFilledSlots?.[slotId]) return; // Locked pre-anchored slot
    if (phase === 'fail') {
      setPhase('editing');
    }
    if (filledSlots[slotId]) {
      const updated = { ...filledSlots };
      delete updated[slotId];
      setFilledSlots(updated);
      setActiveSlotId(slotId);
      playChipPop();
    } else {
      setActiveSlotId(slotId);
      playUiTick();
    }
  };

  // Handle Drag-and-Drop
  const handleDropOnSlot = (e: React.DragEvent, slotId: string) => {
    e.preventDefault();
    if (!draggedChipId || phase === 'running') return;
    if (currentPuzzle.autoFilledSlots?.[slotId]) return; // Locked pre-anchored slot
    const cleaned = { ...filledSlots };
    Object.keys(cleaned).forEach((k) => {
      if (cleaned[k] === draggedChipId && !currentPuzzle.autoFilledSlots?.[k]) delete cleaned[k];
    });
    cleaned[slotId] = draggedChipId;
    setFilledSlots(cleaned);
    setDraggedChipId(null);
    playChipSnap();

    const nextEmpty = orderedSlotIds.find((id) => !cleaned[id] && !currentPuzzle.autoFilledSlots?.[id]);
    setActiveSlotId(nextEmpty || slotId);
  };

  // Advance to next puzzle or trigger boss victory modal (Examples 28, 34, 35, 77)
  const handleNextPuzzle = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    clearAllTimers();

    if (isDrillMode) {
      navigate('/home');
      return;
    }

    if (currentStepIdx + 1 < puzzleList.length) {
      // Advance to next step (Step 1 -> 2, 2 -> 3, etc.) (Examples 102, 114)
      const nextStep = currentStepIdx + 1;
      setCurrentStepIdx(nextStep);
      setSearchParams({ level: String(activeLevel.levelId), step: String(nextStep) });
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      // Step 5/5 Boss Cleared! Open Level Cleared Celebration Modal (Examples 35, 36)
      playBossClear();
      const updatedProgress = recordBossVictory(activeLevel.levelId);
      setProgress(updatedProgress);
      setIsVictoryModalOpen(true);
    }
  }, [isDrillMode, navigate, currentStepIdx, puzzleList.length, activeLevel.levelId, clearAllTimers, setSearchParams]);

  // Execute & Trace code execution (Examples 31–34, 76)
  const handleRunLogic = useCallback(() => {
    if (!allSlotsFilled || phase === 'running' || phase === 'success') return;

    const isCorrect = orderedSlotIds.every(
      (slotId) => filledSlots[slotId] === currentPuzzle.correctSlotMap[slotId]
    );

    setPhase('running');
    clearAllTimers();

    const totalLines = currentPuzzle.codeLines.length;
    let step = 0;

    traceIntervalRef.current = setInterval(() => {
      step += 1;
      if (step <= totalLines) {
        setActiveTraceLine(step);
      } else {
        if (traceIntervalRef.current) {
          clearInterval(traceIntervalRef.current);
          traceIntervalRef.current = null;
        }
        setActiveTraceLine(null);

        if (isCorrect) {
          if (isDrillMode) {
            playSuccess();
            setPhase('success');
            const nextProgress = awardPracticeXp(currentPuzzle.xpReward);
            setSessionXp((prev) => prev + currentPuzzle.xpReward);
            setProgress(nextProgress);
          } else {
            const isBossStep = currentStepIdx === 4 || currentStepIdx + 1 >= puzzleList.length;
            if (isBossStep) {
              playBossClear();
            } else {
              playSuccess();
            }
            setPhase('success');

            // Record step success in persistent progression store
            const { earnedXP, nextProgress } = recordStepSuccess(
              activeLevel.levelId,
              currentStepIdx,
              currentPuzzle.xpReward,
              !attemptedCurrentStep
            );
            setSessionXp((prev) => prev + earnedXP);
            if (isBossStep) {
              const unlockedNext = recordBossVictory(activeLevel.levelId);
              setProgress(unlockedNext);
            } else {
              setProgress(nextProgress);
            }

            // Auto-advance if enabled in settings
            if (localStorage.getItem('nova_setting_autoadvance') === 'true' && currentStepIdx < 4) {
              autoAdvanceTimeoutRef.current = setTimeout(() => {
                handleNextPuzzle();
              }, 1400);
            }
          }
        } else {
          playError();
          setAttemptedCurrentStep(true);
          const nextProg = recordAttemptResult(false);
          setProgress(nextProg);
          setPhase('fail');

          const nextMistakes = mistakesOnStep + 1;
          setMistakesOnStep(nextMistakes);

          // Adaptive helper assist on multi-mistakes
          if (nextMistakes >= 2 && orderedSlotIds.length > 1) {
            const slotToAssist = orderedSlotIds.find(
              (id) => !filledSlots[id] || filledSlots[id] !== currentPuzzle.correctSlotMap[id]
            );
            if (slotToAssist) {
              const targetChipId = currentPuzzle.correctSlotMap[slotToAssist];
              if (targetChipId) {
                setFilledSlots((prev) => ({ ...prev, [slotToAssist]: targetChipId }));
                setShowHint(true);
              }
            }
          }
        }
      }
    }, 200);
  }, [
    allSlotsFilled,
    phase,
    orderedSlotIds,
    filledSlots,
    currentPuzzle,
    clearAllTimers,
    activeLevel.levelId,
    currentStepIdx,
    attemptedCurrentStep,
    handleNextPuzzle,
    mistakesOnStep,
    isDrillMode,
    puzzleList.length,
  ]);

  // Keyboard accessibility: Enter triggers Run or Advance (Example 50)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (isVictoryModalOpen) {
          e.preventDefault();
          if (activeLevel.levelId < 10) {
            setIsVictoryModalOpen(false);
            setCurrentStepIdx(0);
            saveSelectedGardenLevel(activeLevel.levelId + 1);
            navigate(`/puzzle?level=${activeLevel.levelId + 1}&step=0`);
          } else {
            saveSelectedGardenLevel(10);
            navigate('/home');
          }
        } else if (phase === 'success') {
          e.preventDefault();
          handleNextPuzzle();
        } else if (phase === 'editing' && allSlotsFilled) {
          e.preventDefault();
          handleRunLogic();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVictoryModalOpen, phase, allSlotsFilled, activeLevel.levelId, handleNextPuzzle, handleRunLogic, navigate]);

  // Handle auto-fill assist on fail
  const handleAutoFillHint = () => {
    const slotToAssist = orderedSlotIds.find(
      (id) => !filledSlots[id] || filledSlots[id] !== currentPuzzle.correctSlotMap[id]
    );
    if (slotToAssist) {
      const targetChipId = currentPuzzle.correctSlotMap[slotToAssist];
      if (targetChipId) {
        setFilledSlots((prev) => ({ ...prev, [slotToAssist]: targetChipId }));
        playChipSnap();
      }
    }
    setShowHint(true);
    setPhase('editing');
  };

  // Progress Bar percentage (Example 27)
  const progressPercent = Math.round(
    ((currentStepIdx + (phase === 'success' ? 1 : 0)) / puzzleList.length) * 100
  );

  // Streak badge formatting (Examples 14, 99)
  const streakBadge = getStreakBadge(progress.currentStreak);

  // World Name for current level
  const currentWorldName = WORLD_NAMES[activeLevel.levelId] || 'Variables & State';

  return (
    <div className="w-full min-h-[100dvh] overflow-x-hidden overflow-y-auto flex flex-col gap-3 p-3 pb-28 bg-[#FCF7E5] text-[#2A2111] select-none lg:h-screen lg:w-screen lg:overflow-hidden lg:gap-0 lg:p-5 lg:pb-5 lg:bg-[#F9E795]">
      {/* Clean Top Bar (Packed single-row, zero wrap down to 320px) */}
      <header className="w-full flex items-center justify-between shrink-0 mb-2 lg:mb-3.5 max-w-[1680px] mx-auto gap-1.5 sm:gap-3 lg:h-[52px]">
        {/* Left: Tactile circular ✕ Exit button + compact Level/Step status pill (Examples 26, 69) */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            onClick={() => {
              playUiTick();
              if (!isDrillMode) {
                saveResumePoint(activeLevel.levelId, currentStepIdx);
                saveSelectedGardenLevel(activeLevel.levelId);
              }
              navigate('/home');
            }}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FFFDF7] border-2 border-[#E6D7A8] text-[#2A2111] font-black text-sm sm:text-base flex items-center justify-center shadow-[0_3px_0_#D8C690] active:translate-y-0.5 transition-all cursor-pointer hover:bg-amber-50 touch-manipulation"
            title="Back to Worlds"
            aria-label="Back to Worlds"
          >
            ✕
          </button>
          <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#FFFDF7] border-2 border-[#E6D7A8] text-[10px] sm:text-xs font-black text-[#2A2111] shadow-[0_2px_0_#D8C690] sm:shadow-[0_3px_0_#D8C690] flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FF9B54]" />
            <span className="hidden lg:inline">
              {drillParam
                ? 'Quick Drill'
                : `WORLD ${activeLevel.levelId < 10 ? `0${activeLevel.levelId}` : activeLevel.levelId} • STAGE 0${currentStepIdx + 1}`}
            </span>
            <span className="lg:hidden">
              {drillParam
                ? 'Drill'
                : `W${activeLevel.levelId < 10 ? `0${activeLevel.levelId}` : activeLevel.levelId} • S0${currentStepIdx + 1}`}
            </span>
          </div>
        </div>

        {/* Center: Neo-Clay Progress Bar + XP Indicator (Example 27) */}
        <div className="flex-1 min-w-[70px] max-w-[520px] mx-1.5 sm:mx-4 flex flex-col justify-center">
          <div className="flex items-center justify-between text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-[#6E5A34] mb-0.5 sm:mb-1">
            <span className="hidden md:inline truncate">{currentPuzzle.difficultyStage}</span>
            <span className="text-[#E06D2B] ml-auto whitespace-nowrap">+{currentPuzzle.xpReward} XP</span>
          </div>
          <div className="w-full rounded-full bg-[#E8DCB5] p-0.5 overflow-hidden shadow-inner border border-[#D8C690] h-2 sm:h-2.5 lg:h-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF9B54] to-[#F48438] transition-all duration-300"
              style={{ width: `${Math.max(12, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Right: 🔥 FEVER / Combo Multiplier Pill + ? Visual Hint Toggle (Examples 14, 99) */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full border-2 font-black text-[10px] sm:text-xs flex items-center gap-1 transition-all whitespace-nowrap ${
              streakBadge.isFever
                ? 'bg-gradient-to-r from-[#FF9B54] to-[#F48438] border-white text-[#38290E] shadow-[0_3px_0_#D97D36] animate-pulse'
                : progress.currentStreak >= 2
                ? 'bg-[#FF9B54] border-white text-[#38290E] shadow-[0_3px_0_#D97D36]'
                : 'bg-[#FFFDF7] border-[#E6D7A8] text-[#6E5A34] shadow-[0_2px_0_#D8C690]'
            }`}
          >
            <span>{streakBadge.multiplierText}</span>
            {!streakBadge.isFever && progress.currentStreak >= 2 && (
              <span className="hidden md:inline">COMBO</span>
            )}
          </div>

          <button
            onClick={() => {
              playUiTick();
              setShowHint((prev) => !prev);
            }}
            type="button"
            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 font-black text-sm sm:text-base flex items-center justify-center transition-all cursor-pointer touch-manipulation ${
              showHint
                ? 'bg-[#FF9B54] text-[#38290E] border-white shadow-[0_3px_0_#D97D36]'
                : 'bg-[#FFFDF7] border-[#E6D7A8] text-[#2A2111] shadow-[0_3px_0_#D8C690] active:translate-y-0.5 hover:bg-amber-50'
            }`}
            title={showHint ? 'Hide Visual Hint' : 'Show Visual Hint'}
            aria-label="Toggle Hint"
          >
            ?
          </button>
        </div>
      </header>

      {/* Main Layout: Single-column on mobile (<lg), locked 2-column grid on desktop (lg:) */}
      <main className="w-full flex flex-col gap-3 flex-1 min-h-0 lg:grid lg:grid-cols-[42fr_58fr] lg:gap-5 lg:h-[calc(100vh-88px)] lg:max-w-[1680px] lg:mx-auto lg:overflow-hidden">
        {/* =========================================================================
            LEFT COLUMN: Problem Card + Minigame Canvas
            ========================================================================= */}
        <div className="w-full flex flex-col gap-3 p-0 bg-transparent border-none sm:p-2 sm:border sm:border-[#E5D39B] sm:bg-[rgba(255,253,247,0.35)] sm:rounded-[24px] lg:h-full lg:overflow-hidden lg:p-3 lg:border-2 lg:rounded-[32px] lg:gap-3.5">
          {/* Top-Left: Problem & Mission Card */}
          <section className="w-full bg-[#FFFDF7] rounded-[20px] sm:rounded-[24px] border-2 border-[#E6D7A8] shadow-[0_4px_0_#D8C690] p-3 sm:p-4 shrink-0 flex flex-col gap-1.5 lg:flex-[0_0_auto]">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-0.5">
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-[#FFF5B8] border border-[#E6D595] text-[9px] sm:text-[10px] font-black text-[#5A451E] truncate">
                  {currentPuzzle.scenarioBadge}
                </span>
                {/* Boss indicator badge on Step 5/5 (Example 30) */}
                {currentStepIdx === 4 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#EF4444] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider animate-pulse flex items-center gap-1 shadow-sm">
                    ⚡ BOSS STAGE • HACKER DEFENSE
                  </span>
                )}
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#F3E6B3] text-[9px] sm:text-[10px] font-black text-[#6E5A34] truncate">
                {currentPuzzle.csConceptTag}
              </span>
            </div>
            <h1 className="text-sm sm:text-base lg:text-lg font-black text-[#2A2111] leading-tight sm:leading-snug">
              {currentPuzzle.title}
            </h1>
            <p className="text-xs sm:text-[13px] font-bold text-[#6E5A34] leading-relaxed">
              {currentPuzzle.promptInstruction}
            </p>

            {/* Plain-English bridge / Hint accordion / Consequence alert */}
            {phase === 'fail' ? (
              <div className="p-2 rounded-xl bg-[#FFE8E2] border border-[#E05A47] text-[#691E11] flex items-center gap-2">
                <span className="text-sm select-none">⚠️</span>
                <div className="text-[11px] font-bold leading-tight">
                  <span className="font-black">{activeConsequence.title}:</span> {activeConsequence.detail}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {showHint && currentPuzzle.visualHint && (
                  <div className="p-2 rounded-xl bg-[#FFF9D6] border border-[#FF9B54] text-[#38290E] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-bold leading-tight">
                      <span className="text-sm select-none">💡</span>
                      <div>
                        <span className="font-black">Hint:</span> {currentPuzzle.visualHint}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playUiTick();
                        setShowHint(false);
                      }}
                      className="text-[10px] font-black text-[#FF9B54] hover:underline cursor-pointer shrink-0 ml-2 touch-manipulation"
                    >
                      Hide ∧
                    </button>
                  </div>
                )}
                {!showHint && currentPuzzle.visualHint && (
                  <button
                    type="button"
                    onClick={() => {
                      playUiTick();
                      setShowHint(true);
                    }}
                    className="self-start text-[10px] sm:text-[11px] font-extrabold text-[#D97D36] hover:underline flex items-center gap-1 cursor-pointer touch-manipulation py-0.5"
                  >
                    <span>💡 Need a hint? Show Hint ∨</span>
                  </button>
                )}
                {currentPuzzle.showPlainEnglishBridge && currentPuzzle.beginnerPlainEnglishBridge && (
                  <div className="p-2 rounded-xl bg-[#FFF5B8] border border-[#E6D595] text-[10px] sm:text-[11px] font-bold text-[#5A451E] flex items-center gap-1.5">
                    <span className="text-xs select-none">💬</span>
                    <div className="leading-tight">
                      <span className="font-black text-[#38290E]">In Plain English:</span>{' '}
                      {currentPuzzle.beginnerPlainEnglishBridge}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Minigame Stage (Pixel Diorama Canvas) */}
          <section className="w-full h-[195px] sm:h-[220px] md:h-[250px] shrink-0 relative rounded-[20px] sm:rounded-[24px] overflow-hidden lg:h-full lg:flex-[1_1_0%] lg:min-h-0">
            <PixelMinigameCanvas
              levelId={activeLevel.levelId}
              stepIndex={currentPuzzle.stepIndex}
              sceneMode={getSceneModeForPuzzle(activeLevel.levelId, currentPuzzle.stepIndex)}
              phase={phase}
              primaryLabel={currentPuzzle.widgetInitialState.primaryLabel}
              primaryValue={
                phase === 'success'
                  ? currentPuzzle.widgetSuccessState.primaryValue
                  : phase === 'fail'
                  ? activeConsequence.primaryValue
                  : currentPuzzle.widgetInitialState.primaryValue
              }
              secondaryLabel={currentPuzzle.widgetInitialState.secondaryLabel}
              secondaryValue={
                phase === 'success'
                  ? currentPuzzle.widgetSuccessState.secondaryValue
                  : phase === 'fail'
                  ? currentPuzzle.widgetDefaultFailState.secondaryValue
                  : currentPuzzle.widgetInitialState.secondaryValue
              }
              statusBadge={
                phase === 'success'
                  ? currentPuzzle.widgetSuccessState.statusBadge
                  : phase === 'fail'
                  ? activeConsequence.statusBadge
                  : currentPuzzle.widgetInitialState.statusBadge
              }
              memoryWatch={currentPuzzle.memoryWatch}
              stageTitle={currentPuzzle.title}
              stageSubtitle={currentPuzzle.csConceptTag}
            />
          </section>
        </div>

        {/* =========================================================================
            RIGHT COLUMN: Code Editor + Options Dock
            ========================================================================= */}
        <div className="w-full flex flex-col gap-3 lg:gap-4 lg:h-full lg:overflow-hidden">
          {/* Python Code Stage (logic_engine.py) */}
          <section className="w-full bg-[#2D2417] rounded-[20px] sm:rounded-[28px] border-2 sm:border-3 border-[#4A3C28] shadow-[0_5px_0_#1F180F] sm:shadow-[0_7px_0_#1F180F] flex flex-col overflow-hidden shrink-0 lg:flex-[1.25_1_0%] lg:min-h-0">
            {/* Header bar */}
            <div className="px-3 sm:px-4 bg-[#241C11] border-b border-[#4A3C28] flex items-center justify-between shrink-0 h-9 sm:h-10">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-[#FF6B6B]" />
                <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-[#FFD166]" />
                <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-[#52B788]" />
                <span className="ml-1 sm:ml-2 font-mono text-[11px] sm:text-xs font-bold text-[#DDCAB3]">
                  logic_engine.py • Python 3.12
                </span>
              </div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-full bg-[#4A3C28] text-[#FFF5B8]">
                {currentPuzzle.gameType.replace('-', ' ')}
              </span>
            </div>

            {/* Code Body */}
            <div className="p-2.5 sm:p-3.5 font-mono text-xs sm:text-sm overflow-y-auto flex flex-col justify-center gap-1.5 sm:gap-2 lg:flex-1">
              {currentPuzzle.codeLines.map((line) => {
                const isTracingThisLine = activeTraceLine === line.lineNumber;
                return (
                  <div
                    key={line.lineNumber}
                    className={`flex items-start sm:items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-[10px] sm:rounded-[12px] transition-all ${
                      isTracingThisLine
                        ? 'bg-[#FF9B54]/30 ring-2 ring-[#FF9B54]'
                        : 'bg-[#241C11]/80'
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs text-[#8C7A5B] select-none w-4 sm:w-5 text-right font-bold pt-0.5 sm:pt-0 shrink-0">
                      {line.lineNumber}
                    </span>

                    <div
                      className="flex flex-wrap items-center gap-1 sm:gap-1.5 flex-1 break-words"
                      style={{ paddingLeft: `${line.indent * 1.1}rem` }}
                    >
                      {line.segments.map((seg, idx) => {
                        if (seg.kind === 'text') {
                          const colorClass =
                            seg.tokenType === 'comment'
                              ? 'text-[#A89F8D] italic'
                              : seg.tokenType === 'keyword'
                              ? 'text-[#FF9B54] font-black'
                              : seg.tokenType === 'function'
                              ? 'text-[#FFD166] font-bold'
                              : seg.tokenType === 'literal'
                              ? 'text-[#74C69D] font-bold'
                              : 'text-[#FFF5B8]';
                          return (
                            <span key={idx} className={`${colorClass} whitespace-pre-wrap`}>
                              {seg.content}
                            </span>
                          );
                        }

                        // Slot or Bug-Chip (Example 89)
                        const slotId = seg.slotId;
                        const isPreFilled = Boolean(currentPuzzle.autoFilledSlots?.[slotId]);
                        const placedChipId = filledSlots[slotId];
                        const placedChip = getChipById(placedChipId);
                        const isSelectedSlot = activeSlotId === slotId;
                        const isBugSlot = seg.kind === 'bug-chip' && !placedChip;

                        if (isPreFilled) {
                          return (
                            <div
                              key={slotId}
                              className="min-h-[32px] sm:min-h-[36px] px-2 sm:px-2.5 py-0.5 rounded-[8px] font-mono text-xs sm:text-sm font-bold bg-[#5A451E]/90 text-[#FCE6B4] border border-[#7A653B] flex items-center gap-1 shadow-sm select-none"
                              title="Pre-anchored starting token"
                            >
                              <span>{placedChip?.label || currentPuzzle.autoFilledSlots[slotId]}</span>
                              <span className="text-[10px] opacity-60">🔒</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slotId}
                            type="button"
                            onClick={() => handleSlotClick(slotId)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => handleDropOnSlot(e, slotId)}
                            className={`min-h-[32px] sm:min-h-[36px] px-2 sm:px-2.5 py-0.5 rounded-[8px] font-mono text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 touch-manipulation ${
                              placedChip
                                ? 'bg-[#FF9B54] text-[#38290E] shadow-[0_2px_0_#C86D28]'
                                : isBugSlot
                                ? 'bg-[#C84B31] text-white border-2 border-[#FF9B54] animate-pulse shadow-[0_0_8px_rgba(255,155,84,0.6)]'
                                : isSelectedSlot
                                ? 'bg-[#FFF5B8]/20 text-[#FFF5B8] border-2 border-dashed border-[#FF9B54]'
                                : 'bg-[#4A3B18] text-[#DDCAB3] border border-[#7A653B]'
                            }`}
                          >
                            {placedChip ? (
                              <span>{placedChip.label}</span>
                            ) : seg.kind === 'bug-chip' ? (
                              <span>⚠️ {seg.brokenText} (Tap to Fix)</span>
                            ) : (
                              <span className="opacity-75">{seg.placeholder}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Console Bar (Example 95) */}
            <div className="px-3 sm:px-4 bg-[#241C11] border-t border-[#4A3C28] flex items-center justify-between text-[11px] sm:text-xs font-mono shrink-0 h-8 sm:h-9">
              <span className="text-[#A89F8D] truncate">
                Console Output:{' '}
                <strong
                  className={
                    phase === 'success'
                      ? 'text-[#4ADE80]'
                      : phase === 'fail'
                      ? 'text-[#F87171]'
                      : phase === 'running'
                      ? 'text-[#38BDF8] animate-pulse'
                      : 'text-[#FFF5B8]'
                  }
                >
                  {phase === 'success'
                    ? currentPuzzle.widgetSuccessState.consoleOutput
                    : phase === 'fail'
                    ? currentPuzzle.widgetDefaultFailState.consoleOutput
                    : phase === 'running'
                    ? `Tracing Line ${activeTraceLine || '...'}`
                    : 'Waiting for Run...'}
                </strong>
              </span>
              {Object.keys(filledSlots).length > 0 && phase === 'editing' && (
                <button
                  onClick={() => {
                    playUiTick();
                    setFilledSlots({ ...(currentPuzzle.autoFilledSlots || {}) });
                    const firstUnfilled = orderedSlotIds.find(
                      (id) => !currentPuzzle.autoFilledSlots?.[id]
                    );
                    setActiveSlotId(firstUnfilled || orderedSlotIds[0] || null);
                    setShuffleSalt((s) => s + 1);
                  }}
                  className="text-[#FF9B54] hover:underline font-sans font-bold cursor-pointer shrink-0 ml-2 touch-manipulation"
                >
                  Reset ↺
                </button>
              )}
            </div>
          </section>

          {/* Options & Action Dock */}
          <section className="w-full bg-[#FFFDF7] rounded-[20px] sm:rounded-[28px] border-2 border-[#E6D7A8] shadow-[0_4px_0_#D8C690] sm:shadow-[0_6px_0_#D8C690] p-3 sm:p-4 flex flex-col justify-between shrink-0 lg:flex-[0.95_1_0%] lg:min-h-0 lg:overflow-hidden">
            {/* Header row */}
            <div className="flex items-center justify-between mb-1.5 shrink-0">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#7A653B]">
                Tap or Drag Logic Chips
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-[#8C7A5B]">
                Options ({Object.keys(filledSlots).length}/{orderedSlotIds.length} filled)
              </span>
            </div>

            {/* Adaptive Chip Grid */}
            <div className="my-auto py-1 grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {currentPuzzle.chipOptions.map((chip) => {
                const isUsed = Object.values(filledSlots).includes(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    draggable={!isUsed}
                    onDragStart={() => setDraggedChipId(chip.id)}
                    onClick={() => handleSelectChip(chip.id)}
                    className={`py-2 px-2.5 min-h-[44px] flex flex-col items-center justify-center rounded-xl border-2 transition-all cursor-pointer text-center touch-manipulation ${
                      isUsed
                        ? 'bg-[#F0E5AF]/40 border-[#DDCAB3] text-[#A89F8D] translate-y-0.5 shadow-none'
                        : 'bg-[#F7E39C] hover:bg-[#F4DA7E] active:translate-y-0.5 border-[#E0C66E] shadow-[0_3px_0_#C9AE52] text-[#2A2111]'
                    }`}
                  >
                    <span className="font-mono text-xs sm:text-sm font-black truncate max-w-full leading-tight">
                      {chip.label}
                    </span>
                    {chip.beginnerSubLabel && (
                      <span className="text-[9px] sm:text-[10px] font-sans font-semibold text-[#6E5A34] leading-tight truncate max-w-full">
                        ({chip.beginnerSubLabel})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Anchored Primary CTA Button (Examples 31–35, 76, 77) */}
            <div className="mt-2.5 shrink-0 h-11 sm:h-12">
              {phase === 'success' ? (
                <button
                  type="button"
                  onClick={() => {
                    playUiTick();
                    handleNextPuzzle();
                  }}
                  className={`w-full h-11 sm:h-12 rounded-[16px] sm:rounded-[18px] font-black text-sm sm:text-base shadow-[0_4px_0_#15803D] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 touch-manipulation text-white ${
                    currentStepIdx === 4
                      ? 'bg-gradient-to-r from-[#10B981] to-[#F59E0B] hover:brightness-110 shadow-[0_4px_0_#B45309]'
                      : 'bg-[#22C55E] hover:bg-[#16A34A]'
                  }`}
                >
                  <span>
                    {isDrillMode
                      ? 'BACK TO WORLDS →'
                      : currentStepIdx < 4
                      ? 'NEXT PUZZLE →'
                      : 'CLAIM LEVEL VICTORY 🏆 →'}
                  </span>
                </button>
              ) : phase === 'fail' ? (
                <div className="flex items-center gap-2 h-11 sm:h-12">
                  <button
                    type="button"
                    onClick={() => {
                      playUiTick();
                      setPhase('editing');
                    }}
                    className="flex-1 h-11 sm:h-12 rounded-[16px] sm:rounded-[18px] bg-[#EF4444] hover:bg-[#DC2626] text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#B91C1C] active:translate-y-0.5 transition-all cursor-pointer touch-manipulation"
                  >
                    TRY AGAIN ↺
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playUiTick();
                      handleAutoFillHint();
                    }}
                    className="flex-1 h-11 sm:h-12 rounded-[16px] sm:rounded-[18px] bg-[#F7E39C] hover:bg-[#F4DA7E] text-[#2A2111] font-black text-xs sm:text-sm border-2 border-[#E0C66E] shadow-[0_3px_0_#C9AE52] active:translate-y-0.5 transition-all cursor-pointer touch-manipulation"
                  >
                    AUTO-FILL HINT
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!allSlotsFilled || phase === 'running'}
                  onClick={handleRunLogic}
                  className={`w-full h-11 sm:h-12 rounded-[16px] sm:rounded-[18px] font-black text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center touch-manipulation ${
                    phase === 'running'
                      ? 'bg-[#D1C49D] text-[#7A6A4E] cursor-not-allowed opacity-85'
                      : allSlotsFilled
                      ? 'bg-[#FF9B54] hover:bg-[#FF8833] text-[#38290E] shadow-[0_4px_0_#D97D36] active:translate-y-0.5'
                      : 'bg-[#E8DCB5] text-[#9E8C6C] cursor-not-allowed'
                  }`}
                >
                  {phase === 'running' ? 'EXECUTING...' : 'RUN LOGIC ▶'}
                </button>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* =========================================================================
          LEVEL CLEARED CELEBRATION MODAL (Examples 36–44, 91, 92)
          Mounted only when Step 5/5 Boss is defeated and claimed
          ========================================================================= */}
      {isVictoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-[92vw] max-w-md p-5 sm:p-6 rounded-3xl bg-[#FFFDF7] border-2 border-white shadow-2xl text-center relative select-none animate-in fade-in zoom-in-95 duration-200">
            {/* Mascot Showcase (Example 37) */}
            <img
              src="/assets/pixel/panda_win.png"
              alt="Red Panda Victory"
              className="h-24 w-auto mx-auto object-contain animate-bounce mb-2"
              style={{ imageRendering: 'pixelated' }}
            />

            {/* Victory Title & Subtitle (Examples 38, 39) */}
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#FFF5B8] border border-[#E6D595] text-[10px] font-black uppercase tracking-widest text-[#8C7A5B] mb-1.5">
              STAGE 05 COMPLETE • WORLD MASTERED
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#38290E] leading-tight">
              {activeLevel.levelId < 10
                ? `WORLD ${activeLevel.levelId < 10 ? '0' + activeLevel.levelId : activeLevel.levelId} CLEARED!`
                : 'ALL WORLDS MASTERED! 🏆'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#6E5A34] mt-1 mb-4 leading-relaxed">
              {activeLevel.levelId < 10
                ? `${currentWorldName} Complete • World ${activeLevel.levelId + 1 < 10 ? '0' + (activeLevel.levelId + 1) : activeLevel.levelId + 1} Unlocked!`
                : 'All 10 Worlds & 50 Stages Conquered!'}
            </p>

            {/* Telemetry Summary Grid (Example 40) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
              <div className="bg-[#FFF9D6] border border-[#E6D7A8] rounded-2xl p-2.5 sm:p-3 shadow-[0_3px_0_#DDCAB3]">
                <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#8C7A5B]">
                  XP Earned
                </div>
                <div className="text-base sm:text-lg font-black text-[#FF9B54] mt-0.5">
                  +{sessionXp} ⚡
                </div>
              </div>
              <div className="bg-[#FFF9D6] border border-[#E6D7A8] rounded-2xl p-2.5 sm:p-3 shadow-[0_3px_0_#DDCAB3]">
                <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#8C7A5B]">
                  Best Streak
                </div>
                <div className="text-base sm:text-lg font-black text-[#E06D2B] mt-0.5">
                  {progress.bestStreak}x 🔥
                </div>
              </div>
              <div className="bg-[#FFF9D6] border border-[#E6D7A8] rounded-2xl p-2.5 sm:p-3 shadow-[0_3px_0_#DDCAB3]">
                <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#8C7A5B]">
                  Stages
                </div>
                <div className="text-base sm:text-lg font-black text-[#15803D] mt-0.5">
                  5/5 ✓
                </div>
              </div>
            </div>

            {/* CTAs (Examples 41–44, 107) */}
            <div className="flex flex-col gap-2.5">
              {activeLevel.levelId < 10 ? (
                <>
                  <button
                    onClick={() => {
                      playUiTick();
                      setIsVictoryModalOpen(false);
                      setCurrentStepIdx(0);
                      saveSelectedGardenLevel(activeLevel.levelId + 1);
                      navigate(`/puzzle?level=${activeLevel.levelId + 1}&step=0`);
                    }}
                    className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black py-3 sm:py-3.5 rounded-2xl shadow-[0_4px_0_#D97D36] transition-all cursor-pointer text-sm sm:text-base touch-manipulation"
                  >
                    CONTINUE TO WORLD {activeLevel.levelId + 1 < 10 ? '0' + (activeLevel.levelId + 1) : activeLevel.levelId + 1} →
                  </button>
                  <button
                    onClick={() => {
                      playUiTick();
                      setIsVictoryModalOpen(false);
                      saveSelectedGardenLevel(activeLevel.levelId + 1);
                      navigate('/home');
                    }}
                    className="w-full bg-[#FFF9D6] hover:bg-white active:translate-y-0.5 text-[#6E5A34] font-black py-2.5 rounded-2xl border border-[#E6D7A8] transition-all cursor-pointer text-xs sm:text-sm touch-manipulation"
                  >
                    VIEW WORLDS PATH
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      playUiTick();
                      setIsVictoryModalOpen(false);
                      saveSelectedGardenLevel(10);
                      navigate('/home');
                    }}
                    className="w-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] hover:brightness-110 active:translate-y-0.5 text-white font-black py-3 sm:py-3.5 rounded-2xl shadow-[0_4px_0_#15803D] transition-all cursor-pointer text-sm sm:text-base touch-manipulation"
                  >
                    ALL WORLDS COMPLETE 🏆
                  </button>
                  <button
                    onClick={() => {
                      playUiTick();
                      setIsVictoryModalOpen(false);
                      saveSelectedGardenLevel(10);
                      navigate('/home');
                    }}
                    className="w-full bg-[#FFF9D6] hover:bg-white active:translate-y-0.5 text-[#6E5A34] font-black py-2.5 rounded-2xl border border-[#E6D7A8] transition-all cursor-pointer text-xs sm:text-sm touch-manipulation"
                  >
                    VIEW WORLDS PATH
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Puzzle;
