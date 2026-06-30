import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Trophy,
  RotateCcw,
  Languages,
  Zap,
  Play,
  Pause,
  Sparkles,
  Target,
  Flame,
  Info
} from 'lucide-react';
import { sound } from './utils/sound';
import { Hole } from './components/Hole';
import { MalletCursor } from './components/MalletCursor';
import { GameMode, MalletType, GameStats, translations } from './types';

interface Splash {
  id: number;
  x: number;
  y: number;
  text: string;
  colorClass: string;
}

export default function App() {
  // Game Configuration & Localization
  const [lang, setLang] = useState<'ru' | 'en'>('ru');
  const t = translations[lang];

  const [muted, setMuted] = useState(false);
  const [mallet, setMallet] = useState<MalletType>('wood');
  const [mode, setMode] = useState<GameMode>(GameMode.CLASSIC);

  // Game Engine State
  const [activeHole, setActiveHole] = useState<number | null>(null);
  const [isWhacked, setIsWhacked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Statistics
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('beaver_high_score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  // Timers & Loops
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [isSwinging, setIsSwinging] = useState(false);
  const [splashes, setSplashes] = useState<Splash[]>([]);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const lastActiveTimeRef = useRef<number>(0);

  // Sync mute state with SoundManager
  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  // Handle high score updates
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('beaver_high_score', score.toString());
    }
  }, [score, highScore]);

  // Get a random hole, ensuring it's different from the current one
  const getRandomHole = (current: number | null): number => {
    const holes = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const choices = current !== null ? holes.filter((h) => h !== current) : holes;
    return choices[Math.floor(Math.random() * choices.length)];
  };

  // Start the Game
  const startGame = () => {
    sound.playClick();
    setScore(0);
    setHits(0);
    setMisses(0);
    setCombo(0);
    setMaxCombo(0);
    setIsWhacked(false);
    setIsPlaying(true);
    setSplashes([]);

    if (mode === GameMode.ARCADE) {
      setTimeRemaining(30);
    }

    // Delay first spawn slightly for player readiness
    setTimeout(() => {
      spawnBeaver();
    }, 400);
  };

  // Stop the Game
  const stopGame = () => {
    setIsPlaying(false);
    setActiveHole(null);
    setIsWhacked(false);
    if (gameLoopRef.current) clearTimeout(gameLoopRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  };

  // Spawn Beaver in a new hole
  const spawnBeaver = () => {
    setIsWhacked(false);
    const nextHole = getRandomHole(activeHole);
    setActiveHole(nextHole);
    sound.playPop();
    lastActiveTimeRef.current = Date.now();

    // Clear previous timeout
    if (gameLoopRef.current) clearTimeout(gameLoopRef.current);

    // Set 2 seconds limit (2000ms) for Classic mode as requested, or 1200ms for Arcade mode
    const delay = mode === GameMode.CLASSIC ? 2000 : 1200;

    gameLoopRef.current = setTimeout(() => {
      spawnBeaver();
    }, delay);
  };

  // Handle Whack (Successful hit)
  const handleWhack = (e: React.MouseEvent, holeId: number) => {
    if (!isPlaying || activeHole !== holeId || isWhacked) return;

    // Trigger mallet rotation
    setIsSwinging(true);
    setTimeout(() => setIsSwinging(false), 120);

    // Mark as hit
    setIsWhacked(true);
    sound.playWhack();

    // Calculate score & stats
    const currentScore = score + 1;
    setScore(currentScore);
    setHits((prev) => prev + 1);

    // Combo system
    const hitSpeed = Date.now() - lastActiveTimeRef.current;
    let comboPoints = 0;
    let newCombo = combo + 1;
    
    setCombo(newCombo);
    if (newCombo > maxCombo) {
      setMaxCombo(newCombo);
    }

    // High Score notification
    if (currentScore === highScore + 1 && highScore > 0) {
      sound.playNewRecord();
    }

    // Spawn "+1" Splash
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      let text = '+1';
      let color = 'text-yellow-400 font-bold';
      
      if (newCombo >= 5) {
        text = `+1 (x${newCombo} Combo!)`;
        color = 'text-orange-400 font-extrabold arcade-glow-yellow animate-bounce';
      } else if (hitSpeed < 450) {
        text = `+1 (${lang === 'ru' ? 'Быстро!' : 'Fast!'})`;
        color = 'text-teal-300 font-semibold';
      }

      spawnSplash(clickX, clickY, text, color);
    }

    // Clear automatic jump timer
    if (gameLoopRef.current) clearTimeout(gameLoopRef.current);

    // Keep displaying the whacked beaver for a brief second before popping in another hole
    setTimeout(() => {
      if (isPlaying) {
        spawnBeaver();
      }
    }, 280);
  };

  // Handle Miss (Clicking a hole without a beaver, or background)
  const handleMiss = (clickX?: number, clickY?: number) => {
    if (!isPlaying) return;

    setIsSwinging(true);
    setTimeout(() => setIsSwinging(false), 120);

    sound.playMiss();
    setMisses((prev) => prev + 1);
    setCombo(0); // Reset combo streak on miss

    // Spawn "Miss" Splash
    if (clickX && clickY) {
      spawnSplash(
        clickX,
        clickY,
        t.missText,
        'text-red-400 font-medium opacity-80'
      );
    }
  };

  // Board background click handler (triggers miss if clicked outside active beaver)
  const handleBoardBgClick = (e: React.MouseEvent) => {
    if (!isPlaying) return;
    
    // Ensure we aren't clicking on a hole by checking target ID/classes
    const target = e.target as HTMLElement;
    if (
      target.closest('.relative') && 
      (target.closest('[id^="hole-"]') || target.tagName === 'svg')
    ) {
      return; // Handled by Hole components
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      handleMiss(clickX, clickY);
    }
  };

  // Helper to spawn a text splash
  const spawnSplash = (x: number, y: number, text: string, colorClass: string) => {
    const id = Date.now() + Math.random();
    setSplashes((prev) => [...prev, { id, x, y, text, colorClass }]);
    setTimeout(() => {
      setSplashes((prev) => prev.filter((s) => s.id !== id));
    }, 700);
  };

  // Arcade Mode timer countdown
  useEffect(() => {
    if (isPlaying && mode === GameMode.ARCADE) {
      countdownRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopGame();
            sound.playNewRecord(); // Play final fanfare
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [isPlaying, mode]);

  // Reset High Score
  const resetHighScore = () => {
    sound.playClick();
    if (window.confirm(lang === 'ru' ? 'Вы уверены, что хотите сбросить рекорд?' : 'Are you sure you want to reset your high score?')) {
      setHighScore(0);
      localStorage.removeItem('beaver_high_score');
    }
  };

  // Toggle language
  const toggleLanguage = () => {
    sound.playClick();
    setLang((prev) => (prev === 'ru' ? 'en' : 'ru'));
  };

  // Calculate Accuracy
  const totalAttempts = hits + misses;
  const accuracy = totalAttempts > 0 ? Math.round((hits / totalAttempts) * 100) : 100;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-between p-4 md:p-6 font-sans relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      
      {/* Dynamic forest/grassland particles in background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/20 via-stone-950 to-stone-950 opacity-100 z-0 pointer-events-none" />
      
      {/* Grid Pattern Background lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#022c22_1px,transparent_1px),linear-gradient(to_bottom,#022c22_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 z-0 pointer-events-none" />

      {/* Top Navigation / Controls */}
      <header className="w-full max-w-4xl flex items-center justify-between z-10 border-b border-stone-800/60 pb-3 mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-stone-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              {t.title}
            </h1>
            <p className="text-xs text-stone-400 hidden sm:block">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="p-2 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors text-stone-300 flex items-center space-x-1 text-xs cursor-pointer"
            title="Switch Language"
          >
            <Languages className="w-4 h-4" />
            <span className="font-semibold uppercase">{lang}</span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            onClick={() => {
              setMuted(!muted);
              if (muted) sound.playClick();
            }}
            className="p-2 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors text-stone-300 cursor-pointer"
            title={t.soundToggle}
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* Main Container: Score, Game Board, Side controls */}
      <main className="w-full max-w-4xl flex flex-col md:flex-row gap-6 items-center justify-center z-10 my-auto">
        
        {/* LEFT COLUMN / SIDEBAR: Configuration, Tools, Settings */}
        <div className="w-full md:w-72 flex flex-col space-y-4 shrink-0">
          
          {/* Mode Selector */}
          <div className="bg-stone-900/90 border border-stone-800/80 rounded-2xl p-4 shadow-xl">
            <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-emerald-500" />
              {t.modeSelect}
            </h2>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={() => {
                  sound.playClick();
                  setMode(GameMode.CLASSIC);
                  if (isPlaying) stopGame();
                }}
                className={`py-2 px-3 rounded-xl font-medium text-xs border transition-all cursor-pointer ${
                  mode === GameMode.CLASSIC
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-900/10'
                    : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-300'
                }`}
              >
                {t.classicMode}
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setMode(GameMode.ARCADE);
                  if (isPlaying) stopGame();
                }}
                className={`py-2 px-3 rounded-xl font-medium text-xs border transition-all cursor-pointer ${
                  mode === GameMode.ARCADE
                    ? 'bg-amber-500/10 border-amber-500 text-amber-400 shadow-md shadow-amber-900/10'
                    : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-300'
                }`}
              >
                {t.arcadeMode}
              </button>
            </div>
            <p className="text-xs text-stone-400 bg-stone-950/60 p-2.5 rounded-lg border border-stone-950">
              {mode === GameMode.CLASSIC ? t.classicDesc : t.arcadeDesc}
            </p>
          </div>

          {/* Hammer/Mallet Selector */}
          <div className="bg-stone-900/90 border border-stone-800/80 rounded-2xl p-4 shadow-xl">
            <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              {t.malletSelect}
            </h2>
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => {
                  sound.playClick();
                  setMallet('wood');
                }}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  mallet === 'wood'
                    ? 'bg-stone-850 border-amber-600 text-amber-400 font-medium'
                    : 'bg-stone-950 border-stone-800 text-stone-400 hover:bg-stone-850'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded bg-amber-900/30 flex items-center justify-center border border-amber-800/50">
                    🪵
                  </div>
                  <span>{t.malletClassic}</span>
                </div>
                {mallet === 'wood' && <div className="w-2 h-2 rounded-full bg-amber-500" />}
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setMallet('squeaky');
                }}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  mallet === 'squeaky'
                    ? 'bg-stone-850 border-red-500 text-red-400 font-medium'
                    : 'bg-stone-950 border-stone-800 text-stone-400 hover:bg-stone-850'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded bg-red-950/30 flex items-center justify-center border border-red-900/50">
                    🎈
                  </div>
                  <span>{t.malletSqueaky}</span>
                </div>
                {mallet === 'squeaky' && <div className="w-2 h-2 rounded-full bg-red-500" />}
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setMallet('gold');
                }}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  mallet === 'gold'
                    ? 'bg-stone-850 border-yellow-500 text-yellow-400 font-medium'
                    : 'bg-stone-950 border-stone-800 text-stone-400 hover:bg-stone-850'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded bg-yellow-950/30 flex items-center justify-center border border-yellow-900/50">
                    👑
                  </div>
                  <span>{t.malletGold}</span>
                </div>
                {mallet === 'gold' && <div className="w-2 h-2 rounded-full bg-yellow-400" />}
              </button>
            </div>
          </div>

          {/* Quick Stats Panel */}
          <div className="bg-stone-900/90 border border-stone-800/80 rounded-2xl p-4 shadow-xl hidden sm:block">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-stone-950/80 p-2.5 rounded-xl border border-stone-800/50">
                <div className="text-[10px] text-stone-500 uppercase tracking-wider mb-1">{t.accuracy}</div>
                <div className="text-sm font-bold font-mono text-emerald-400">{accuracy}%</div>
              </div>
              <div className="bg-stone-950/80 p-2.5 rounded-xl border border-stone-800/50">
                <div className="text-[10px] text-stone-500 uppercase tracking-wider mb-1 flex justify-center items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500 animate-pulse" />
                  <span>Max Combo</span>
                </div>
                <div className="text-sm font-bold font-mono text-orange-400">{maxCombo}</div>
              </div>
            </div>
          </div>

        </div>

        {/* MIDDLE COLUMN: The Interactive Game Arcade Console */}
        <div className="flex-1 flex flex-col items-center">
          
          {/* Main Board Cabinet */}
          <div className="relative w-full bg-gradient-to-b from-stone-900 to-stone-950 border-2 border-stone-800 rounded-3xl p-4 md:p-6 shadow-2xl flex flex-col items-center">
            
            {/* Top Cabinet Border / Wood Trim effect */}
            <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-amber-700 to-amber-900 rounded-t-2xl border-b border-stone-950" />

            {/* HEADER DISPLAY SYSTEM */}
            <div className="w-full flex items-center justify-between mt-2 mb-6 bg-stone-950 rounded-2xl p-3 border border-stone-800 shadow-inner z-10">
              
              {/* High Score / Best */}
              <div className="flex items-center space-x-2 px-1">
                <div className="p-1.5 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 tracking-wider uppercase font-semibold leading-none">{t.highScore}</div>
                  <div className="text-base font-bold font-mono text-yellow-400 leading-none mt-1">{highScore}</div>
                </div>
              </div>

              {/* Countdown timer for arcade mode */}
              {mode === GameMode.ARCADE && (
                <div className="flex items-center space-x-2 px-2 bg-stone-900 rounded-xl border border-stone-800 py-1">
                  <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">{t.timeRemaining}:</div>
                  <span className={`text-base font-bold font-mono ${timeRemaining <= 10 ? 'text-red-500 animate-pulse' : 'text-stone-200'}`}>
                    {timeRemaining}s
                  </span>
                </div>
              )}

              {/* CURRENT SCORE DISPLAY (MANDATORY: TOP RIGHT CORNER IN HEADER DISPLAY) */}
              <div className="text-right px-1">
                <div className="text-[10px] text-emerald-400 tracking-wider uppercase font-semibold leading-none">{t.score}</div>
                <div className="text-2xl font-bold font-mono text-emerald-300 arcade-glow leading-none mt-1">
                  {score}
                </div>
              </div>

            </div>

            {/* 3x3 PLAY GRID CONTAINER */}
            <div
              ref={containerRef}
              onClick={handleBoardBgClick}
              className={`relative w-full grid grid-cols-3 gap-3 bg-stone-950/80 border border-stone-850 rounded-2xl p-4 shadow-inner overflow-hidden select-none mb-6 z-20 min-h-[340px] md:min-h-[420px] place-items-center`}
              style={{ cursor: isPlaying ? 'none' : 'default' }}
            >
              {/* Mallet Cursor Follower (Self-contained, handles bounds automatically) */}
              {isPlaying && (
                <MalletCursor
                  containerRef={containerRef}
                  isSwinging={isSwinging}
                  malletType={mallet}
                />
              )}

              {/* Active Click Splashes (Hits & Misses) */}
              <AnimatePresence>
                {splashes.map((s) => (
                  <motion.div
                    key={s.id}
                    initial={{ scale: 0.4, opacity: 0, y: 10 }}
                    animate={{ scale: [1, 1.2, 1], opacity: [1, 1, 0], y: -50 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className={`absolute pointer-events-none text-base md:text-lg z-40 select-none ${s.colorClass}`}
                    style={{ left: s.x - 20, top: s.y - 15 }}
                  >
                    {s.text}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* The 3x3 Holes Grid */}
              {Array.from({ length: 9 }).map((_, index) => (
                <Hole
                  key={index}
                  id={index}
                  isActive={activeHole === index}
                  isWhacked={activeHole === index && isWhacked}
                  onWhack={(e) => handleWhack(e, index)}
                  onMiss={() => handleMiss()}
                  isPlaying={isPlaying}
                />
              ))}

              {/* START / RETRY OVERLAYS */}
              {!isPlaying && (
                <div className="absolute inset-0 bg-stone-950/90 rounded-2xl flex flex-col items-center justify-center p-6 text-center z-30 animate-fade-in backdrop-blur-xs">
                  
                  {score > 0 && mode === GameMode.ARCADE && timeRemaining === 0 ? (
                    // Game Over Screen
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="space-y-4"
                    >
                      <h3 className="text-2xl font-black font-display text-red-500 arcade-glow-red tracking-tight">
                        {t.gameOver}
                      </h3>
                      
                      <div className="bg-stone-900 border border-stone-800 p-4 rounded-2xl max-w-xs mx-auto space-y-2">
                        <div className="flex justify-between items-center border-b border-stone-800 pb-1.5 text-xs text-stone-400">
                          <span>{t.score}:</span>
                          <span className="font-bold text-base text-emerald-400 font-mono">{score}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs text-stone-400">
                          <span>{t.accuracy}:</span>
                          <span className="font-bold text-stone-200 font-mono">{accuracy}%</span>
                        </div>
                        {score === highScore && score > 0 && (
                          <div className="text-[10px] text-yellow-400 bg-yellow-500/10 rounded-md py-1 font-bold flex items-center justify-center gap-1">
                            <Trophy className="w-3 h-3" />
                            <span>{t.newRecord}</span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={startGame}
                        className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-stone-950 font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all text-sm cursor-pointer inline-flex items-center space-x-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{t.playAgain}</span>
                      </button>
                    </motion.div>
                  ) : (
                    // Initial Welcome Screen
                    <div className="space-y-4 max-w-xs">
                      <div className="w-16 h-16 mx-auto bg-emerald-500/10 rounded-2xl border border-emerald-500/20 flex items-center justify-center text-3xl">
                        🦫
                      </div>
                      <p className="text-sm text-stone-300 font-medium leading-relaxed">
                        {t.instructionText}
                      </p>
                      
                      <button
                        onClick={startGame}
                        className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-stone-950 font-extrabold tracking-wide rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all text-sm cursor-pointer flex items-center justify-center space-x-2"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span className="uppercase">{lang === 'ru' ? 'ИГРАТЬ!' : 'START GAME!'}</span>
                      </button>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* ACTION PANEL BAR */}
            <div className="w-full flex items-center justify-between">
              {/* Play/Stop Controls */}
              {isPlaying ? (
                <button
                  onClick={stopGame}
                  className="py-2.5 px-5 bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 hover:border-red-500 text-red-400 font-semibold rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-1.5"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Стоп' : 'Stop'}</span>
                </button>
              ) : (
                <button
                  onClick={startGame}
                  className="py-2.5 px-5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 font-semibold rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'ru' ? 'Старт' : 'Start'}</span>
                </button>
              )}

              {/* Streak Combo Counter */}
              {isPlaying && combo > 0 && (
                <div className="flex items-center space-x-1.5 bg-orange-500/10 border border-orange-500/30 rounded-xl px-3 py-1.5 animate-pulse">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                  <span className="text-xs font-bold text-orange-400 font-mono">
                    Combo {combo}x
                  </span>
                </div>
              )}

              {/* Reset Record Button */}
              <button
                onClick={resetHighScore}
                className="text-[10px] text-stone-500 hover:text-red-400 transition-colors flex items-center space-x-1"
                title={t.resetBtn}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{lang === 'ru' ? 'Сбросить' : 'Reset Best'}</span>
              </button>
            </div>

          </div>

          {/* Bottom Footnote / Instructions */}
          <div className="flex items-center space-x-2 mt-4 text-xs text-stone-500 bg-stone-900/40 px-4 py-2 rounded-full border border-stone-850/30">
            <Info className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <p className="leading-none text-[11px] font-medium text-stone-400">
              {lang === 'ru' 
                ? 'Для удара используйте клик мыши на ПК или тач на мобильном устройстве.'
                : 'Use mouse click on PC or tap on mobile devices to hit the beaver.'}
            </p>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="w-full text-center text-[10px] text-stone-600 border-t border-stone-900/60 pt-4 mt-6">
        <p>&copy; {new Date().getFullYear()} Beaver Whacker Arcade. Built for Google AI Studio.</p>
      </footer>
    </div>
  );
}
