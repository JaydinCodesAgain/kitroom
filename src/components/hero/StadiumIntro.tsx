import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { stadiumAudio } from '../../utils/stadiumAudio';

export type IntroPhase = 'ready' | 'tunnel' | 'pitch' | 'floodlights' | 'lock' | 'boom' | 'complete';

interface StadiumIntroProps {
  phase: IntroPhase;
  onPhaseChange: (next: IntroPhase) => void;
  clubColor: string;
  kitImageUrl?: string;
  kitName?: string;
  clubName?: string;
}

const TOTAL_DURATION_MS = 10000;

const BEATS: { id: Exclude<IntroPhase, 'ready' | 'complete'>; label: string }[] = [
  { id: 'tunnel', label: '01 TUNNEL' },
  { id: 'pitch', label: '02 PITCH' },
  { id: 'floodlights', label: '03 FLOODLIGHTS' },
  { id: 'lock', label: '04 SPOTLIGHT' },
  { id: 'boom', label: '05 THE KIT' },
];

/**
 * Real Cinema Video + Real Multi-Layered Stadium Audio 10-Second Walkout.
 * - Uses genuine hardware-decoded 720p night stadium video (`stadium-walkout.mp4`)
 * - Synchronized real audio (tunnel reverb, muffled->open 70k crowd roar, footsteps,
 *   4 metal-halide floodlight breaker clacks, tension riser, and BOOM sub-impact).
 */
