import * as THREE from 'three';
import { JerseyDesign } from '../../types/models';

export interface GeneratedJerseyTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates high-resolution 1024x1024 procedural athletic jersey textures:
 * - Left half of UV X (0..0.5): FRONT torso (pattern, woven crest, kitmark, sponsor)
 * - Right half of UV X (0.5..1.0): BACK torso (pattern, neck sign-off, dynamic PLAYER NAME + NUMBER!)
 * Also produces realistic fabric micro-weave bump + roughness maps for stadium lighting sheen.
 */
export function generateJerseyTextures(
  design: JerseyDesign,
  personalisation?: { playerName?: string; number?: string }
): GeneratedJerseyTextures {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  // 1. Base colour
  ctx.fillStyle = design.primaryColor;
  ctx.fillRect(0, 0, size, size);

  // 2. Pattern rendering across front & back
  drawPattern(ctx, design, size);

  // 3. Subtle tailored chest seam, ventilation mesh side panels, and hem shading
  drawAthleticSeams(ctx, design, size);

  // 4. Front Panel (X: 0 .. 512, center = 256)
  drawFrontDetails(ctx, design, 256, size);

  // 5. Back Panel (X: 512 .. 1024, center = 768)
  drawBackDetails(ctx, design, 768, size, personalisation);

  // 6. Micro-knit fabric bump & roughness canvases
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Athletic jacquard honeycomb / micro-mesh pattern
  const step = design.fabricFinish === 'vintage-cotton' ? 6 : 8;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const offset = (y / step) % 2 === 0 ? 0 : step / 2;
      bCtx.fillStyle = 'rgba(255,255,255,0.22)';
      bCtx.fillRect((x + offset) % 512, y, 2, 2);
      bCtx.fillStyle = 'rgba(0,0,0,0.24)';
      bCtx.fillRect((x + offset + 2) % 512, y + 2, 2, 2);
    }
  }
  // Subtle athletic flatlock vertical stitch lines
  bCtx.strokeStyle = 'rgba(255,255,255,0.35)';
  bCtx.lineWidth = 2;
  bCtx.beginPath();
  bCtx.moveTo(4, 0);
  bCtx.lineTo(4, 512);
  bCtx.moveTo(256, 0);
  bCtx.lineTo(256, 512);
  bCtx.stroke();

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  const baseRough =
    design.fabricFinish === 'vintage-cotton'
      ? '#d8d8d8'
      : design.fabricFinish === 'player-jacquard'
        ? '#a8a8a8'
        : '#bcbcbc';
  rCtx.fillStyle = baseRough;
  rCtx.fillRect(0, 0, 512, 512);
  rCtx.globalAlpha = 0.14;
  rCtx.drawImage(bumpCanvas, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 5);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 5);
  roughnessMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function drawPattern(ctx: CanvasRenderingContext2D, d: JerseyDesign, size: number) {
  const half = size / 2;
  switch (d.pattern) {
    case 'vertical-stripes': {
      const count = d.stripeCount ?? 7;
      const stripeW = half / count;
      ctx.fillStyle = d.secondaryColor;
      for (let panel = 0; panel < 2; panel++) {
        const offsetX = panel * half;
        for (let i = 0; i < count; i++) {
          if (i % 2 === 1) {
            ctx.fillRect(offsetX + i * stripeW, 0, stripeW, size);
          }
        }
      }
      break;
    }
    case 'pinstripes': {
      const count = d.stripeCount ?? 12;
      const gap = half / count;
      ctx.fillStyle = d.secondaryColor;
      ctx.globalAlpha = 0.65;
      for (let x = gap / 2; x < size; x += gap) {
        ctx.fillRect(x - 2, 0, 4, size);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'half-split': {
      ctx.fillStyle = d.secondaryColor;
      // Front right half + back left half split
      ctx.fillRect(half / 2, 0, half / 2, size);
      ctx.fillRect(half, 0, half / 2, size);
      // Subtle center seam highlight
      ctx.fillStyle = d.accentColor;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(half / 2 - 2, 0, 4, size);
      ctx.globalAlpha = 1;
      break;
    }
    case 'center-band': {
      ctx.fillStyle = d.secondaryColor;
      // Front vertical Hechter or chest band
      const bandW = 112;
      ctx.fillRect(half / 2 - bandW / 2, 0, bandW, size);
      ctx.fillStyle = d.accentColor;
      ctx.fillRect(half / 2 - bandW / 2 - 12, 0, 8, size);
      ctx.fillRect(half / 2 + bandW / 2 + 4, 0, 8, size);
      break;
    }
    case 'chevron': {
      ctx.save();
      ctx.strokeStyle = d.secondaryColor;
      ctx.lineWidth = 26;
      ctx.globalAlpha = 0.55;
      for (let panel = 0; panel < 2; panel++) {
        const cx = panel * half + half / 2;
        for (let y = 160; y < size; y += 110) {
          ctx.beginPath();
          ctx.moveTo(panel * half, y - 55);
          ctx.lineTo(cx, y + 35);
          ctx.lineTo((panel + 1) * half, y - 55);
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    case 'gradient-fade': {
      const grad = ctx.createLinearGradient(0, 0, 0, size);
      grad.addColorStop(0, d.primaryColor);
      grad.addColorStop(0.55, d.primaryColor);
      grad.addColorStop(1, d.secondaryColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      break;
    }
    case 'geometric-jacquard': {
      ctx.save();
      ctx.strokeStyle = d.secondaryColor;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 3;
      const step = 48;
      for (let y = 0; y < size + step; y += step) {
        for (let x = 0; x < size + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y - step / 2);
          ctx.lineTo(x + step / 2, y);
          ctx.lineTo(x, y + step / 2);
          ctx.lineTo(x - step / 2, y);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    case 'retro-diamonds': {
      ctx.save();
      const tile = 64;
      for (let y = 120; y < size - 120; y += tile) {
        const intensity = 1 - Math.abs(y - size * 0.45) / (size * 0.45);
        for (let x = 0; x < size; x += tile) {
          ctx.fillStyle = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? d.secondaryColor : d.accentColor;
          ctx.globalAlpha = Math.max(0.08, intensity * 0.36);
          ctx.beginPath();
          ctx.moveTo(x + tile / 2, y);
          ctx.lineTo(x + tile, y + tile / 2);
          ctx.lineTo(x + tile / 2, y + tile);
          ctx.lineTo(x, y + tile / 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }
    default:
      break;
  }
}

function drawAthleticSeams(ctx: CanvasRenderingContext2D, d: JerseyDesign, size: number) {
  // Subtle ambient occlusion along bottom hem & side seams for realistic cloth contour
  const hemGrad = ctx.createLinearGradient(0, size - 140, 0, size);
  hemGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hemGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = hemGrad;
  ctx.fillRect(0, size - 140, size, 140);

  // Subtle side athletic piping along seams (x=0, x=512, x=1024)
  ctx.fillStyle = d.accentColor;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 260, 8, size - 320);
  ctx.fillRect(504, 260, 16, size - 320);
  ctx.fillRect(size - 8, 260, 8, size - 320);
  ctx.globalAlpha = 1;

  // Lower right front authentic KIT LOCKER jock-tag
  ctx.fillStyle = 'rgba(10,12,16,0.75)';
  ctx.fillRect(396, size - 102, 54, 24);
  ctx.strokeStyle = '#C8FF00';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(396, size - 102, 54, 24);
  ctx.fillStyle = '#F4F5F2';
  ctx.font = '700 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AUTH·26', 423, size - 86);
}

function drawFrontDetails(ctx: CanvasRenderingContext2D, d: JerseyDesign, cx: number, size: number) {
  // Woven Club Crest on wearer's left chest (viewer's right side of front panel)
  const crestX = cx + 82;
  const crestY = size * 0.27;
  ctx.save();
  ctx.translate(crestX, crestY);
  ctx.fillStyle = d.crestBg;
  ctx.strokeStyle = d.accentColor;
  ctx.lineWidth = 4;

  if (d.crestShape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-26, -28);
    ctx.lineTo(26, -28);
    ctx.lineTo(26, 4);
    ctx.quadraticCurveTo(26, 26, 0, 36);
    ctx.quadraticCurveTo(-26, 26, -26, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = d.crestFg;
  ctx.font = '800 16px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(d.crestMonogram, 0, 2);
  ctx.restore();

  // Kitmaker mark on wearer's right chest (viewer's left)
  const markX = cx - 82;
  const markY = size * 0.27;
  ctx.save();
  ctx.translate(markX, markY);
  ctx.fillStyle = d.accentColor === d.primaryColor ? d.numberColor : d.accentColor;
  if (d.brandMark === 'tri-stripe') {
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(-0.42);
      ctx.fillRect(-16 + i * 11, -10 + i * 3, 6, 20 - i * 3);
      ctx.restore();
    }
  } else if (d.brandMark === 'kitlocker-wing') {
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.quadraticCurveTo(-4, 14, 22, -8);
    ctx.quadraticCurveTo(0, 4, -14, -4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Front sponsor wordmark (for clubs)
  if (d.sponsorText) {
    ctx.save();
    ctx.fillStyle = d.numberColor;
    ctx.font = '800 40px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.letterSpacing = '4px';
    ctx.fillText(d.sponsorText, cx, size * 0.45);

    ctx.fillStyle = d.accentColor;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(cx - 46, size * 0.495, 92, 3);
    ctx.restore();
  }
}

function drawBackDetails(
  ctx: CanvasRenderingContext2D,
  d: JerseyDesign,
  cx: number,
  size: number,
  personalisation?: { playerName?: string; number?: string }
) {
  // Subtle upper back neck sign-off
  ctx.save();
  ctx.fillStyle = d.numberColor;
  ctx.globalAlpha = 0.75;
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KIT LOCKER · EST. 26', cx, size * 0.14);
  ctx.restore();

  const name = personalisation?.playerName?.trim().toUpperCase();
  const num = personalisation?.number?.trim();

  if (name || num) {
    // Solid readability panel on heavily striped kits
    if (d.pattern === 'vertical-stripes') {
      ctx.save();
      ctx.fillStyle = d.primaryColor;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(cx - 155, size * 0.21, 310, size * 0.5);
      ctx.restore();
    }

    if (name) {
      ctx.save();
      ctx.fillStyle = d.numberColor;
      ctx.font = '800 56px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Slight stadium print shadow
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 4;
      ctx.fillText(name.slice(0, 14), cx, size * 0.28);
      ctx.restore();
    }

    if (num) {
      ctx.save();
      ctx.fillStyle = d.numberColor;
      ctx.strokeStyle = d.accentColor;
      ctx.lineWidth = 4;
      ctx.font = '900 265px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 8;
      ctx.fillText(num.slice(0, 2), cx, size * 0.52);
      ctx.globalAlpha = 0.55;
      ctx.strokeText(num.slice(0, 2), cx, size * 0.52);
      ctx.restore();
    }
  }
}
