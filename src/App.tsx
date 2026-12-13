import React, { useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { DynamicIsland } from './components/DynamicIsland';
import { SceneStage } from './components/canvas/SceneStage';
import { PuzzleDeck } from './components/PuzzleDeck';
import { ScrollLocker } from './components/ScrollLocker';
import { ScrollPrompt } from './components/ui/ScrollPrompt';
import { Login } from './pages/Login';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/Home';
import { Puzzle } from './pages/Puzzle';
import { Sparkles } from 'lucide-react';

/**
 * LandingView
 * Renders the 4-Beat interactive story experience on '/'
 */
const LandingView: React.FC<{ activeBeat: number; setActiveBeat: (b: number) => void }> = ({
  activeBeat,
  setActiveBeat,
}) => {
  const navigate = useNavigate();

  return (
    <>
      {/* Floating Dynamic Island */}
      <DynamicIsland
        activeBeat={activeBeat}
        onOpenLogin={() => navigate('/login')}
      />

      {/* Intelligent Scroll Locker & Rail Navigator */}
      <ScrollLocker onBeatChange={(beatIndex) => setActiveBeat(beatIndex)} />

      {/* Bouncing Neo-Clay Scroll Indicator for Hero Viewport */}
      <ScrollPrompt />

      <main
        id="scroll-container"
        className="relative z-10 h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-transparent overflow-x-clip select-none scroll-smooth will-change-transform"
        style={{
          backgroundImage: 'var(--bg-image, none)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* BEAT 1 (0vh - 100vh): Hero / Welcome */}
        <section
          id="beat-1"
          className="h-screen w-full snap-start snap-always flex items-center justify-start md:grid md:grid-cols-2 pointer-events-none px-4 sm:px-6 md:px-12 lg:px-20"
        >
          <div className="pointer-events-auto relative z-20 w-full max-w-lg p-6 sm:p-8 rounded-[48px] bg-[#FFF9D6] border-[5px] border-white shadow-[0_24px_48px_-12px_rgba(180,105,50,0.22),inset_3px_3px_6px_rgba(255,255,255,0.9),inset_-3px_-3px_6px_rgba(180,105,50,0.12)]">
            <div className="rounded-[32px] bg-[#FFFAF0] p-5 sm:p-6 border border-white shadow-inner space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF5B8] text-[#4A3B18] text-xs font-bold tracking-widest uppercase shadow-sm font-mono">
                <span className="w-2 h-2 rounded-full bg-[#FF9B54] animate-pulse" />
                Interactive Logic Engine
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#38290E] tracking-tighter leading-[1.1] drop-shadow-sm font-sans">
                Stop watching people code. Tap, drag, and build logic yourself.
              </h1>

              <p className="text-sm sm:text-base font-semibold text-[#4A3B18]/90 leading-relaxed font-sans">
                Skip passive video tutorials and terminal configuration friction. Learn control flow, memory models, and data structures through bite-sized, interactive visual puzzles designed to build genuine muscle memory.
              </p>

              {/* Proof Metric Pill */}
              <div className="rounded-[20px] bg-[#FFF5B8] p-3.5 border border-white shadow-sm flex items-center justify-between text-xs font-mono font-bold text-[#4A3B18]">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FF9B54]" />
                  Instant in-browser runtime
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF9B54] text-white text-[10px]">
                  Zero Config
                </span>
              </div>
            </div>
          </div>

          <div className="hidden md:block pointer-events-none" aria-hidden="true" />
        </section>

        {/* BEAT 2 (100vh - 200vh): The Paradigm Shift */}
        <section
          id="beat-2"
          className="h-screen w-full snap-start snap-always flex items-center justify-start md:grid md:grid-cols-2 pointer-events-none px-4 sm:px-6 md:px-12 lg:px-20"
        >
          <div className="pointer-events-auto relative z-20 w-full max-w-lg p-6 sm:p-8 rounded-[48px] bg-[#FFF9D6] border-[5px] border-white shadow-[0_24px_48px_-12px_rgba(180,105,50,0.22),inset_3px_3px_6px_rgba(255,255,255,0.9),inset_-3px_-3px_6px_rgba(180,105,50,0.12)]">
            <div className="rounded-[32px] bg-[#FFFAF0] p-5 sm:p-6 border border-white shadow-inner space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF5B8] text-[#4A3B18] text-xs font-bold tracking-widest uppercase shadow-sm font-mono">
                <span className="w-2 h-2 rounded-full bg-[#FF9B54]" />
                Active Execution
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#38290E] tracking-tighter leading-[1.1] drop-shadow-sm font-sans">
                Stop memorizing syntax. Construct mental models.
              </h2>

              <p className="text-sm sm:text-base font-semibold text-[#4A3B18]/90 leading-relaxed font-sans">
                Traditional courses teach what to type. Kodapop trains how to think. Deconstruct complex algorithmic loops through physical manipulation, visual debugging, and immediate state feedback.
              </p>

              {/* Interactive Feature Highlights */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-[20px] bg-[#FFF5B8] p-3 border border-white shadow-sm text-left">
                  <div className="text-[10px] font-mono font-bold text-[#FF9B54] uppercase">Paradigm</div>
                  <div className="text-xs sm:text-sm font-black text-[#38290E] mt-0.5">Physical Debug</div>
                  <div className="text-[10px] text-[#4A3B18]/70 mt-0.5 font-medium">Kinetic flow</div>
                </div>

                <div className="rounded-[20px] bg-[#FFF5B8] p-3 border border-white shadow-sm text-left">
                  <div className="text-[10px] font-mono font-bold text-[#FF9B54] uppercase">Feedback</div>
                  <div className="text-xs sm:text-sm font-black text-[#38290E] mt-0.5">&lt;50ms Response</div>
                  <div className="text-[10px] text-[#4A3B18]/70 mt-0.5 font-medium">Native V8/WASM</div>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:block pointer-events-none" aria-hidden="true" />
        </section>

        {/* BEAT 3: Core Pillars */}
        <section
          id="beat-3"
          className="h-screen w-full snap-start snap-always flex items-center justify-start md:grid md:grid-cols-2 pointer-events-none px-4 sm:px-6 md:px-12 lg:px-20"
        >
          <div className="pointer-events-auto relative z-20 w-full max-w-md space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF5B8] text-[#4A3B18] text-xs font-black tracking-widest uppercase mb-1 shadow-sm border border-white">
              <span className="w-2 h-2 rounded-full bg-[#FF9B54] animate-pulse" />
              Core Advantage
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#4A3B18] tracking-tight mb-2 drop-shadow-sm">
              How logic actually clicks:
            </h2>

            {/* Pillar 1 */}
            <div className="relative z-20 bg-[#FFFAF0] border-2 border-white rounded-[24px] p-5 shadow-[0_10px_24px_-6px_rgba(180,105,50,0.18),inset_2px_2px_4px_rgba(255,255,255,0.95)]">
              <h3 className="font-black text-[#4A3B18] text-base flex items-center gap-2">
                <span>👁️</span> Visual, Not Abstract
              </h3>
              <p className="text-xs sm:text-sm font-bold text-[#5A451E] mt-1 leading-snug">
                Stop imagining how code works. Watch variables and logic branches animate across your screen in real time.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="relative z-20 bg-[#FFFAF0] border-2 border-white rounded-[24px] p-5 shadow-[0_10px_24px_-6px_rgba(180,105,50,0.18),inset_2px_2px_4px_rgba(255,255,255,0.95)]">
              <h3 className="font-black text-[#4A3B18] text-base flex items-center gap-2">
                <span>⚡</span> Instant Feedback Loops
              </h3>
              <p className="text-xs sm:text-sm font-bold text-[#5A451E] mt-1 leading-snug">
                If your logic breaks, see why in under 50ms. No cryptic compiler errors or forum searching required.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="relative z-20 bg-[#FFFAF0] border-2 border-white rounded-[24px] p-5 shadow-[0_10px_24px_-6px_rgba(180,105,50,0.18),inset_2px_2px_4px_rgba(255,255,255,0.95)]">
              <h3 className="font-black text-[#4A3B18] text-base flex items-center gap-2">
                <span>🧠</span> Muscle Memory Over Videos
              </h3>
              <p className="text-xs sm:text-sm font-bold text-[#5A451E] mt-1 leading-snug">
                Watching someone else code isn&apos;t learning. Solve interactive puzzles directly and hardwire lasting intuition.
              </p>
            </div>
          </div>

          <div className="hidden md:block pointer-events-none" aria-hidden="true" />
        </section>

        {/* BEAT 4 (300vh - 400vh): Editorial Spread & Conversion Deck */}
        <PuzzleDeck
          isActive={activeBeat === 3}
          onOpenLogin={() => navigate('/login')}
        />
      </main>
    </>
  );
};

export const App: React.FC = () => {
  const [activeBeat, setActiveBeat] = useState<number>(0);
  const location = useLocation();
  const navigate = useNavigate();

  const is3D = location.pathname === '/' || location.pathname === '/landing' || location.pathname === '/login';
  const isLogin = location.pathname === '/login';

  const handleResetDemo = () => {
    localStorage.removeItem('nova_onboarded');
    localStorage.removeItem('nova_user_prefs');
    localStorage.removeItem('nova_active_track');
    localStorage.removeItem('nova_unlocked_level');
    navigate('/onboarding');
  };

  return (
    <div className="relative h-screen w-full bg-[#FFF5B8] overflow-hidden select-none">
      {/* =========================================================================
          3D WebGL Canvas:
          Mounted ONLY on '/' (Landing), '/landing', and '/login'.
          COMPLETELY UNMOUNTED on '/home', '/onboarding', and '/puzzle' for 0 GPU overhead!
          ========================================================================= */}
      {is3D && (
        <SceneStage
          isLogin={isLogin}
          className={`fixed inset-0 z-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
            isLogin ? 'hidden md:block' : 'block'
          }`}
        />
      )}

      <Routes>
        {/* Route 1: Landing Page ('/' and '/landing') */}
        <Route
          path="/"
          element={<LandingView activeBeat={activeBeat} setActiveBeat={setActiveBeat} />}
        />
        <Route
          path="/landing"
          element={<LandingView activeBeat={activeBeat} setActiveBeat={setActiveBeat} />}
        />

        {/* Route 2: Home Dashboard (Exclusively '/home') */}
        <Route
          path="/home"
          element={
            <div className="relative z-10 h-screen w-full overflow-y-auto">
              <Home
                onResetDemo={handleResetDemo}
                onNavigateLanding={() => navigate('/')}
              />
            </div>
          }
        />

        {/* Route 2: Login ('/login') */}
        <Route
          path="/login"
          element={
            <div className="relative z-10 h-screen w-full overflow-y-auto">
              <Login
                onBackToHome={() => navigate('/')}
                onNavigateOnboarding={() => navigate('/onboarding')}
                onNavigateDashboard={() => navigate('/home')}
              />
            </div>
          }
        />

        {/* Route 3: Onboarding ('/onboarding') - Canvas completely unmounted */}
        <Route
          path="/onboarding"
          element={
            <div className="relative z-10 h-screen w-full overflow-y-auto">
              <Onboarding
                onComplete={() => navigate('/home')}
                onBackToLogin={() => navigate('/login')}
              />
            </div>
          }
        />

        {/* Route 4: Interactive Puzzle Engine ('/puzzle') - Canvas completely unmounted */}
        <Route
          path="/puzzle"
          element={
            <div className="relative z-10 h-screen w-full overflow-y-auto">
              <Puzzle />
            </div>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