export function StadiumIntro({
  phase,
  onPhaseChange,
  clubColor,
  kitImageUrl,
  kitName,
  clubName,
}: StadiumIntroProps) {
  const [litTowers, setLitTowers] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const mutedRef = useRef(muted);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const isPlaying = phase !== 'ready' && phase !== 'complete';
  const isOverlayOpen = phase !== 'complete';

  // Ensure background cinema video runs cleanly
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isOverlayOpen) {
      vid.play().catch(() => {
        /* ignore autoplay reject */
      });
    } else {
      vid.pause();
    }
  }, [isOverlayOpen, phase]);

  // Master 10-second timeline + synchronized audio playback
  useEffect(() => {
    if (!isPlaying) {
      stadiumAudio.stop();
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      onPhaseChangeRef.current('complete');
      return;
    }

    // Start video from beginning for crisp walkout timing
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }

    // Launch real stadium audio sequence!
    stadiumAudio.playSequence(mutedRef.current).catch(() => {});

    const startTime = performance.now();
    const timers: number[] = [];

    const tick = window.setInterval(() => {
      const secs = Math.min(10, (performance.now() - startTime) / 1000);
      setElapsedSec(secs);
    }, 80);

    timers.push(
      window.setTimeout(() => {
        setLitTowers(0);
        setElapsedSec(0);
      }, 0)
    );

    // Beat 2 (2.2s): Emerge onto the live roaring pitch
    timers.push(window.setTimeout(() => onPhaseChangeRef.current('pitch'), 2200));

    // Beat 3 (4.5s - 7.4s): 4 Stadium Floodlight Towers Ignite Sequentially
    timers.push(window.setTimeout(() => onPhaseChangeRef.current('floodlights'), 4500));
    timers.push(window.setTimeout(() => setLitTowers(1), 4650));
    timers.push(window.setTimeout(() => setLitTowers(2), 5350));
    timers.push(window.setTimeout(() => setLitTowers(3), 6050));
    timers.push(window.setTimeout(() => setLitTowers(4), 6750));

    // Beat 4 (7.4s): Riser & Centre-Spot Spotlight Lock
    timers.push(window.setTimeout(() => onPhaseChangeRef.current('lock'), 7400));

    // Beat 5 (8.6s): BOOM! Actual official kit slams into full floodlights
    timers.push(window.setTimeout(() => onPhaseChangeRef.current('boom'), 8600));

    // 10.0s: Seamless handoff into interactive 3D hero
    timers.push(window.setTimeout(() => onPhaseChangeRef.current('complete'), TOTAL_DURATION_MS));

    return () => {
      window.clearInterval(tick);
      timers.forEach(window.clearTimeout);
      stadiumAudio.stop();
    };
  }, [isPlaying]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      stadiumAudio.setMuted(next);
      return next;
    });
  };

  const handleSkip = () => {
    stadiumAudio.stop();
    onPhaseChange('complete');
  };

  const handleEnterWithSound = () => {
    setMuted(false);
    onPhaseChange('tunnel');
  };

  // Dynamic dark-tunnel -> blazing-floodlights exposure grading over the REAL stadium video
  const videoExposure =
    phase === 'ready'
      ? 0.28
      : phase === 'tunnel'
        ? 0.22
        : phase === 'pitch'
          ? 0.48
          : phase === 'floodlights'
            ? litTowers === 0
              ? 0.5
              : litTowers === 1
                ? 0.68
                : litTowers === 2
                  ? 0.82
                  : litTowers === 3
                    ? 0.94
                    : 1.08
            : phase === 'lock'
              ? 1.05
              : 1.18;

  const videoScale =
    phase === 'ready'
      ? 1.04
      : phase === 'tunnel'
        ? 1.08
        : phase === 'pitch'
          ? 1.16
          : phase === 'floodlights'
            ? 1.22
            : phase === 'lock'
              ? 1.27
              : 1.32;

  const currentBeatIdx = BEATS.findIndex((b) => b.id === phase);

  return (
    <AnimatePresence>
      {isOverlayOpen && (
        <motion.div
          key="stadium-cinema-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#030406]"
          aria-label="KITROOM 10 second stadium pitch walkout film"
        >
          {/* REAL HARDWARE-DECODED 720p NIGHT STADIUM VIDEO */}
          <motion.div
            animate={{ scale: videoScale }}
            transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-transform"
          >
            <video
              ref={videoRef}
              src="/videos/stadium-walkout.mp4"
              poster="/images/stadium-tunnel.jpg"
              muted
              playsInline
              loop
              preload="auto"
              className="h-full w-full object-cover object-center transition-opacity duration-500"
              style={{
                opacity: videoExposure,
              }}
            />
          </motion.div>

          {/* Dark Tunnel Archway Overlay (opens wide when stepping from tunnel onto pitch!) */}
          <motion.div
            animate={{
              opacity: phase === 'ready' ? 0.88 : phase === 'tunnel' ? 0.92 : 0.25,
              scale: phase === 'ready' || phase === 'tunnel' ? 1 : 1.75,
            }}
            transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 38% 54% at 50% 50%, transparent 18%, rgba(3,4,6,0.92) 68%, #030406 100%)',
            }}
          />

          {/* Cinematic Letterbox Bars for True Film Feel */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-30 h-8 bg-black/90 sm:h-10" />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-20 bg-gradient-to-t from-black via-black/90 to-transparent" />

          {/* ==================== PHASE 0: 1-CLICK SOUND-UNLOCK GATE ==================== */}
          {phase === 'ready' && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-20 flex flex-col items-center px-6 text-center"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-4 py-1.5 backdrop-blur-md">
                <Volume2 className="h-3.5 w-3.5 text-[#C8FF00]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-200">
                  Matchday Film · Best With Sound
                </span>
              </div>

              <h1 className="mt-5 font-display text-6xl font-black uppercase leading-[0.86] tracking-[0.06em] text-[#F4F5F2] sm:mt-6 sm:text-9xl">
                KITROOM
              </h1>
              <p className="mt-3 font-editorial text-xl italic text-zinc-300 sm:text-3xl">
                Walk the tunnel. Step under the lights.
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleEnterWithSound}
                className="mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-[#C8FF00] px-8 font-display text-xl font-black uppercase tracking-[0.12em] text-[#08090B] shadow-[0_0_55px_rgba(200,255,0,0.38)] transition-colors hover:bg-[#d8ff4a] sm:mt-9 sm:h-15 sm:px-9 sm:text-2xl sm:tracking-[0.14em]"
              >
                <Play className="h-5 w-5 fill-current" />
                ENTER THE PITCH
              </motion.button>

              <button
                type="button"
                onClick={handleSkip}
                className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-zinc-400 transition-colors hover:text-white"
              >
                Skip straight to store →
              </button>
            </motion.div>
          )}

          {/* ==================== PHASES 1-5: 10-SECOND REAL FILM EXPERIENCE ==================== */}
          {isPlaying && (
            <>
              {/* Floodlight Roof Flares Synced with Heavy Breaker Clacks */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {litTowers >= 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.5, 0.9] }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 40% 35% at 12% 10%, rgba(235,248,255,0.68) 0%, transparent 65%)',
                    }}
                  />
                )}
                {litTowers >= 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.5, 0.9] }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 40% 35% at 88% 10%, rgba(235,248,255,0.7) 0%, transparent 65%)',
                    }}
                  />
                )}
                {litTowers >= 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.6, 0.85] }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 45% 32% at 32% 14%, rgba(255,255,255,0.52) 0%, transparent 65%)',
                    }}
                  />
                )}
                {litTowers >= 4 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.7, 0.95] }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 55% 35% at 68% 14%, rgba(255,255,255,0.58) 0%, transparent 65%), radial-gradient(ellipse 90% 42% at 50% 6%, rgba(255,255,255,0.34), transparent 70%)',
                    }}
                  />
                )}
              </div>

              {/* Centre-Spot Lock Ring (7.4s - 8.6s) */}
              {phase === 'lock' && (
                <motion.div
                  initial={{ scale: 2.1, opacity: 0 }}
                  animate={{ scale: 0.68, opacity: 0.92 }}
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute h-72 w-72 rounded-full border-2 border-[#C8FF00]/80 will-change-transform"
                />
              )}

              {/* BOOM Flash & Shockwave Ring (8.6s - 10.0s) */}
              {phase === 'boom' && (
                <>
                  <motion.div
                    initial={{ opacity: 0.92 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.72, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 bg-white"
                  />
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.95 }}
                    animate={{ scale: 3.4, opacity: 0 }}
                    transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute h-72 w-72 rounded-full border-2 will-change-transform"
                    style={{
                      borderColor: '#C8FF00',
                      boxShadow: `0 0 80px 18px ${clubColor}99`,
                    }}
                  />
                </>
              )}

              {/* Centre Story Copy -> BOOM Actual Kit Reveal */}
              <div className="relative z-20 flex flex-col items-center px-6 text-center">
                {phase !== 'boom' ? (
                  <>
                    <motion.p
                      key={phase}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="rounded-full bg-black/50 px-4 py-1 font-mono text-xs uppercase tracking-[0.32em] text-[#C8FF00] backdrop-blur-sm"
                    >
                      {phase === 'tunnel' && '20:45 KICK-OFF · TUNNEL WALK'}
                      {phase === 'pitch' && '70,000 ROARING · ON THE PITCH'}
                      {phase === 'floodlights' &&
                        `FLOODLIGHTS IGNITING · BANK 0${Math.max(1, litTowers)} / 04`}
                      {phase === 'lock' && 'CENTRE SPOT · LOCKED IN'}
                    </motion.p>

                    <motion.h2
                      key={`title-${phase}`}
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-4 font-display text-6xl font-black uppercase leading-[0.88] tracking-[0.06em] text-[#F4F5F2] drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)] sm:text-8xl lg:text-9xl"
                    >
                      {phase === 'tunnel' && 'FEEL THE NOISE.'}
                      {phase === 'pitch' && 'STEP ONTO THE PITCH.'}
                      {phase === 'floodlights' && 'LIGHTS ON.'}
                      {phase === 'lock' && 'WEAR THE GAME.'}
                    </motion.h2>

                    <div className="mt-7 flex items-center gap-3">
                      {[1, 2, 3, 4].map((n) => (
                        <span
                          key={n}
                          className={`h-2 w-10 rounded-full transition-all duration-200 ${
                            litTowers >= n
                              ? 'bg-[#C8FF00] shadow-[0_0_16px_#C8FF00]'
                              : 'bg-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  /* BOOM: THE ACTUAL OFFICIAL KIT SLAMS INTO THE FLOODLIT STADIUM */
                  <motion.div
                    initial={{ scale: 0.38, opacity: 0, y: 40 }}
                    animate={{ scale: [0.38, 1.08, 1.0], opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center will-change-transform"
                  >
                    {kitImageUrl && (
                      <img
                        src={kitImageUrl}
                        alt={kitName || 'Official Matchday Kit'}
                        className="h-[235px] w-auto object-contain drop-shadow-[0_32px_64px_rgba(0,0,0,0.95)] sm:h-[390px]"
                      />
                    )}
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.35 }}
                      className="mt-4 rounded-full bg-black/60 px-4 py-1 font-mono text-xs uppercase tracking-[0.28em] text-[#C8FF00]"
                    >
                      {clubName || 'OFFICIAL 2026/27'} · LIVE NOW
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.26, duration: 0.35 }}
                      className="mt-1 font-display text-4xl font-black uppercase tracking-wider text-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.9)] sm:text-5xl"
                    >
                      {kitName || 'WEAR THE GAME.'}
                    </motion.p>
                  </motion.div>
                )}
              </div>

              {/* Bottom Cinema Timeline + Mute Toggle + Skip */}
              <div className="pb-safe absolute inset-x-0 bottom-0 z-30 px-4 pt-3 sm:px-10 sm:pb-5">
                <div className="mx-auto max-w-5xl">
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <div className="hidden items-center gap-4 md:flex">
                      {BEATS.map((b, idx) => (
                        <span
                          key={b.id}
                          className={`font-mono text-[10px] tracking-[0.18em] transition-colors ${
                            idx <= currentBeatIdx ? 'text-[#C8FF00]' : 'text-zinc-500'
                          }`}
                        >
                          {b.label}
                        </span>
                      ))}
                    </div>

                    <div className="flex w-full items-center justify-between gap-3 md:w-auto">
                      <span className="font-mono text-xs tabular-nums text-zinc-300">
                        00:{elapsedSec.toFixed(1).padStart(4, '0')} / 00:10.0
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          aria-label={muted ? 'Unmute stadium sound' : 'Mute stadium sound'}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 font-mono text-[11px] uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00]"
                        >
                          {muted ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5" /> Muted
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5 text-[#C8FF00]" /> Sound On
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleSkip}
                          className="h-8 rounded-full border border-white/20 bg-black/65 px-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-200 transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00]"
                        >
                          Skip →
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: TOTAL_DURATION_MS / 1000, ease: 'linear' }}
                      className="h-full origin-left bg-[#C8FF00]"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
