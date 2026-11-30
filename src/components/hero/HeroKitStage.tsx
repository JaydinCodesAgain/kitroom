import { MouseEvent, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Box, Sparkles } from 'lucide-react';
import { JerseyDesign } from '../../types/models';
import { Jersey3DViewer } from '../3d/Jersey3DViewer';

interface HeroKitStageProps {
  imageUrl?: string;
  design: JerseyDesign;
  clubColor: string;
  secondaryColor: string;
  name: string;
  isRevealed: boolean;
  floodlightPower: number;
}

/**
 * Clean, pressed, campaign-grade interactive kit showcase for the Hero.
 * Defaults to a razor-sharp studio jersey blended seamlessly into the stadium
 * floodlights with GPU 3D perspective tilt, dynamic light-sheen sweep, and grounded
 * floor shadow — zero creasy low-poly artifacts and instant mobile load.
 * Users can optionally toggle 360° WebGL 3D spin anytime.
 */
export function HeroKitStage({
  imageUrl,
  design,
  clubColor,
  secondaryColor,
  name,
  isRevealed,
  floodlightPower,
}: HeroKitStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode3D, setMode3D] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 22,
  });
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], ['20%', '80%']), {
    stiffness: 160,
    damping: 26,
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (mode3D || !stageRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-full w-full flex-col items-center justify-center"
    >
      {/* Subtle Stadium Rim Halo behind kit (never overpowering) */}
      <motion.div
        animate={{ opacity: isRevealed ? 0.72 : 0, scale: isRevealed ? 1 : 0.75 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute h-56 w-56 rounded-full blur-[78px] transition-colors duration-700 sm:h-72 sm:w-72"
        style={{
          background: `radial-gradient(circle, ${clubColor}55 0%, ${secondaryColor}22 55%, transparent 75%)`,
        }}
      />

      {/* Overhead Stadium Floodlight Cone kissing the shoulders */}
      <div
        className="pointer-events-none absolute -top-10 h-44 w-72 opacity-50 blur-3xl sm:w-96"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(226,240,255,0.32), transparent 72%)',
        }}
      />

      {mode3D ? (
        <div className="relative z-10 h-full w-full">
          <Jersey3DViewer
            design={design}
            imageUrl={imageUrl}
            accentGlow={clubColor}
            interactiveOrbit={true}
            autoRotate={true}
            showParticles={false}
            floodlightPower={floodlightPower}
            revealScale={isRevealed ? 1 : 0.85}
            className="h-full w-full"
            alt={`${name} 360° 3D view`}
          />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.92 }}
          animate={
            isRevealed
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 20, scale: 0.92 }
          }
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{
            rotateX,
            rotateY,
            transformPerspective: 1100,
            transformStyle: 'preserve-3d',
          }}
          className="relative z-10 flex flex-col items-center justify-center will-change-transform"
        >
          {/* Gentle stadium levitation wrapper */}
          <motion.div
            key={imageUrl || name}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.32 },
              scale: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative flex items-center justify-center"
          >
            {/* Actual Pressed Official Kit Photo blended into dark stadium lighting */}
            {imageUrl && (
              <div className="relative">
                <img
                  src={imageUrl}
                  alt={name}
                  fetchPriority="high"
                  decoding="async"
                  className="h-[270px] w-auto select-none object-contain sm:h-[390px] lg:h-[465px]"
                  style={{
                    filter:
                      'brightness(0.92) contrast(1.06) saturate(1.04) drop-shadow(0 30px 44px rgba(0,0,0,0.88))',
                  }}
                />

                {/* Subtle atmospheric stadium light-sweep blending the jersey into the night scene */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-55"
                  style={{
                    background:
                      'linear-gradient(155deg, rgba(255,255,255,0.45) 0%, transparent 42%, rgba(0,0,0,0.65) 100%)',
                    backgroundPositionX: sheenX,
                  }}
                />
              </div>
            )}
          </motion.div>

          {/* Grounded Stadium Floor Shadow */}
          <div
            aria-hidden="true"
            className="mt-2 h-5 w-44 rounded-full bg-black/75 blur-xl sm:w-64"
          />
        </motion.div>
      )}

      {/* Clean Studio vs 360° 3D Toggle Chip */}
      <button
        type="button"
        onClick={() => setMode3D((v) => !v)}
        className="absolute right-2 top-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0B0D12]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00] sm:right-4 sm:top-4"
      >
        {mode3D ? (
          <>
            <Sparkles className="h-3 w-3 text-[#C8FF00]" />
            Studio View
          </>
        ) : (
          <>
            <Box className="h-3 w-3 text-[#C8FF00]" />
            360° 3D Spin
          </>
        )}
      </button>
    </div>
  );
}
