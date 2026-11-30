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

/**
 * The Kit Locker Hero Launch Film.
 * Zero timeline clutter — pure full-bleed cinema playback that cuts right at the
 * final blackout into a spacious, loud EA-Sports-style "WEAR. THE. GAME." finale.
 */
export function StadiumIntro({ phase, onPhaseChange }: StadiumIntroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const mutedRef = useRef(false);
  const taglineTriggeredRef = useRef(false);

  const [muted, setMuted] = useState(false);
  const [needsSoundUnlock, setNeedsSoundUnlock] = useState(false);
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

  // Spacious, loud "WEAR." -> "THE." -> "GAME." finale with generous breathing room
  useEffect(() => {
    if (phase !== 'tagline') return;

    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }

    const timers: number[] = [];

    timers.push(window.setTimeout(() => setWordStep(0), 0));

    // Beat 1: "WEAR." after a clean 450ms beat of darkness
    timers.push(
      window.setTimeout(() => {
        setWordStep(1);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(1, mutedRef.current);
      }, 450)
    );

    // Beat 2: "THE." after 1.10s of deliberate breathing room
    timers.push(
      window.setTimeout(() => {
        setWordStep(2);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(2, mutedRef.current);
      }, 1550)
    );

    // Beat 3: "GAME." after 1.15s — full EA-Sports-style arena brass boom stinger
    timers.push(
      window.setTimeout(() => {
        setWordStep(3);
        setFlashKey((k) => k + 1);
        void stadiumAudio.playWordHit(3, mutedRef.current);
      }, 2700)
    );

    // Hold on the completed lockup + crest for 2.75s before dissolving into the store
    timers.push(
      window.setTimeout(() => {
        onPhaseChangeRef.current('complete');
      }, 5450)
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

  return (
    <AnimatePresence>
      {isOverlayOpen && (
        <motion.div
          key="kitlocker-hero-film"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#050B14]"
          aria-label="The Kit Locker matchday launch film"
        >
          {/* Pure Full-Bleed Gemini Hero Video — zero timeline, zero clutter */}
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

          {/* Only shown if browser auto-muted on cold load */}
          {needsSoundUnlock && phase === 'playing' && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleEnableSound}
              className="fixed right-5 top-5 z-30 inline-flex items-center gap-2 bg-[#E65A5A] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#08111E] transition-colors hover:bg-[#F06E6E] sm:right-8 sm:top-7"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Tap for Sound
            </motion.button>
          )}

          {/* FINALE: SPACIOUS "WEAR." -> "THE." -> "GAME." WITH BREATHING ROOM + LOUD STINGER */}
          {phase === 'tagline' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#08111E] px-8 py-16 text-center sm:px-16"
            >
              {/* Atmospheric Stadium Glow */}
              <div
                className="pointer-events-none absolute inset-0 transition-all duration-500"
                style={{
                  background:
                    wordStep === 3
                      ? 'radial-gradient(ellipse 68% 48% at 50% 46%, rgba(230,90,90,0.22) 0%, rgba(14,27,46,0.45) 48%, transparent 78%)'
                      : 'radial-gradient(ellipse 52% 38% at 50% 46%, rgba(240,236,225,0.07) 0%, transparent 72%)',
                }}
              />

              {/* Crisp Impact Flash on Each Word Hit */}
              {wordStep > 0 && (
                <motion.div
                  key={`flash-${flashKey}`}
                  initial={{ opacity: wordStep === 3 ? 0.4 : 0.16 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: wordStep === 3 ? 0.8 : 0.4, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: wordStep === 3 ? '#E65A5A' : '#F0ECE1',
                  }}
                />
              )}

              {/* Generously Spaced Typography Stage */}
              <motion.div
                key={`impact-${wordStep}`}
                initial={wordStep > 0 ? { scale: 1.035 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex min-h-[240px] flex-col items-center justify-center gap-6 sm:min-h-[160px] sm:flex-row sm:items-baseline sm:gap-12 lg:gap-16"
              >
                {wordStep >= 1 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.28, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.75rem] font-black uppercase leading-[0.88] tracking-[0.1em] text-[#F0ECE1] sm:text-[6.75rem] lg:text-[9.25rem]"
                  >
                    WEAR.
                  </motion.span>
                )}

                {wordStep >= 2 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.28, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.75rem] font-black uppercase leading-[0.88] tracking-[0.1em] text-[#F0ECE1] sm:text-[6.75rem] lg:text-[9.25rem]"
                  >
                    THE.
                  </motion.span>
                )}

                {wordStep >= 3 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 1.38, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[4.75rem] font-black uppercase leading-[0.88] tracking-[0.1em] text-[#E65A5A] drop-shadow-[0_0_48px_rgba(230,90,90,0.5)] sm:text-[6.75rem] lg:text-[9.25rem]"
                  >
                    GAME.
                  </motion.span>
                )}
              </motion.div>

              {/* Official Crest Stamp with Generous Breathing Room Below */}
              <div className="relative z-10 mt-14 flex min-h-[72px] flex-col items-center sm:mt-16">
                {wordStep >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="h-[1px] w-16 bg-white/15" />
                    <div className="flex items-center gap-3.5">
                      <img
                        src="/images/logo.webp"
                        alt="The Kit Locker Est. 2023"
                        className="h-12 w-12 object-contain sm:h-14 sm:w-14"
                      />
                      <div className="text-left">
                        <p className="font-display text-xl font-black uppercase tracking-[0.2em] text-[#F0ECE1]">
                          THE KIT LOCKER
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-400">
                          Est. 2023
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* Minimal Floating Corner Controls Only — Zero Timeline */}
          <div className="pb-safe fixed bottom-5 right-5 z-30 flex items-center gap-5 sm:bottom-7 sm:right-8">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex h-9 w-9 items-center justify-center text-[#F0ECE1]/70 transition-colors hover:text-[#E65A5A]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F0ECE1]/70 transition-colors hover:text-[#E65A5A]"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
