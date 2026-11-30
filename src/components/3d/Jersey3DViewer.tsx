import { Component, ReactNode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { JerseyDesign } from '../../types/models';
import { JerseyArtwork } from '../product/JerseyArtwork';
import type { CameraPreset } from './JerseyScene';

const LazyJerseyScene = lazy(() => import('./JerseyScene'));

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface Jersey3DViewerProps {
  design: JerseyDesign;
  imageUrl?: string;
  accentGlow?: string;
  personalisation?: { playerName?: string; number?: string };
  interactiveOrbit?: boolean;
  cameraPreset?: CameraPreset;
  zoom?: number;
  autoRotate?: boolean;
  showParticles?: boolean;
  floodlightPower?: number;
  revealScale?: number;
  className?: string;
  alt?: string;
}

export function Jersey3DViewer({
  design,
  imageUrl,
  accentGlow = '#C8FF00',
  personalisation,
  interactiveOrbit = false,
  cameraPreset = 'hero',
  zoom = 1,
  autoRotate = true,
  showParticles = false,
  floodlightPower = 1,
  revealScale = 1,
  className = '',
  alt = '3D Football Jersey',
}: Jersey3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady] = useState<boolean>(() => detectWebGL());
  const [inView, setInView] = useState<boolean>(true);
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Pause WebGL render loop automatically when scrolled off-screen (0% GPU idle cost!)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        setInView(visible);
        if (visible) setHasEntered(true);
      },
      { rootMargin: '120px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const fallback = (
    <div className="flex h-full w-full items-center justify-center p-6">
      <JerseyArtwork
        design={design}
        imageUrl={imageUrl}
        view={cameraPreset === 'back' ? 'back' : 'front'}
        personalisation={personalisation}
        className="h-full max-h-[420px] w-auto drop-shadow-[0_32px_48px_rgba(0,0,0,0.75)]"
        alt={alt}
      />
    </div>
  );

  if (!webglReady) {
    return (
      <div ref={containerRef} className={className}>
        {fallback}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${interactiveOrbit ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      role="img"
      aria-label={alt}
    >
      <WebGLErrorBoundary fallback={fallback}>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={alt}
                  className="max-h-[380px] w-auto object-contain opacity-90 drop-shadow-[0_28px_40px_rgba(0,0,0,0.7)]"
                />
              ) : (
                <div className="h-64 w-52 animate-pulse rounded-3xl bg-white/[0.04]" />
              )}
            </div>
          }
        >
          {hasEntered && (
            <LazyJerseyScene
              design={design}
              imageUrl={imageUrl}
              accentGlow={accentGlow}
              personalisation={personalisation}
              interactiveOrbit={interactiveOrbit}
              cameraPreset={cameraPreset}
              zoom={zoom}
              autoRotate={autoRotate}
              showParticles={showParticles}
              reducedMotion={reducedMotion}
              floodlightPower={floodlightPower}
              revealScale={revealScale}
              paused={!inView}
            />
          )}
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
