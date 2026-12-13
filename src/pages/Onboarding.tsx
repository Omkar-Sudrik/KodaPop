import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { playUiTick, playError } from '../utils/soundEngine';
import { saveDifficultyPreference, LOGIC_TRACKS } from '../utils/progressionStore';

interface OnboardingProps {
  onComplete: () => void;
  onBackToLogin: () => void;
}

interface UserPreferences {
  experience: string;
  track: string;
  dailyGoal: string;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onBackToLogin }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>({
    experience: 'Total Beginner',
    track: '',
    dailyGoal: '7 mins / day',
  });

  const handleNext = () => {
    if (currentStep === 2 && preferences.track !== 'Python') {
      playError();
      setComingSoonNotice(
        'Select Python to continue — JavaScript, Solidity, and SQL tracks are coming soon!'
      );
      return;
    }

    playUiTick();
    setComingSoonNotice(null);

    if (currentStep < 3) {
      setCurrentStep((prev) => prev + 1);
    } else {
      const normalizedDiff = saveDifficultyPreference(preferences.experience);
      const confirmedTrack = 'Python';
      try {
        localStorage.setItem(
          'nova_user_prefs',
          JSON.stringify({ ...preferences, track: confirmedTrack, experience: normalizedDiff })
        );
        localStorage.setItem('nova_active_track', confirmedTrack);
        localStorage.setItem('nova_onboarded', 'true');
        if (!localStorage.getItem('nova_auth_token')) {
          localStorage.setItem('nova_auth_token', 'nova_session_active');
        }
        const existingUser = localStorage.getItem('nova_user');
        if (!existingUser || /^(returning\s*agent|operative)$/i.test(existingUser.trim())) {
          localStorage.setItem('nova_user', 'You');
        }
      } catch {
        // Ignore storage error
      }
      onComplete();
    }
  };

  const handlePrev = () => {
    playUiTick();
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else {
      onBackToLogin();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FFF5B8] flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none relative overflow-y-auto">
      {/* Top Header with Back Button & Segmented Progress Bar */}
      <header className="w-full max-w-lg mx-auto flex items-center justify-between gap-4 pt-2 pb-6">
        <button
          onClick={handlePrev}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF5B8] hover:bg-white text-[#4A3B18] text-xs font-mono font-bold tracking-wider uppercase border border-white/80 shadow-[0_6px_14px_-3px_rgba(180,105,50,0.2),inset_2px_2px_4px_rgba(255,255,255,0.8)] active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FF9B54]" />
          <span>Back</span>
        </button>

        {/* 3-Pill Segmented Progress Bar */}
        <div className="flex items-center gap-2 flex-1 max-w-[200px] justify-center">
          {[1, 2, 3].map((step) => {
            const isCompleted = currentStep > step;
            const isCurrent = currentStep === step;
            return (
              <div
                key={step}
                className="relative h-2.5 flex-1 rounded-full overflow-hidden bg-white/60 border border-white shadow-inner"
              >
                <motion.div
                  initial={false}
                  animate={{
                    width: isCompleted || isCurrent ? '100%' : '0%',
                    backgroundColor: isCompleted || isCurrent ? '#FF9B54' : 'transparent',
                  }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="h-full rounded-full"
                />
              </div>
            );
          })}
        </div>

        {/* Step Counter Indicator */}
        <div className="px-3 py-1 rounded-full bg-white/50 border border-white text-xs font-mono font-bold text-[#5A451E] shadow-sm">
          {currentStep} / 3
        </div>
      </header>

      {/* Main Neo-Clay Quiz Card */}
      <main className="w-full max-w-lg mx-auto my-auto py-4">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          className="w-full p-6 sm:p-8 rounded-[42px] bg-[#FFF5B8]/85 backdrop-blur-2xl border border-white/80 shadow-[0_24px_48px_-12px_rgba(180,105,50,0.22),inset_3px_3px_6px_rgba(255,255,255,0.9)]"
        >
          {/* STEP 1: Experience Level */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9B54]">
                  Step 01 // Baseline
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#4A3B18] tracking-tight mt-1">
                  Where are you starting from?
                </h1>
                <p className="text-sm font-bold text-[#5A451E] mt-1">
                  We adapt puzzle complexity to your current intuition.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: 'Total Beginner',
                    title: '🌱 Total Beginner',
                    desc: "I've never written code before",
                  },
                  {
                    id: 'Vibe Coder',
                    title: '✨ Vibe Coder',
                    desc: 'I build with AI, now I want to learn the logic',
                  },
                  {
                    id: 'Know the Basics',
                    title: '⚡ Know the Basics',
                    desc: 'I understand variables and loops',
                  },
                ].map((option) => {
                  const isSelected = preferences.experience === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        playUiTick();
                        setPreferences({ ...preferences, experience: option.id });
                      }}
                      className={`w-full p-4 rounded-[24px] text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#FFF0DB] border-2 border-[#FF9B54] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.25)] translate-y-0.5'
                          : 'bg-[#FFFAF0] hover:bg-white border-2 border-white shadow-[0_6px_0_#DDCAB3] active:translate-y-0.5'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-black text-base text-[#38290E]">
                          {option.title}
                        </div>
                        <div className="text-xs font-bold text-[#5A451E]/80">
                          {option.desc}
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-[#FF9B54] border-[#FF9B54] text-white shadow-sm'
                            : 'bg-white/80 border-[#DDCAB3] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-4 rounded-[22px] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2 mt-4"
              >
                <span>Continue</span>
                <ArrowRight className="w-5 h-5 text-[#38290E]" />
              </button>
            </div>
          )}

          {/* STEP 2: Language Track Selection */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9B54]">
                  Step 02 // Language Focus
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#4A3B18] tracking-tight mt-1">
                  Pick your first logic track:
                </h1>
                <p className="text-sm font-bold text-[#5A451E] mt-1">
                  You can freely switch or unlock more tracks at any time.
                </p>
              </div>

              {/* 2x2 grid on desktop, stacked on mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LOGIC_TRACKS.map((track) => {
                  const isComingSoon = track.status === 'coming_soon';
                  const isSelected = !isComingSoon && preferences.track === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        if (isComingSoon) {
                          playError();
                          setComingSoonNotice(
                            `${track.name} is coming soon! Start with Python first to build your core logic muscle memory—your progress carries over.`
                          );
                          return;
                        }
                        playUiTick();
                        setComingSoonNotice(null);
                        setPreferences({ ...preferences, track: track.id });
                      }}
                      className={`p-4 rounded-[24px] text-left transition-all flex flex-col justify-between ${
                        isComingSoon
                          ? 'bg-[#F5F2EB] border-2 border-stone-200/80 opacity-75 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#FFF0DB] border-2 border-[#FF9B54] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.25)] translate-y-0.5 cursor-pointer'
                          : 'bg-[#FFFAF0] hover:bg-white border-2 border-white shadow-[0_6px_0_#DDCAB3] active:translate-y-0.5 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{track.icon}</span>
                        {isComingSoon ? (
                          <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[9px] font-black uppercase tracking-wider font-mono">
                            COMING SOON
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase tracking-wider font-mono">
                              ACTIVE
                            </span>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? 'bg-[#FF9B54] border-[#FF9B54] text-white shadow-sm'
                                  : 'bg-white/80 border-[#DDCAB3] text-transparent'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-black text-base text-[#38290E]">
                          {track.name}
                        </div>
                        <div className="text-xs font-bold text-[#5A451E]/75 leading-tight mt-0.5">
                          {track.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {comingSoonNotice && (
                <div className="p-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-orange-300 text-xs font-bold text-[#4A3B18] shadow-sm">
                  {comingSoonNotice}
                </div>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-4 rounded-[22px] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2 mt-4"
              >
                <span>Continue</span>
                <ArrowRight className="w-5 h-5 text-[#38290E]" />
              </button>
            </div>
          )}

          {/* STEP 3: Daily Goal & Confirmation */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9B54]">
                  Step 03 // Daily Pace
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#4A3B18] tracking-tight mt-1">
                  Pick your daily puzzle pace:
                </h1>
                <p className="text-sm font-bold text-[#5A451E] mt-1">
                  Small, consistent daily habits build lifelong muscle memory.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: '3 mins / day',
                    title: '☕ 3 mins / day',
                    desc: 'Quick coffee-break puzzle',
                  },
                  {
                    id: '7 mins / day',
                    title: '🔥 7 mins / day',
                    desc: 'Steady daily habit',
                  },
                  {
                    id: '15 mins / day',
                    title: '🚀 15 mins / day',
                    desc: 'Deep logic builder',
                  },
                ].map((pace) => {
                  const isSelected = preferences.dailyGoal === pace.id;
                  return (
                    <button
                      key={pace.id}
                      type="button"
                      onClick={() => {
                        playUiTick();
                        setPreferences({ ...preferences, dailyGoal: pace.id });
                      }}
                      className={`w-full p-4 rounded-[24px] text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#FFF0DB] border-2 border-[#FF9B54] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.25)] translate-y-0.5'
                          : 'bg-[#FFFAF0] hover:bg-white border-2 border-white shadow-[0_6px_0_#DDCAB3] active:translate-y-0.5'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-black text-base text-[#38290E]">
                          {pace.title}
                        </div>
                        <div className="text-xs font-bold text-[#5A451E]/80">
                          {pace.desc}
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-[#FF9B54] border-[#FF9B54] text-white shadow-sm'
                            : 'bg-white/80 border-[#DDCAB3] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Completion Action CTA */}
              <button
                type="button"
                onClick={handleNext}
                className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-4 rounded-[22px] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2 mt-4"
              >
                <Sparkles className="w-5 h-5 text-[#38290E]" />
                <span>Build My Track →</span>
              </button>
            </div>
          )}
        </motion.div>
      </main>

      {/* Footer reassurance */}
      <footer className="text-center py-4 text-xs font-mono font-bold text-[#5A451E]/70">
        Kodapop • Interactive Logic Architecture • Client-side Sandbox
      </footer>
    </div>
  );
};

export default Onboarding;
