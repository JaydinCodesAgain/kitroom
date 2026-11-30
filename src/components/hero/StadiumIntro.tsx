import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { stadiumAudio } from '../../utils/stadiumAudio';

export type IntroPhase = 'playing' | 'tagline' | 'complete';

interface StadiumIntroProps {
  phase: IntroPhase;
  onPhaseChange: (next: IntroPhase) => void;
}

const VIDEO_CUT_TO_TAGLINE_SEC = 27.6;
const TOTAL_VIDEO_SEC = 27.6;

const CHAPTERS = [
  { id: 'locker', label: '01 LOCKER ROOM', start: 0 },
  { id: 'tunnel', label: '02 THE TUNNEL', start: 14.2 },
  { id: 'pitch', label: '03 THE PITCH', start: 19.5 },
  { id: 'tagline', label: '04 WEAR THE GAME', start: 27.6 },
];

/**
 * The Kit Locker Hero Launch Film.
 * Plays the full Gemini matchday walkout film immediately on load,
 * then slams into "WEAR. THE. GAME." word-by-word with synchronized sound hits
 * right on the final pitch blackout before revealing the storefront.
 */
export function StadiumIntro({ phase, onPhaseChange }: StadiumIntroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const mutedRef = useRef(false);
  const taglineTriggeredRef = useRef(false);

  const [muted, setMuted] = useState(false);
  const [needsSoundUnlock, setNeedsSoundUnlock] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [wordStep, setWordStep] = useState<0 | 1 | 2 | 3>(0);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const isOverlayOpen = phase !== 'complete';

  // Kick off the hero film whenever phase enters 'playing'
  useEffect(() => {
    if (phase !== 'playing') return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      onPhaseChangeRef.current('complete');
      return;
    }

    taglineTriggeredRef.current = false;
    setWordStep(0);
    setCurrentTime(0);

    const vid = videoRef.current;
    if (!vid) return;

    vid.currentTime = 0;
    vid.muted = false;
    mutedRef.current = false;

    const startPlayback = async () => {
      try {
        await vid.play();
        setMuted(false);
        setNeedsSoundUnlock(false);
        stadiumAudio.unlock().catch(() => {});
      } catch {
        // Browser blocked unmuted autoplay on cold load: start immediately muted + show 1-tap sound button
        vid.muted = true;
        setMuted(true);
        mutedRef.current = true;
        setNeedsSoundUnlock(true);
        vid.play().catch(() => {});
      }
    };

    void startPlayback();
  }, [phase]);

  // Run the synchronized "WEAR." -> "THE." -> "GAME." finale with sound effects
  useEffect(() => {
    if (phase !== 'tagline') return;

    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }

    setWordStep(0);
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        setWordStep(1);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(1, mutedRef.current);
      }, 160)
    );

    timers.push(
      window.setTimeout(() => {
        setWordStep(2);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(2, mutedRef.current);
      }, 980)
    );

    timers.push(
      window.setTimeout(() => {
        setWordStep(3);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(3, mutedRef.current);
      }, 1820)
    );

    timers.push(
      window.setTimeout(() => {
        onPhaseChangeRef.current('complete');
      }, 3750)
    );

    return () => {
      timers.forEach(window.clearTimeout);
    };
  }, [phase]);

  // Ensure cleanup when overlay closes
  useEffect(() => {
    if (phase === 'complete') {
      stadiumAudio.stop();
      videoRef.current?.pause();
    }
  }, [phase]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || phase !== 'playing') return;
    setCurrentTime(vid.currentTime);

    if (vid.currentTime >= VIDEO_CUT_TO_TAGLINE_SEC && !taglineTriggeredRef.current) {
      taglineTriggeredRef.current = true;
      onPhaseChange('tagline');
    }
  };

  const handleVideoEnded = () => {
    if (phase === 'playing' && !taglineTriggeredRef.current) {
      taglineTriggeredRef.current = true;
      onPhaseChange('tagline');
    }
  };

  const handleEnableSound = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.muted = false;
      if (vid.paused && phase === 'playing') {
        vid.play().catch(() => {});
      }
    }
    setMuted(false);
    mutedRef.current = false;
    setNeedsSoundUnlock(false);
    stadiumAudio.setMuted(false);
    void stadiumAudio.unlock();
  };

  const handleToggleMute = () => {
    if (muted || needsSoundUnlock) {
      handleEnableSound();
      return;
    }
    const vid = videoRef.current;
    if (vid) vid.muted = true;
    setMuted(true);
    mutedRef.current = true;
    stadiumAudio.setMuted(true);
  };

  const handleSkip = () => {
    stadiumAudio.stop();
    videoRef.current?.pause();
    onPhaseChange('complete');
  };

  const activeChapterIdx =
    phase === 'tagline'
      ? 3
      : currentTime >= 19.5
        ? 2
        : currentTime >= 14.2
          ? 1
          : 0;

  const progressRatio =
    phase === 'tagline'
      ? 1
      : Math.min(1, Math.max(0, currentTime / TOTAL_VIDEO_SEC));

  return (
    <AnimatePresence>
      {isOverlayOpen && (
        <motion.div
          key="kitlocker-hero-film"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#050B14]"
          aria-label="The Kit Locker matchday launch film"
        >
          {/* Full-Bleed Gemini Hero Video */}
          <video
            ref={videoRef}
            src="/videos/hero-walkout.mp4"
            poster="/images/stadium-tunnel.jpg"
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            onClick={needsSoundUnlock ? handleEnableSound : undefined}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              phase === 'tagline' ? 'opacity-0' : 'opacity-100'
            } ${needsSoundUnlock ? 'cursor-pointer' : ''}`}
          />

          {/* Subtle Cinema Letterbox Framing */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-black/80 to-transparent" />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-black/90 via-black/55 to-transparent" />

          {/* Top Bar: Minimal Crest + Sound Prompt if browser auto-muted */}
          <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3.5 sm:px-8 sm:py-5">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo.webp"
                alt="The Kit Locker"
                className="h-8 w-8 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] sm:h-9 sm:w-9"
              />
              <span className="font-display text-sm font-black uppercase tracking-[0.18em] text-[#F0ECE1]/90 sm:text-base">
                The Kit Locker
              </span>
            </div>

            {needsSoundUnlock && phase === 'playing' && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleEnableSound}
                className="inline-flex items-center gap-2 bg-[#E65A5A] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#08111E] transition-colors hover:bg-[#F06E6E]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Tap for Sound
              </motion.button>
            )}
          </div>

          {/* FINALE OVERLAY: "WEAR." -> "THE." -> "GAME." ONE BY ONE WITH SFX */}
          {phase === 'tagline' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#08111E] px-6 text-center"
            >
              {/* Faint Stadium Floodlight Haze behind typography */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    wordStep === 3
                      ? 'radial-gradient(ellipse 65% 45% at 50% 45%, rgba(230,90,90,0.18) 0%, rgba(14,27,46,0.4) 48%, transparent 75%)'
                      : 'radial-gradient(ellipse 55% 40% at 50% 45%, rgba(240,236,225,0.08) 0%, transparent 70%)',
                }}
              />

              {/* Subtle Impact Light Flash on each word hit */}
              {wordStep > 0 && (
                <motion.div
                  key={`flash-${flashKey}`}
                  initial={{ opacity: wordStep === 3 ? 0.32 : 0.14 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: wordStep === 3 ? 0.65 : 0.32, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: wordStep === 3 ? '#E65A5A' : '#F0ECE1',
                  }}
                />
              )}

              {/* One-by-one Impact Tagline */}
              <motion.div
                key={`shake-${wordStep}`}
                initial={wordStep > 0 ? { scale: 1.03 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex flex-col items-center justify-center sm:flex-row sm:items-baseline sm:gap-6"
              >
                {wordStep >= 1 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.24, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.5rem] font-black uppercase leading-[0.86] tracking-[0.04em] text-[#F0ECE1] sm:text-[7rem] lg:text-[9.5rem]"
                  >
                    WEAR.
                  </motion.span>
                )}

                {wordStep >= 2 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.24, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.5rem] font-black uppercase leading-[0.86] tracking-[0.04em] text-[#F0ECE1] sm:text-[7rem] lg:text-[9.5rem]"
                  >
                    THE.
                  </motion.span>
                )}

                {wordStep >= 3 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.32, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.5rem] font-black uppercase leading-[0.86] tracking-[0.04em] text-[#E65A5A] drop-shadow-[0_0_40px_rgba(230,90,90,0.45)] sm:text-[7rem] lg:text-[9.5rem]"
                  >
                    GAME.
                  </motion.span>
                )}
              </motion.div>

              {/* Official Crest Stamp on Final Beat */}
              {wordStep >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.45 }}
                  className="relative z-10 mt-8 flex items-center gap-3"
                >
                  <img
                    src="/images/logo.webp"
                    alt="The Kit Locker Est. 2023"
                    className="h-11 w-11 object-contain sm:h-12 sm:w-12"
                  />
                  <div className="text-left">
                    <p className="font-display text-lg font-black uppercase tracking-[0.16em] text-[#F0ECE1]">
                      THE KIT LOCKER
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-400">
                      Est. 2023 · Authentic Football Shirts
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Bottom Cinema Controls */}
          <div className="pb-safe fixed inset-x-0 bottom-0 z-30 px-4 pt-3 sm:px-8 sm:pb-5">
            <div className="mx-auto max-w-6xl">
              <div className="mb-2.5 flex items-center justify-between gap-3">
                <div className="hidden items-center gap-5 md:flex">
                  {CHAPTERS.map((ch, idx) => (
                    <span
                      key={ch.id}
                      className={`font-mono text-[10px] tracking-[0.18em] transition-colors ${
                        idx <= activeChapterIdx ? 'text-[#E65A5A]' : 'text-zinc-500'
                      }`}
                    >
                      {ch.label}
                    </span>
                  ))}
                </div>

                <div className="flex w-full items-center justify-between gap-4 md:w-auto">
                  <span className="font-mono text-[11px] tabular-nums text-zinc-300">
                    00:{Math.floor(Math.min(currentTime, TOTAL_VIDEO_SEC)).toString().padStart(2, '0')} / 00:31
                  </span>

                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={muted ? 'Unmute film audio' : 'Mute film audio'}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-200 transition-colors hover:text-[#E65A5A]"
                    >
                      {muted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" /> Muted
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#E65A5A]" /> Sound On
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSkip}
                      className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-200 transition-colors hover:text-[#E65A5A]"
                    >
                      Skip →
                    </button>
                  </div>
                </div>
              </div>

              <div className="h-[2px] w-full overflow-hidden bg-white/15">
                <div
                  className="h-full bg-[#E65A5A] transition-[width] duration-150 ease-linear"
                  style={{ width: `${progressRatio * 100}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
