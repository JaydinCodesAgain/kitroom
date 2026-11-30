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
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fillRect((x + shift) % 64, y, 2, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect((x + shift + 1) % 64, y + 2, 2, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.needsUpdate = true;
  SHARED_FABRIC_BUMP = tex;
  return tex;
}

/**
 * Volume-preserving Taubin smoothing (alternating +lambda / -mu passes):
 * Eliminates deep cotton-shirt creases & armpit lumps completely while keeping
 * the exact athletic shoulder, collar, sleeve, and hem silhouette crisp and unshrunk.
 */
function buildPressedJerseyGeometry(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const indexed = source.clone();
  const posAttr = indexed.attributes.position as THREE.BufferAttribute;
  const idxAttr = indexed.index;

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

    // Weld spatially coincident seam vertices so smoothing never cracks UV seams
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

    // Detect open boundary vertices (collar rim, sleeve cuffs, bottom hem) so we pin them crisp
    const edgeCount = new Map<string, number>();
    const addEdge = (u: number, v: number) => {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1);
    };
    for (let i = 0; i < arr.length; i += 3) {
      addEdge(arr[i], arr[i + 1]);
      addEdge(arr[i + 1], arr[i + 2]);
      addEdge(arr[i + 2], arr[i]);
    }
    const isBoundary = new Uint8Array(vCount);
    edgeCount.forEach((count, key) => {
      if (count === 1) {
        const [u, v] = key.split('_').map(Number);
        isBoundary[u] = 1;
        isBoundary[v] = 1;
      }
    });

    const curr = new Float32Array(posAttr.array as Float32Array);
    const next = new Float32Array(curr.length);

    const step = (factor: number) => {
      for (let i = 0; i < vCount; i++) {
        const nSet = neighbors[i];
        if (isBoundary[i] || nSet.size < 3) {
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
        next[i * 3] = curr[i * 3] + (sx * inv - curr[i * 3]) * factor;
        next[i * 3 + 1] = curr[i * 3 + 1] + (sy * inv - curr[i * 3 + 1]) * factor;
        next[i * 3 + 2] = curr[i * 3 + 2] + (sz * inv - curr[i * 3 + 2]) * factor;
      }
      curr.set(next);
    };

    // 18 Taubin shrink/inflate iterations -> silky, pressed match-day jersey surface with zero volume loss
    for (let iter = 0; iter < 18; iter++) {
      step(0.5);
      step(-0.52);
    }

    // Re-sync welded seam vertices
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

  // Center geometry cleanly around origin (0,0,0) so collar & hem never crop
  indexed.computeBoundingBox();
  const bb0 = indexed.boundingBox!;
  const cx = (bb0.min.x + bb0.max.x) / 2;
  const cy = (bb0.min.y + bb0.max.y) / 2;
  const cz = (bb0.min.z + bb0.max.z) / 2;
  indexed.translate(-cx, -cy, -cz);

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
    const avgNz = (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / 3;
    const avgZ = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const isFront = avgNz >= -0.06 && avgZ >= -0.015;

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const nx = THREE.MathUtils.clamp((p.getX(vi) - minX) / spanX, 0, 1);
      const ny = THREE.MathUtils.clamp((p.getY(vi) - minY) / spanY, 0, 1);
      if (isFront) {
        uvs[vi * 2] = 0.02 + nx * 0.46;
      } else {
        uvs[vi * 2] = 0.52 + (1 - nx) * 0.46;
      }
      uvs[vi * 2 + 1] = 0.02 + ny * 0.96;
    }
  }

  nonIdx.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return nonIdx;
}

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

  ctx.fillStyle = design.primaryColor;
  ctx.fillRect(0, 0, width, height);

  // FRONT HALF (0..512)
  const srcX = img.naturalWidth * 0.13;
  const srcY = img.naturalHeight * 0.035;
  const srcW = img.naturalWidth * 0.74;
  const srcH = img.naturalHeight * 0.93;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 512, 1024);
  ctx.clip();
  ctx.drawImage(img, srcX, srcY, srcW, srcH, -10, -10, 532, 1044);
  ctx.drawImage(img, srcX, srcY, srcW, srcH, 10, 20, 492, 984);
  ctx.restore();

  // BACK HALF (512..1024)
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

  ctx.fillStyle = design.collarColor;
  ctx.fillRect(512, 0, 512, 46);

  ctx.fillStyle = design.numberColor;
  ctx.globalAlpha = 0.72;
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KIT LOCKER · AUTHENTIC', 768, 128);
  ctx.globalAlpha = 1;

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

  const pressedGeometry = useMemo(() => {
    const node = gltf.nodes.T_Shirt_male as THREE.Mesh | undefined;
    let baseGeom = node?.geometry;
    if (!baseGeom) {
      gltf.scene.traverse((obj) => {
        if (!baseGeom && (obj as THREE.Mesh).isMesh) baseGeom = (obj as THREE.Mesh).geometry;
      });
    }
    return baseGeom ? buildPressedJerseyGeometry(baseGeom) : null;
  }, [gltf]);

  useEffect(() => {
    return () => {
      pressedGeometry?.dispose();
    };
  }, [pressedGeometry]);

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

    const targetS = 3.2 * revealScale;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetS, Math.min(1, dt * 7)));

    if (!reducedMotion) {
      g.position.y = Math.sin(t * 1.05) * 0.032;
    }

    if (targetYaw !== null) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetYaw, Math.min(1, dt * 6));
    } else if (autoRotate && !reducedMotion) {
      g.rotation.y = Math.sin(t * 0.48) * 0.46;
    }

    if (mouseReactive && !reducedMotion) {
      const targetTiltX = THREE.MathUtils.clamp(-state.pointer.y * 0.12, -0.15, 0.15);
      const targetTiltZ = THREE.MathUtils.clamp(-state.pointer.x * 0.06, -0.1, 0.1);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetTiltX, Math.min(1, dt * 4.5));
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetTiltZ, Math.min(1, dt * 4.5));
    }
  });

  if (!pressedGeometry) return null;

  const activeMap = compositeMap ?? fallbackTextures?.map ?? null;

  return (
    <group ref={groupRef} scale={3.2 * revealScale} position={[0, 0, 0]}>
      <mesh geometry={pressedGeometry}>
        <meshStandardMaterial
          map={activeMap}
          bumpMap={smoothBump}
          bumpScale={0.0008}
          roughness={design.fabricFinish === 'vintage-cotton' ? 0.86 : 0.76}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
