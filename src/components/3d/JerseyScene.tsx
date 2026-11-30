import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { JerseyDesign } from '../../types/models';
import { JerseyMesh } from './JerseyMesh';

export type CameraPreset = 'hero' | 'front' | 'back' | 'fabric';

interface JerseySceneProps {
  design: JerseyDesign;
  imageUrl?: string;
  accentGlow?: string;
  personalisation?: { playerName?: string; number?: string };
  interactiveOrbit?: boolean;
  cameraPreset?: CameraPreset;
  zoom?: number;
  autoRotate?: boolean;
  showParticles?: boolean;
  reducedMotion?: boolean;
  floodlightPower?: number;
  revealScale?: number;
  paused?: boolean;
}

function CameraRig({
  preset,
  zoom = 1,
  interactiveOrbit,
}: {
  preset: CameraPreset;
  zoom: number;
  interactiveOrbit: boolean;
}) {
  const targetPos = useRef(new THREE.Vector3(0, 0.06, 4.1));

  useFrame(({ camera }, delta) => {
    if (interactiveOrbit && preset !== 'fabric') return;
    const baseZ = preset === 'fabric' ? 2.05 : 4.0 / zoom;
    const baseY = preset === 'fabric' ? 0.34 : 0.06;
    const baseX = preset === 'fabric' ? 0.18 : 0;
    targetPos.current.set(baseX, baseY, baseZ);
    camera.position.lerp(targetPos.current, Math.min(1, delta * 4.5));
    camera.lookAt(0, preset === 'fabric' ? 0.25 : 0.0, 0);
  });

  return null;
}

export default function JerseyScene({
  design,
  imageUrl,
  accentGlow = '#C8FF00',
  personalisation,
  interactiveOrbit = false,
  cameraPreset = 'hero',
  zoom = 1,
  autoRotate = true,
  showParticles = false,
  reducedMotion = false,
  floodlightPower = 1,
  revealScale = 1,
  paused = false,
}: JerseySceneProps) {
  const targetYaw =
    cameraPreset === 'back'
      ? Math.PI
      : cameraPreset === 'front'
        ? 0
        : cameraPreset === 'fabric'
          ? 0.18
          : null;

  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 1.35]}
      camera={{ position: [0, 0.06, 4.05], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        powerPreference: 'high-performance',
      }}
      style={{ background: 'transparent' }}
    >
      {/* Lightweight 64px single-frame baked stadium softbox environment */}
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#F0F6FF"
          position={[0, 6, 4]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#CFE4FF"
          position={[-6, 2, 2]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[5, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color={accentGlow}
          position={[6, 1, -2]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[5, 6, 1]}
        />
      </Environment>

      {/* Stadium Floodlight Lighting (no expensive per-frame shadow-map pass) */}
      <ambientLight intensity={0.44 * floodlightPower} color="#DCE6F5" />
      <spotLight
        position={[2.4, 5.2, 4.8]}
        angle={0.5}
        penumbra={0.9}
        intensity={2.7 * floodlightPower}
        color="#FFFFFF"
      />
      <directionalLight
        position={[-4.5, 2.2, -2.5]}
        intensity={1.25 * floodlightPower}
        color="#A6CCFF"
      />
      <pointLight
        position={[3.0, -0.8, -2.5]}
        intensity={1.9 * floodlightPower}
        color={accentGlow}
        distance={10}
      />

      <JerseyMesh
        design={design}
        imageUrl={imageUrl}
        personalisation={personalisation}
        autoRotate={autoRotate && targetYaw === null}
        mouseReactive={!interactiveOrbit}
        targetYaw={targetYaw}
        reducedMotion={reducedMotion}
        revealScale={revealScale}
      />

      {showParticles && !reducedMotion && (
        <Sparkles
          count={16}
          scale={[5.0, 3.4, 2.6]}
          size={1.6}
          speed={0.22}
          opacity={0.3 * floodlightPower}
          color="#EAF4FF"
        />
      )}

      {/* Baked single-frame contact shadow (0 per-frame shadow overhead!) */}
      <ContactShadows
        frames={1}
        resolution={192}
        position={[0, -1.5, 0]}
        opacity={0.48}
        scale={5.2}
        blur={2.6}
        far={3.2}
        color="#000000"
      />

      {interactiveOrbit ? (
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={1.9}
          maxDistance={5.6}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.75}
          rotateSpeed={0.75}
          enableDamping
          dampingFactor={0.07}
        />
      ) : (
        <CameraRig preset={cameraPreset} zoom={zoom} interactiveOrbit={false} />
      )}
    </Canvas>
  );
}
