import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { JerseyDesign } from '../../types/models';
import { generateJerseyTextures } from './jerseyTextureGenerator';

interface JerseyMeshProps {
  design: JerseyDesign;
  imageUrl?: string;
  personalisation?: { playerName?: string; number?: string };
  autoRotate?: boolean;
  mouseReactive?: boolean;
  targetYaw?: number | null;
  reducedMotion?: boolean;
  revealScale?: number;
}

// Cache loaded HTMLImageElements so switching hero/product kits is instant
const IMAGE_CACHE = new Map<string, HTMLImageElement>();

function loadImageCached(url: string): Promise<HTMLImageElement | null> {
  const existing = IMAGE_CACHE.get(url);
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      IMAGE_CACHE.set(url, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// Shared ultra-fine woven athletic polyester bump map (smooth & subtle, never crumbly!)
let SHARED_FABRIC_BUMP: THREE.CanvasTexture | null = null;
function getSmoothFabricBump(): THREE.CanvasTexture {
  if (SHARED_FABRIC_BUMP) return SHARED_FABRIC_BUMP;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      const shift = (y / 4) % 2 === 0 ? 0 : 2;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect((x + shift) % 64, y, 2, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect((x + shift + 1) % 64, y + 2, 2, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  SHARED_FABRIC_BUMP = tex;
  return tex;
}

/**
 * Takes the raw sculpted GLB mesh, irons out harsh crumpled wrinkles via
 * 3 gentle Laplacian smoothing passes (keeping collar/cuff/hem silhouette crisp),
 * and generates clean dual-side orthographic UVs:
 *  - Left half of texture (U 0.00..0.50): Front of jersey (exact fit for official kit PNG)
 *  - Right half of texture (U 0.50..1.00): Back of jersey (clean stripes + live personalisation)
 */
function buildSmoothDualUVGeometry(source: THREE.BufferGeometry): THREE.BufferGeometry {
  // Convert to non-indexed so front/back triangles never share stretched UVs across the side seam
  const indexed = source.clone();
  const posAttr = indexed.attributes.position as THREE.BufferAttribute;
  const idxAttr = indexed.index;

  // Build adjacency list on indexed vertices to smoothly iron out high-frequency cloth crinkles
  if (idxAttr) {
    const vCount = posAttr.count;
    const neighbors: Set<number>[] = Array.from({ length: vCount }, () => new Set<number>());
    const arr = idxAttr.array;
    for (let i = 0; i < arr.length; i += 3) {
      const a = arr[i];
      const b = arr[i + 1];
      const c = arr[i + 2];
      neighbors[a].add(b).add(c);
      neighbors[b].add(a).add(c);
      neighbors[c].add(a).add(b);
    }

    // Also weld spatial duplicates by rounded position key so UV seams smooth cleanly without cracks
    const keyToGroup = new Map<string, number[]>();
    for (let i = 0; i < vCount; i++) {
      const k = `${Math.round(posAttr.getX(i) * 2000)}_${Math.round(posAttr.getY(i) * 2000)}_${Math.round(posAttr.getZ(i) * 2000)}`;
      const g = keyToGroup.get(k);
      if (g) g.push(i);
      else keyToGroup.set(k, [i]);
    }
    for (const group of keyToGroup.values()) {
      if (group.length > 1) {
        const union = new Set<number>();
        for (const id of group) {
          for (const n of neighbors[id]) union.add(n);
        }
        for (const id of group) {
          union.delete(id);
          neighbors[id] = new Set(union);
        }
      }
    }

    const curr = new Float32Array(posAttr.array as Float32Array);
    const next = new Float32Array(curr.length);
    const lambda = 0.48;

    // 10 seam-preserving smoothing passes to iron out crumpled creases into clean pressed jersey cloth
    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < vCount; i++) {
        const nSet = neighbors[i];
        if (nSet.size < 3) {
          next[i * 3] = curr[i * 3];
          next[i * 3 + 1] = curr[i * 3 + 1];
          next[i * 3 + 2] = curr[i * 3 + 2];
          continue;
        }
        let sx = 0;
        let sy = 0;
        let sz = 0;
        nSet.forEach((n) => {
          sx += curr[n * 3];
          sy += curr[n * 3 + 1];
          sz += curr[n * 3 + 2];
        });
        const inv = 1 / nSet.size;
        next[i * 3] = curr[i * 3] + (sx * inv - curr[i * 3]) * lambda;
        next[i * 3 + 1] = curr[i * 3 + 1] + (sy * inv - curr[i * 3 + 1]) * lambda;
        next[i * 3 + 2] = curr[i * 3 + 2] + (sz * inv - curr[i * 3 + 2]) * lambda;
      }
      curr.set(next);
    }

    // Re-sync welded vertices so zero seam cracks ever appear
    for (const group of keyToGroup.values()) {
      if (group.length > 1) {
        let ax = 0;
        let ay = 0;
        let az = 0;
        for (const id of group) {
          ax += curr[id * 3];
          ay += curr[id * 3 + 1];
          az += curr[id * 3 + 2];
        }
        const inv = 1 / group.length;
        for (const id of group) {
          curr[id * 3] = ax * inv;
          curr[id * 3 + 1] = ay * inv;
          curr[id * 3 + 2] = az * inv;
        }
      }
    }

    posAttr.array.set(curr);
    posAttr.needsUpdate = true;
  }

  // Compute silky smooth vertex normals BEFORE splitting for UVs
  indexed.computeVertexNormals();
  indexed.computeBoundingBox();
  const bb = indexed.boundingBox!;
  const minX = bb.min.x;
  const maxX = bb.max.x;
  const minY = bb.min.y;
  const maxY = bb.max.y;
  const spanX = Math.max(0.001, maxX - minX);
  const spanY = Math.max(0.001, maxY - minY);

  const nonIdx = indexed.toNonIndexed();
  indexed.dispose();

  const p = nonIdx.attributes.position as THREE.BufferAttribute;
  const n = nonIdx.attributes.normal as THREE.BufferAttribute;
  const uvs = new Float32Array(p.count * 2);

  for (let i = 0; i < p.count; i += 3) {
    // Classify triangle as FRONT or BACK using average Z & normal Z
    const avgNz = (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / 3;
    const avgZ = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const isFront = avgNz >= -0.08 && avgZ >= -0.02;

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const nx = THREE.MathUtils.clamp((p.getX(vi) - minX) / spanX, 0, 1);
      const ny = THREE.MathUtils.clamp((p.getY(vi) - minY) / spanY, 0, 1);
      if (isFront) {
        // Front half of canvas: U in [0.02, 0.48]
        uvs[vi * 2] = 0.02 + nx * 0.46;
      } else {
        // Back half of canvas (mirrored horizontally): U in [0.52, 0.98]
        uvs[vi * 2] = 0.52 + (1 - nx) * 0.46;
      }
      uvs[vi * 2 + 1] = 0.02 + ny * 0.96;
    }
  }

  nonIdx.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return nonIdx;
}

/**
 * Composites the real official kit PNG cleanly onto the front half (0..512)
 * and renders a tailored matching back panel + live personalisation onto the back half (512..1024).
 */
function buildCompositeKitTexture(
  img: HTMLImageElement,
  design: JerseyDesign,
  playerName?: string,
  playerNumber?: string
): THREE.CanvasTexture {
  const width = 1024;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Base fabric colour across full canvas (prevents any edge halo at seams)
  ctx.fillStyle = design.primaryColor;
  ctx.fillRect(0, 0, width, height);

  // 2. FRONT HALF (0..512): Paint official kit cropped tightly to its exact shirt alpha bounds
  // Official kit PNGs consistently span X [0.13..0.87], Y [0.035..0.965]
  const srcX = img.naturalWidth * 0.13;
  const srcY = img.naturalHeight * 0.035;
  const srcW = img.naturalWidth * 0.74;
  const srcH = img.naturalHeight * 0.93;

  // Draw slightly enlarged edge-bleed pass behind first so curved sleeves/hem never show seam gaps
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 512, 1024);
  ctx.clip();
  ctx.drawImage(img, srcX, srcY, srcW, srcH, -10, -10, 532, 1044);
  ctx.drawImage(img, srcX, srcY, srcW, srcH, 10, 20, 492, 984);
  ctx.restore();

  // 3. BACK HALF (512..1024): Clean matching back fabric + stripes if striped kit
  ctx.save();
  ctx.beginPath();
  ctx.rect(512, 0, 512, 1024);
  ctx.clip();

  ctx.fillStyle = design.primaryColor;
  ctx.fillRect(512, 0, 512, 1024);

  if (design.pattern === 'vertical-stripes') {
    const count = design.stripeCount ?? 7;
    const stripeW = 512 / count;
    ctx.fillStyle = design.secondaryColor;
    for (let i = 0; i < count; i++) {
      if (i % 2 === 1) ctx.fillRect(512 + i * stripeW, 0, stripeW, 1024);
    }
  } else if (design.pattern === 'half-split') {
    ctx.fillStyle = design.secondaryColor;
    ctx.fillRect(512, 0, 256, 1024);
  } else if (design.pattern === 'gradient-fade') {
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, design.primaryColor);
    grad.addColorStop(0.58, design.primaryColor);
    grad.addColorStop(1, design.secondaryColor);
    ctx.fillStyle = grad;
    ctx.fillRect(512, 0, 512, 1024);
  }

  // Subtle top collar accent stripe across back neckline
  ctx.fillStyle = design.collarColor;
  ctx.fillRect(512, 0, 512, 46);

  // Subtle back neck sign-off
  ctx.fillStyle = design.numberColor;
  ctx.globalAlpha = 0.72;
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KITROOM · AUTHENTIC', 768, 128);
  ctx.globalAlpha = 1;

  // Live Custom Player Name + Squad Number
  const name = playerName?.trim().toUpperCase();
  const num = playerNumber?.trim();
  if (name || num) {
    if (design.pattern === 'vertical-stripes') {
      ctx.fillStyle = design.primaryColor;
      ctx.globalAlpha = 0.94;
      ctx.fillRect(618, 210, 300, 500);
      ctx.globalAlpha = 1;
    }

    if (name) {
      ctx.fillStyle = design.numberColor;
      ctx.font = '800 56px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 4;
      ctx.fillText(name.slice(0, 14), 768, 285);
      ctx.shadowBlur = 0;
    }

    if (num) {
      ctx.fillStyle = design.numberColor;
      ctx.strokeStyle = design.accentColor;
      ctx.lineWidth = 4;
      ctx.font = '900 280px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 8;
      ctx.fillText(num.slice(0, 2), 768, 535);
      ctx.globalAlpha = 0.5;
      ctx.strokeText(num.slice(0, 2), 768, 535);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Smooth, pressed, tailored 3D Football Shirt:
 * - Irons out crumpled GLB folds via Laplacian vertex smoothing
 * - Uses clean dual-side orthographic UVs (zero torn Decal edges or z-fighting!)
 * - Silky fine athletic polyester bump map (zero crumbly JPEG normal-map noise!)
 */
export function JerseyMesh({
  design,
  imageUrl,
  personalisation,
  autoRotate = true,
  mouseReactive = true,
  targetYaw = null,
  reducedMotion = false,
  revealScale = 1,
}: JerseyMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF('/models/shirt_baked.glb');

  const smoothGeometry = useMemo(() => {
    const node = gltf.nodes.T_Shirt_male as THREE.Mesh | undefined;
    let baseGeom = node?.geometry;
    if (!baseGeom) {
      gltf.scene.traverse((obj) => {
        if (!baseGeom && (obj as THREE.Mesh).isMesh) baseGeom = (obj as THREE.Mesh).geometry;
      });
    }
    return baseGeom ? buildSmoothDualUVGeometry(baseGeom) : null;
  }, [gltf]);

  useEffect(() => {
    return () => {
      smoothGeometry?.dispose();
    };
  }, [smoothGeometry]);

  const [kitImg, setKitImg] = useState<HTMLImageElement | null>(() =>
    imageUrl ? IMAGE_CACHE.get(imageUrl) ?? null : null
  );

  useEffect(() => {
    if (!imageUrl) {
      setKitImg(null);
      return;
    }
    let cancelled = false;
    loadImageCached(imageUrl).then((img) => {
      if (!cancelled) setKitImg(img);
    });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  const playerName = personalisation?.playerName;
  const playerNumber = personalisation?.number;

  // Build crisp composite front+back texture whenever kit or personalisation updates
  const compositeMap = useMemo(() => {
    if (kitImg) {
      return buildCompositeKitTexture(kitImg, design, playerName, playerNumber);
    }
    return null;
  }, [kitImg, design, playerName, playerNumber]);

  const fallbackTextures = useMemo(() => {
    if (compositeMap) return null;
    return generateJerseyTextures(design, { playerName, number: playerNumber });
  }, [compositeMap, design, playerName, playerNumber]);

  useEffect(() => {
    return () => {
      compositeMap?.dispose();
    };
  }, [compositeMap]);

  useEffect(() => {
    return () => {
      fallbackTextures?.dispose();
    };
  }, [fallbackTextures]);

  const smoothBump = useMemo(() => getSmoothFabricBump(), []);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    const targetS = 3.05 * revealScale;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetS, Math.min(1, dt * 7)));

    if (!reducedMotion) {
      g.position.y = 0.04 + Math.sin(t * 1.1) * 0.035;
    }

    if (targetYaw !== null) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetYaw, Math.min(1, dt * 6));
    } else if (autoRotate && !reducedMotion) {
      g.rotation.y = Math.sin(t * 0.55) * 0.52;
    }

    if (mouseReactive && !reducedMotion) {
      const targetTiltX = THREE.MathUtils.clamp(-state.pointer.y * 0.14, -0.18, 0.18);
      const targetTiltZ = THREE.MathUtils.clamp(-state.pointer.x * 0.08, -0.12, 0.12);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetTiltX, Math.min(1, dt * 4.5));
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetTiltZ, Math.min(1, dt * 4.5));
    }
  });

  if (!smoothGeometry) return null;

  const activeMap = compositeMap ?? fallbackTextures?.map ?? null;

  return (
    <group ref={groupRef} scale={3.05 * revealScale} position={[0, 0.04, 0]}>
      <mesh geometry={smoothGeometry}>
        <meshStandardMaterial
          map={activeMap}
          bumpMap={smoothBump}
          bumpScale={0.0012}
          roughness={design.fabricFinish === 'vintage-cotton' ? 0.85 : 0.72}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
