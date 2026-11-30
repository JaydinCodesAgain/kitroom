import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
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
  const targetPos = useRef(new THREE.Vector3(0, 0, 4.15));

  useFrame(({ camera }, delta) => {
    if (interactiveOrbit && preset !== 'fabric') return;
    const baseZ = preset === 'fabric' ? 2.1 : 4.15 / zoom;
    const baseY = preset === 'fabric' ? 0.28 : 0.0;
    const baseX = preset === 'fabric' ? 0.14 : 0;
    targetPos.current.set(baseX, baseY, baseZ);
    camera.position.lerp(targetPos.current, Math.min(1, delta * 4.5));
    camera.lookAt(0, preset === 'fabric' ? 0.2 : 0, 0);
  });

  return null;
}

/**
 * Clean, neutral architectural studio lighting rig — NO garish colour blobs,
 * properly framed camera so the full shirt from collar to hem floats cleanly in space.
 */
export default function JerseyScene({
  design,
  imageUrl,
  personalisation,
  interactiveOrbit = false,
  cameraPreset = 'hero',
  zoom = 1,
  autoRotate = true,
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
      camera={{ position: [0, 0, 4.15], fov: 34 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
        powerPreference: 'high-performance',
      }}
      style={{ background: 'transparent' }}
    >
      {/* Clean neutral stadium studio softboxes */}
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#F5F7FA"
          position={[0, 6, 4]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#DCE6F5"
          position={[-5, 2, 2]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[5, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#E8EDF5"
          position={[5, 1, -3]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[5, 6, 1]}
        />
      </Environment>

      {/* Balanced directional floodlight key + cool rim separation */}
      <ambientLight intensity={0.34 * floodlightPower} color="#E6ECF5" />
      <directionalLight
        position={[2.5, 4.2, 4.5]}
        intensity={1.55 * floodlightPower}
        color="#FFFFFF"
      />
      <directionalLight
        position={[-4.0, 2.0, -3.0]}
        intensity={0.95 * floodlightPower}
        color="#BBD4FF"
      />
      <directionalLight
        position={[3.5, -1.0, -3.5]}
        intensity={0.65 * floodlightPower}
        color="#E2E8F0"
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

      <ContactShadows
        frames={1}
        resolution={192}
        position={[0, -1.25, 0]}
        opacity={0.42}
        scale={4.2}
        blur={2.8}
        far={2.6}
        color="#000000"
      />

      {interactiveOrbit ? (
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={2.2}
          maxDistance={5.4}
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
