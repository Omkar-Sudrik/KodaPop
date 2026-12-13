import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, UserPlus, UserCheck } from 'lucide-react';
import { playUiTick } from '../utils/soundEngine';
import { loadProgress } from '../utils/progressionStore';
import { KodapopWordmark } from '../components/ui/KodapopWordmark';

interface LoginProps {
  onBackToHome: () => void;
  onNavigateOnboarding: () => void;
  onNavigateDashboard: () => void;
}

export const Login: React.FC<LoginProps> = ({
  onBackToHome,
  onNavigateOnboarding,
  onNavigateDashboard,
}) => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const ensureAuthSession = () => {
    try {
      localStorage.setItem('nova_auth_token', 'nova_session_active');
      const existingUser = localStorage.getItem('nova_user');
      if (!existingUser || /^(returning\s*agent|operative)$/i.test(existingUser.trim())) {
        localStorage.setItem('nova_user', 'You');
      }
      loadProgress();
    } catch {
      // Safe fallback when storage is unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      playUiTick();
      ensureAuthSession();
      setIsSubmitted(true);
    }
  };

  const handleSimulateNewUser = () => {
    playUiTick();
    try {
      localStorage.removeItem('nova_onboarded');
      localStorage.removeItem('nova_active_track');
      ensureAuthSession();
    } catch {
      // Ignore storage error
    }
    onNavigateOnboarding();
  };

  const handleSimulateReturningUser = () => {
    playUiTick();
    try {
      ensureAuthSession();
      localStorage.setItem('nova_onboarded', 'true');
      if (!localStorage.getItem('nova_active_track')) {
        localStorage.setItem('nova_active_track', 'Python');
      }
    } catch {
      // Ignore storage error
    }
    onNavigateDashboard();
  };

  // Dismiss tooltip on outside click/tap
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setIsTooltipOpen(false);
      }
    };

    if (isTooltipOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isTooltipOpen]);

  return (
    <div className="relative min-h-screen w-full flex flex-col md:flex-row bg-[#FFF5B8] md:bg-transparent overflow-y-auto selection:bg-[#FF9B54] selection:text-white">
      {/* Top Left Back Navigation Pill: Subtle, Interactive Neo-Clay Back Button */}
      <div className="fixed top-5 left-5 z-50">
        <button
          onClick={() => {
            playUiTick();
            onBackToHome();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF5B8]/90 hover:bg-white text-[#4A3B18] text-xs font-mono font-bold tracking-wider uppercase border border-white/80 shadow-[0_10px_20px_-4px_rgba(180,105,50,0.2),inset_2px_2px_4px_rgba(255,255,255,0.8)] active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FF9B54]" />
          <span>← Back</span>
        </button>
      </div>

      {/* Desktop Left 50%: Transparent Window into 3D Stage (Mascot with laptop at x: -2.8, camera at [0,0,7]) */}
      <div className="hidden md:flex md:w-1/2 min-h-screen pointer-events-none items-end p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="pointer-events-auto bg-[#FFF5B8]/60 backdrop-blur-md px-5 py-3 rounded-full border border-white/80 shadow-sm flex items-center gap-2.5 text-xs font-mono font-bold text-[#4A3B18]"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF9B54] animate-pulse" />
          <span>Kodapop Studio • Python Runtime Active</span>
        </motion.div>
      </div>

      {/* Right 50% (Desktop) / Full 100% (Mobile): Centered Frosted Neo-Clay Auth Card */}
      <div className="w-full md:w-1/2 min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-12 z-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
          className="w-full max-w-md mx-auto p-8 bg-[#FFF5B8]/80 backdrop-blur-2xl border border-white/80 rounded-[42px] shadow-[0_24px_48px_-12px_rgba(180,105,50,0.22),inset_3px_3px_6px_rgba(255,255,255,0.9)] my-12"
        >
          {isSubmitted ? (
            /* =========================================================================
               STATE B: Instant Confirmation View ("Check Your Inbox")
               ========================================================================= */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              className="rounded-[32px] bg-white/60 backdrop-blur-md p-6 sm:p-7 border border-white text-center space-y-4 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.8),0_12px_24px_-6px_rgba(180,105,50,0.15)] my-2"
            >
              {/* Interactive mail badge */}
              <div className="w-14 h-14 rounded-2xl bg-[#FFF5B8] border border-white text-2xl flex items-center justify-center mx-auto shadow-inner select-none">
                ✉️
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-[#4A3B18] tracking-tight">
                  Check your inbox!
                </h2>
                <p className="text-sm font-bold text-[#5A451E] leading-relaxed">
                  We sent a one-tap sign-in link to{' '}
                  <span className="text-[#FF9B54] font-mono break-all">{email}</span>. Click the link inside to start solving puzzles.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#FF9B54] underline hover:text-[#e07f30] cursor-pointer pt-1"
                >
                  Wrong email? Try again
                </button>
              </div>

              {/* Temporary Frontend Testing Triggers */}
              <div className="pt-4 border-t border-white/60 mt-4 space-y-2">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A451E]/70 text-center">
                  ⚡ Dev Flow Simulator
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateNewUser}
                    className="w-full bg-[#FFF0DB] hover:bg-white text-[#38290E] font-mono font-bold text-xs py-3 px-3.5 rounded-[18px] border-2 border-[#FF9B54]/50 shadow-[0_4px_0_#D97D36] transition-all cursor-pointer text-center active:translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4 text-[#FF9B54]" />
                    <span>Simulate New User Login →</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateReturningUser}
                    className="w-full bg-[#38290E] hover:bg-[#4A3B18] text-white font-mono font-bold text-xs py-3 px-3.5 rounded-[18px] shadow-[0_4px_0_#1E1504] transition-all cursor-pointer text-center active:translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4 text-[#FF9B54]" />
                    <span>Simulate Returning User →</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* =========================================================================
               STATE A: Default Sign-In View
               ========================================================================= */
            <>
              {/* Header */}
              <div className="text-left">
                <h1 className="text-3xl font-black text-[#4A3B18] tracking-tight mb-1">
                  Welcome to <KodapopWordmark />
                </h1>
                <p className="text-sm font-bold text-[#5A451E] mb-6">
                  The visual way to master programming logic.
                </p>
              </div>

              {/* One-Tap Social Buttons */}
              <div className="space-y-0">
                {/* Google Button (Primary Social) */}
                <button
                  onClick={handleSimulateReturningUser}
                  type="button"
                  className="w-full bg-[#FFFAF0] hover:bg-white active:translate-y-0.5 text-[#4A3B18] font-bold py-3.5 rounded-[20px] border border-white shadow-[0_6px_0_#DDCAB3,0_10px_20px_-4px_rgba(180,105,50,0.15)] transition-all mb-3.5 flex items-center justify-center gap-3 cursor-pointer"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* GitHub Button */}
                <button
                  onClick={handleSimulateNewUser}
                  type="button"
                  className="w-full bg-[#38290E] hover:bg-[#4A3B18] active:translate-y-0.5 text-white font-bold py-3.5 rounded-[20px] shadow-[0_6px_0_#1E1504,0_10px_20px_-4px_rgba(30,21,4,0.3)] transition-all mb-6 flex items-center justify-center gap-3 cursor-pointer"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>Continue with GitHub</span>
                </button>
              </div>

              {/* Plain-English Divider + Interactive '?' Explainer */}
              <div className="relative flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-[#DDCAB3]/70" />
                <div className="relative inline-flex items-center gap-1.5 px-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#5A451E]/75">
                    or sign in with email
                  </span>

                  {/* Question Mark Popover Trigger */}
                  <div ref={tooltipRef} className="relative inline-block">
                    <button
                      type="button"
                      onClick={() => setIsTooltipOpen((prev) => !prev)}
                      onMouseEnter={() => setIsTooltipOpen(true)}
                      onMouseLeave={() => setIsTooltipOpen(false)}
                      aria-label="How email sign in works"
                      className="w-5 h-5 rounded-full bg-[#E8DCB5] hover:bg-[#ded1a4] text-[#4A3B18] text-xs font-black flex items-center justify-center cursor-pointer border border-white/80 shadow-sm active:scale-95 transition-all select-none"
                    >
                      ?
                    </button>

                    {/* Interactive Popover Dialogue */}
                    <AnimatePresence>
                      {isTooltipOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.95 }}
                          transition={{ duration: 0.18 }}
                          className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 w-64 p-3.5 rounded-[22px] bg-[#FFF5B8]/95 backdrop-blur-2xl border border-white/90 shadow-[0_16px_32px_-8px_rgba(180,105,50,0.35),inset_2px_2px_4px_rgba(255,255,255,0.9)] text-left z-50 pointer-events-auto"
                        >
                          <div className="text-xs font-black text-[#4A3B18] flex items-center gap-1.5 mb-1">
                            <span>✨</span>
                            <span>No password needed!</span>
                          </div>
                          <p className="text-[11px] font-bold text-[#5A451E] leading-relaxed">
                            Enter your email and we’ll send you a one-tap sign-in link. Just click it in your inbox to jump straight in—no passwords to remember or reset.
                          </p>
                          {/* Downward triangle indicator */}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-[#FFF5B8]/95" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                <div className="flex-1 h-px bg-[#DDCAB3]/70" />
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit}>
                <div className="space-y-1 text-left mb-1">
                  <input
                    id="email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#F0E5AF]/40 border-2 border-[#DDCAB3] focus:border-[#FF9B54] text-[#4A3B18] placeholder-[#A89F8D] px-5 py-3.5 rounded-[20px] outline-none shadow-inner mb-4 transition-colors font-medium text-sm"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-[#FF9B54] hover:bg-[#FF8833] active:translate-y-0.5 text-[#38290E] font-black text-lg py-3.5 rounded-[20px] shadow-[0_6px_0_#D97D36,0_10px_20px_-4px_rgba(217,125,54,0.3)] transition-all mb-4 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Send Login Link</span>
                </button>
              </form>

              {/* Footer */}
              <p className="text-xs font-bold text-[#5A451E] text-center mb-3">
                New here? Entering your email automatically creates your account.
              </p>

              {/* Dev Simulator Trigger Pills directly in State A */}
              <div className="pt-3 border-t border-[#DDCAB3]/60 flex items-center justify-center gap-2 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={handleSimulateNewUser}
                  className="px-2.5 py-1 rounded-full bg-white/60 hover:bg-white text-[#4A3B18] font-bold border border-white cursor-pointer active:scale-95 transition-all"
                >
                  ⚡ Test: New User
                </button>
                <button
                  type="button"
                  onClick={handleSimulateReturningUser}
                  className="px-2.5 py-1 rounded-full bg-[#38290E] hover:bg-[#4A3B18] text-white font-bold cursor-pointer active:scale-95 transition-all"
                >
                  ⚡ Test: Returning
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
