import type { VideoScene, VideoTemplate } from '../data/videoTemplates';

export type ReelThemeId = 'neon' | 'cinema' | 'cyber';

export interface ReelTheme {
  id: ReelThemeId;
  labelHi: string;
  labelEn: string;
  bgTop: string;
  bgMid: string;
  bgBot: string;
  accentA: string;
  accentB: string;
  pillText: string;
  particleColor: string;
  showGrid: boolean;
}

export const REEL_THEMES: ReelTheme[] = [
  {
    id: 'neon',
    labelHi: 'नियॉन क्रिएटर',
    labelEn: 'Neon Creator',
    bgTop: '#08060f',
    bgMid: '#150b22',
    bgBot: '#060609',
    accentA: '#ec4899',
    accentB: '#9333ea',
    pillText: '#ffffff',
    particleColor: '#f472b6',
    showGrid: false,
  },
  {
    id: 'cinema',
    labelHi: 'गोल्डन सिनेमा',
    labelEn: 'Golden Cinema',
    bgTop: '#120b07',
    bgMid: '#1f100a',
    bgBot: '#090706',
    accentA: '#f59e0b',
    accentB: '#f43f5e',
    pillText: '#09090b',
    particleColor: '#fbbf24',
    showGrid: false,
  },
  {
    id: 'cyber',
    labelHi: 'साइबर इलेक्ट्रिक',
    labelEn: 'Cyber Electric',
    bgTop: '#040912',
    bgMid: '#091426',
    bgBot: '#04060b',
    accentA: '#06b6d4',
    accentB: '#8b5cf6',
    pillText: '#04121a',
    particleColor: '#22d3ee',
    showGrid: true,
  },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(236, 72, 153, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const clamped = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(clamped - 1, 3) + c1 * Math.pow(clamped - 1, 2);
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  x: ((i * 41) % 100) / 100,
  y: ((i * 59) % 100) / 100,
  r: 1.6 + (i % 3) * 1.4,
  speed: 0.018 + (i % 4) * 0.009,
  drift: (i % 2 === 0 ? 1 : -1) * (0.008 + (i % 3) * 0.005),
  phase: i * 1.7,
}));

// Lightweight offscreen 128x128 film grain tile cached once for authentic 4K cinema texture
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const imgData = g.createImageData(128, 128);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = 120 + Math.floor(Math.random() * 115);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = Math.floor(Math.random() * 26);
  }
  g.putImageData(imgData, 0, 0);
  grainCanvas = c;
  return c;
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  zoom: number,
  panX: number,
  panY: number
) {
  const imgAspect = img.width / img.height;
  const boxAspect = W / H;
  let dw = W * zoom;
  let dh = H * zoom;
  if (imgAspect > boxAspect) dw = dh * imgAspect;
  else dh = dw / imgAspect;
  ctx.drawImage(img, (W - dw) / 2 + panX, (H - dh) / 2 + panY, dw, dh);
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  borderColor = 'rgba(255,255,255,0.22)',
  tintTop = 'rgba(14, 15, 22, 0.78)',
  tintBot = 'rgba(10, 10, 16, 0.66)',
  glowColor?: string
) {
  ctx.save();
  if (glowColor) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 32;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.46)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, tintTop);
  grad.addColorStop(1, tintBot);
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  // Crisp frosted glass specular edge
  ctx.save();
  const edge = ctx.createLinearGradient(x, y, x + w, y + h);
  edge.addColorStop(0, 'rgba(255,255,255,0.34)');
  edge.addColorStop(0.5, borderColor);
  edge.addColorStop(1, 'rgba(255,255,255,0.12)');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

export interface RenderReelParams {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  template: VideoTemplate;
  scene: VideoScene;
  sceneIdx: number;
  sceneCount: number;
  sceneElapsed: number;
  sceneDur: number;
  globalTime: number;
  voiceLang: 'hinglish' | 'hi' | 'en';
  scriptText: string;
  images: Record<string, HTMLImageElement>;
  isPlaying: boolean;
  bpm: number;
  themeId: ReelThemeId;
}

const CINEMA_STORY_VISUALS = new Set([
  'ig-suspended',
  'ig-email',
  'ig-appeal',
  'ig-scam',
  'ig-restored',
  'ad-hook',
  'ad-brand',
  'ad-safe',
  'ad-features',
  'ad-growth',
  'ad-cta',
]);

function pickCinemaPhoto(
  visual: VideoScene['visual'],
  templateId: string,
  sceneIdx: number,
  images: Record<string, HTMLImageElement>
): HTMLImageElement | undefined {
  switch (visual) {
    case 'ig-suspended':
    case 'ad-hook':
      return images.igSuspended || images.hero;
    case 'ad-brand':
      return images.hero || images.igRestored;
    case 'ig-email':
    case 'ad-safe':
      return images.igEmail || images.hero;
    case 'ig-appeal':
    case 'ad-features':
      return images.igAppeal || images.hero;
    case 'ig-scam':
      return images.igWarning || images.hero;
    case 'ig-restored':
    case 'ad-growth':
    case 'ad-cta':
      return images.igRestored || images.hero;
    case 'cta':
      if (templateId === 'account-suspended' || templateId === 'instaboost-ad') {
        return images.igRestored || images.hero;
      }
      break;
    default:
      break;
  }
  const bgKeys = ['hero', 'travel', 'lifestyle', 'fashion'];
  return images[bgKeys[sceneIdx % bgKeys.length]] || images.hero;
}

function getGradeTint(visual: VideoScene['visual'], templateId: string): {
  top: string;
  mid: string;
  bot: string;
  accentWash: string;
} {
  if (visual === 'ig-suspended' || visual === 'ad-hook') {
    return {
      top: 'rgba(10, 6, 10, 0.72)',
      mid: 'rgba(28, 8, 14, 0.16)',
      bot: 'rgba(6, 5, 8, 0.84)',
      accentWash: 'rgba(244, 63, 94, 0.16)',
    };
  }
  if (visual === 'ad-brand') {
    return {
      top: 'rgba(12, 6, 20, 0.72)',
      mid: 'rgba(42, 12, 54, 0.14)',
      bot: 'rgba(6, 4, 12, 0.86)',
      accentWash: 'rgba(236, 72, 153, 0.2)',
    };
  }
  if (visual === 'ig-email' || visual === 'ad-safe') {
    return {
      top: 'rgba(4, 14, 16, 0.72)',
      mid: 'rgba(8, 28, 28, 0.12)',
      bot: 'rgba(4, 10, 12, 0.82)',
      accentWash: 'rgba(16, 185, 129, 0.14)',
    };
  }
  if (visual === 'ig-appeal' || visual === 'ad-features') {
    return {
      top: 'rgba(6, 8, 20, 0.56)',
      mid: 'rgba(12, 10, 30, 0.08)',
      bot: 'rgba(5, 6, 14, 0.88)',
      accentWash: 'rgba(139, 92, 246, 0.18)',
    };
  }
  if (visual === 'ig-scam') {
    return {
      top: 'rgba(12, 5, 7, 0.74)',
      mid: 'rgba(38, 8, 12, 0.18)',
      bot: 'rgba(6, 4, 6, 0.84)',
      accentWash: 'rgba(225, 29, 72, 0.18)',
    };
  }
  if (
    visual === 'ig-restored' ||
    visual === 'ad-growth' ||
    visual === 'ad-cta' ||
    (visual === 'cta' && (templateId === 'account-suspended' || templateId === 'instaboost-ad'))
  ) {
    return {
      top: 'rgba(24, 18, 10, 0.54)',
      mid: 'rgba(255, 196, 112, 0.06)',
      bot: 'rgba(14, 10, 8, 0.78)',
      accentWash: 'rgba(245, 158, 11, 0.16)',
    };
  }
  return {
    top: 'rgba(6, 6, 12, 0.7)',
    mid: 'rgba(6, 6, 12, 0.24)',
    bot: 'rgba(6, 6, 12, 0.86)',
    accentWash: 'rgba(236, 72, 153, 0.12)',
  };
}

export function renderViralReelFrame({
  ctx,
  W,
  H,
  template,
  scene,
  sceneIdx,
  sceneCount,
  sceneElapsed,
  sceneDur,
  globalTime,
  voiceLang,
  scriptText,
  images,
  isPlaying,
  bpm,
  themeId,
}: RenderReelParams) {
  const theme = REEL_THEMES.find((th) => th.id === themeId) ?? REEL_THEMES[0];
  const accA = themeId === 'neon' ? template.accent[0] : theme.accentA;
  const accB = themeId === 'neon' ? template.accent[1] : theme.accentB;
  const portrait = H > W;
  const pad = portrait ? 42 : 60;
  const t = Math.min(1, Math.max(0, sceneElapsed / Math.max(0.1, sceneDur)));
  const isStoryPhotoScene =
    CINEMA_STORY_VISUALS.has(scene.visual) ||
    (scene.visual === 'cta' && template.id === 'account-suspended');

  const beatPhase = (globalTime * (bpm / 60)) % 1;
  const beatPulse = isPlaying ? Math.pow(1 - beatPhase, 3) : 0.08;

  const enterP = Math.min(1, sceneElapsed / 0.42);
  const exitAlpha = Math.min(1, (sceneDur - sceneElapsed) / 0.26);
  const contentAlpha = Math.max(0, Math.min(Math.min(1, sceneElapsed / 0.2), exitAlpha));

  // Subtle handheld micro-shake when SCAM badge stamps down
  let shakeX = 0;
  let shakeY = 0;
  if (scene.visual === 'ig-scam' && t > 0.22 && t < 0.36) {
    const intensity = (1 - (t - 0.22) / 0.14) * 7;
    shakeX = Math.sin(globalTime * 82) * intensity;
    shakeY = Math.cos(globalTime * 96) * intensity;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Deep obsidian fallback behind full-bleed photo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(0.5, theme.bgMid);
  bg.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  // 2. Full-bleed photorealistic 9:16 cinema shot with silky Ken Burns camera motion
  const bgImg = pickCinemaPhoto(scene.visual, template.id, sceneIdx, images);
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = isStoryPhotoScene ? 0.96 : 0.56 + beatPulse * 0.04;
    // Alternating gentle push-in / pull-out across scenes like a real edited Reel
    const pushIn = sceneIdx % 2 === 0;
    const baseZoom = pushIn ? 1.03 + t * 0.085 : 1.115 - t * 0.075;
    const zoom = baseZoom + (isPlaying ? beatPulse * 0.008 : 0);
    const panX = Math.sin(t * Math.PI * 0.8 + sceneIdx * 1.3) * 16;
    const panY = Math.cos(t * Math.PI * 0.6 + sceneIdx) * 8;
    drawCoverPhoto(ctx, bgImg, W, H, zoom, panX, panY);
    ctx.restore();
  }

  // 3. Cinema color grade scrim + soft radial vignette for editorial depth
  const grade = getGradeTint(scene.visual, template.id);
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, grade.top);
  scrim.addColorStop(0.32, isStoryPhotoScene ? 'rgba(0,0,0,0.08)' : grade.mid);
  scrim.addColorStop(0.7, isStoryPhotoScene ? 'rgba(0,0,0,0.22)' : 'rgba(4,4,8,0.48)');
  scrim.addColorStop(1, grade.bot);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Subtle colored wash matching scene mood
  const wash = ctx.createRadialGradient(
    W * (0.2 + 0.6 * ((sceneIdx % 2) * 0.9 + 0.05)),
    H * 0.24,
    20,
    W * 0.5,
    H * 0.45,
    Math.max(W, H) * 0.78
  );
  wash.addColorStop(0, grade.accentWash);
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // Sweeping soft diagonal anamorphic light leak shimmer (subtle cinema life!)
  ctx.save();
  const leakPos = -0.35 + ((globalTime * 0.14 + sceneIdx * 0.28) % 1.8);
  const leakX = W * leakPos;
  const leakG = ctx.createLinearGradient(leakX - 180, 0, leakX + 180, H);
  const leakColor =
    scene.visual === 'ig-restored' || (scene.visual === 'cta' && template.id === 'account-suspended')
      ? '#fde68a'
      : accA;
  leakG.addColorStop(0, 'rgba(255,255,255,0)');
  leakG.addColorStop(0.5, hexToRgba(leakColor, isStoryPhotoScene ? 0.075 : 0.1));
  leakG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = leakG;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Optional Cyber grid only for non-story-photo templates
  if (theme.showGrid && !isStoryPhotoScene) {
    ctx.save();
    ctx.strokeStyle = hexToRgba(accA, 0.14);
    ctx.lineWidth = 1;
    const gridOffset = (globalTime * 42) % 60;
    const horizon = H * 0.6;
    for (let y = horizon; y < H; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y + gridOffset * 0.7);
      ctx.lineTo(W, y + gridOffset * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ultra-subtle floating warm dust motes
  ctx.save();
  PARTICLES.forEach((p) => {
    const py = ((p.y - globalTime * p.speed) % 1 + 1) % 1;
    const px = ((p.x + Math.sin(globalTime * 0.6 + p.phase) * p.drift) % 1 + 1) % 1;
    const alpha = (isStoryPhotoScene ? 0.12 : 0.22) * (0.4 + 0.6 * Math.sin(globalTime * 1.8 + p.phase));
    const dustHex =
      scene.visual === 'ig-restored' || (scene.visual === 'cta' && template.id === 'account-suspended')
        ? '#fef3c7'
        : theme.particleColor;
    ctx.fillStyle = hexToRgba(dustHex, alpha);
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Subtle moving cinema film grain
  const grain = getGrainCanvas();
  if (grain) {
    ctx.save();
    ctx.globalAlpha = 0.26;
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      const gx = Math.floor((globalTime * 45) % 128);
      const gy = Math.floor((globalTime * 71) % 128);
      ctx.translate(-gx, -gy);
      ctx.fillStyle = pat;
      ctx.fillRect(gx, gy, W + 128, H + 128);
    }
    ctx.restore();
  }

  // 4. Minimal top Instagram Story progress bar
  const segGap = 6;
  const segTotalW = W - pad * 2;
  const segW = (segTotalW - segGap * (sceneCount - 1)) / sceneCount;
  const segY = portrait ? 28 : 22;
  for (let i = 0; i < sceneCount; i++) {
    const sx = pad + i * (segW + segGap);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    drawRoundedRect(ctx, sx, segY, segW, 3.5, 2);
    ctx.fill();
    if (i < sceneIdx || (i === sceneIdx && t > 0)) {
      const fillW = i < sceneIdx ? segW : segW * t;
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, sx, segY, Math.max(3, fillW), 3.5, 2);
      ctx.fill();
    }
  }

  // Ultra-clean editorial watermark
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '700 16px "Outfit", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('InstaBoost Pro', pad, segY + 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${scene.step} / ${String(sceneCount).padStart(2, '0')}`, W - pad, segY + 30);
  ctx.restore();

  const titleText =
    voiceLang === 'hinglish'
      ? scene.titleHinglish || scene.titleEn
      : voiceLang === 'hi'
        ? scene.titleHi
        : scene.titleEn;
  const bullets =
    voiceLang === 'hinglish'
      ? scene.bulletsHinglish || scene.bulletsEn
      : voiceLang === 'hi'
        ? scene.bulletsHi
        : scene.bulletsEn;

  ctx.save();
  ctx.globalAlpha = contentAlpha;

  if (portrait && isStoryPhotoScene) {
    // ------------------------------------------------------------------
    // FULL-BLEED PHOTOREALISTIC CINEMA REEL + FROSTED iOS GLASS OVERLAYS
    // ------------------------------------------------------------------
    const centerX = W / 2;
    const headLift = (1 - easeOutCubic(enterP)) * 18;

    // Minimal editorial headline in top breathing room
    ctx.save();
    ctx.translate(centerX, 114 + headLift);
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 16;

    const kickerColor =
      scene.visual === 'ig-restored' || (scene.visual === 'cta' && template.id === 'account-suspended')
        ? '#fde68a'
        : scene.visual === 'ig-email'
          ? '#6ee7b7'
          : scene.visual === 'ig-appeal'
            ? '#7dd3fc'
            : '#fda4af';

    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = kickerColor;
    ctx.fillText(scene.kicker.toUpperCase(), 0, -24);

    ctx.font = '800 38px "Outfit", "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = '#ffffff';
    const shortTitle = titleText.length > 30 ? `${titleText.slice(0, 29)}…` : titleText;
    ctx.fillText(shortTitle, 0, 18);
    ctx.restore();

    drawCinemaStoryOverlay(ctx, W, H, pad, scene, template, images, t, globalTime, beatPulse, enterP);
  } else if (!portrait && isStoryPhotoScene) {
    // Landscape 16:9 Cinema Photo + Left Editorial Headline + Right Glass Card
    const leftW = W * 0.44;
    ctx.save();
    ctx.translate(pad, 200 + (1 - easeOutCubic(enterP)) * 14);
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 16;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = accA;
    ctx.fillText(scene.kicker.toUpperCase(), 0, 0);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px "Outfit", "Noto Sans Devanagari", sans-serif';
    const lines = wrapTextLines(ctx, titleText, leftW).slice(0, 2);
    let cy = 54;
    lines.forEach((ln) => {
      ctx.fillText(ln, 0, cy);
      cy += 54;
    });
    cy += 18;
    ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    bullets.slice(0, 3).forEach((b, i) => {
      const ba = Math.max(0.25, Math.min(1, (sceneElapsed - i * 0.25) / 0.3));
      ctx.save();
      ctx.globalAlpha = contentAlpha * ba;
      ctx.fillStyle = accA;
      ctx.beginPath();
      ctx.arc(8, cy - 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(b, 24, cy);
      ctx.restore();
      cy += 38;
    });
    ctx.restore();

    drawLandscapeStoryOverlay(ctx, W, H, pad, scene, template, images, t, globalTime, beatPulse, enterP);
  } else if (portrait) {
    // Portrait Layout for standard templates (growth tips, hooks, etc.) with crisp cinema photo bg
    const centerX = W / 2;
    const popScale = 0.94 + 0.06 * easeOutBack(enterP);

    ctx.save();
    ctx.translate(centerX, 178);
    ctx.scale(popScale, popScale);
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    const kickW = Math.min(W - pad * 2, ctx.measureText(scene.kicker.toUpperCase()).width + 40);
    const kg = ctx.createLinearGradient(-kickW / 2, 0, kickW / 2, 0);
    kg.addColorStop(0, accA);
    kg.addColorStop(1, accB);
    ctx.fillStyle = kg;
    drawRoundedRect(ctx, -kickW / 2, -18, kickW, 36, 18);
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.textAlign = 'center';
    ctx.fillText(scene.kicker.toUpperCase(), 0, 5);
    ctx.restore();

    ctx.save();
    ctx.translate(centerX, 266);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'center';
    ctx.font = '800 50px "Outfit", "Noto Sans Devanagari", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    const titleLines = wrapTextLines(ctx, titleText, W - pad * 2).slice(0, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, 0, idx * 62);
    });
    ctx.restore();

    const cardW = W - pad * 2;
    const cardH = 420;
    const cardX = pad;
    const cardY = titleLines.length > 1 ? 420 : 370;
    const floatY = Math.sin(globalTime * 1.8) * 4;

    drawGlassCard(
      ctx,
      cardX,
      cardY + floatY,
      cardW,
      cardH,
      30,
      hexToRgba(accA, 0.45),
      'rgba(14, 14, 22, 0.72)',
      'rgba(8, 8, 14, 0.62)',
      hexToRgba(accA, 0.25 + beatPulse * 0.14)
    );

    drawStandardShowcase(
      ctx,
      cardX,
      cardY + floatY,
      cardW,
      cardH,
      scene,
      bullets,
      titleText,
      images,
      accA,
      accB,
      globalTime,
      t,
      beatPulse
    );
  } else {
    // Landscape Layout for standard templates
    const leftW = W * 0.46;
    const popScale = 0.94 + 0.06 * easeOutBack(enterP);
    ctx.save();
    ctx.translate(pad, 155);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 16;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = accA;
    ctx.fillText(scene.kicker.toUpperCase(), 0, 0);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 46px "Outfit", "Noto Sans Devanagari", sans-serif';
    const titleLines = wrapTextLines(ctx, titleText, leftW).slice(0, 2);
    let cy = 58;
    titleLines.forEach((ln) => {
      ctx.fillText(ln, 0, cy);
      cy += 56;
    });
    cy += 18;
    ctx.font = '600 21px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    bullets.slice(0, 3).forEach((b, i) => {
      const ba = Math.max(0.25, Math.min(1, (sceneElapsed - i * 0.25) / 0.35));
      ctx.save();
      ctx.globalAlpha = contentAlpha * ba;
      ctx.fillStyle = accA;
      ctx.beginPath();
      ctx.arc(10, cy - 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(b, 26, cy);
      ctx.restore();
      cy += 40;
    });
    ctx.restore();

    const cardX = W * 0.54;
    const cardY = 126 + Math.sin(globalTime * 1.8) * 4;
    const cardW = W - pad - cardX;
    const cardH = 385;
    drawGlassCard(
      ctx,
      cardX,
      cardY,
      cardW,
      cardH,
      28,
      hexToRgba(accA, 0.42),
      'rgba(14, 14, 22, 0.74)',
      'rgba(8, 8, 14, 0.64)'
    );

    drawStandardShowcase(
      ctx,
      cardX,
      cardY,
      cardW,
      cardH,
      scene,
      bullets,
      titleText,
      images,
      accA,
      accB,
      globalTime,
      t,
      beatPulse
    );
  }

  ctx.restore();

  // 5. Floating outlined CapCut-style captions (active word highlight pill, zero bulky dark box)
  drawFloatingCaptions(
    ctx,
    scriptText,
    W,
    H,
    pad,
    portrait,
    t,
    accA,
    accB,
    theme.pillText
  );

  // 6. Minimal delicate beat equalizer strip along very bottom edge
  const barCount = portrait ? 24 : 38;
  const barAreaW = W - pad * 2;
  const barStep = barAreaW / barCount;
  const barBaseY = H - (portrait ? 28 : 18);
  for (let i = 0; i < barCount; i++) {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
    const wave = isPlaying
      ? 0.16 + 0.84 * Math.abs(Math.sin(globalTime * 7 + i * 0.55)) * (1 - centerDist * 0.48)
      : 0.12;
    const bh = 3 + (wave + beatPulse * 0.35) * 12;
    ctx.fillStyle = isStoryPhotoScene ? 'rgba(255,255,255,0.5)' : accA;
    ctx.globalAlpha = isStoryPhotoScene ? 0.42 : 0.65;
    drawRoundedRect(ctx, pad + i * barStep + 2, barBaseY - bh, Math.max(2.5, barStep - 6), bh, 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Quick subtle cinema cross-fade flash on cut
  if (sceneElapsed < 0.24 && isPlaying) {
    ctx.fillStyle = hexToRgba('#000000', (1 - sceneElapsed / 0.24) * 0.32);
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

/**
 * Art-directed frosted-glass UI overlays carefully positioned in the natural
 * negative space of each photorealistic 9:16 cinema photograph so subjects stay unobstructed.
 */
function drawCinemaStoryOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  _H: number,
  pad: number,
  scene: VideoScene,
  template: VideoTemplate,
  images: Record<string, HTMLImageElement>,
  t: number,
  globalTime: number,
  beatPulse: number,
  enterP: number
) {
  const slideUp = (1 - easeOutCubic(enterP)) * 22;
  const cx = W / 2;
  const cardW = W - pad * 2;

  if (scene.visual === 'ig-suspended') {
    // Upper negative space above the creator's hands & phone
    const y = 196 + slideUp;
    drawGlassCard(
      ctx,
      pad,
      y,
      cardW,
      138,
      26,
      'rgba(251, 113, 133, 0.48)',
      'rgba(22, 10, 14, 0.78)',
      'rgba(12, 8, 12, 0.68)',
      'rgba(244, 63, 94, 0.22)'
    );

    // Subtle red alert shield dot
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.beginPath();
    ctx.arc(pad + 44, y + 48, 20 + beatPulse * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(pad + 44, y + 48, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Instagram  ·  Now', pad + 78, y + 43);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Account suspended', pad + 78, y + 73);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('180 days left to appeal inside the official app', pad + 78, y + 105);

    // Subtle floating blue Appeal glass pill tucked cleanly below notification
    const pillW = 200;
    const pillH = 44;
    const pillY = y + 158;
    const pulse = 1 + Math.sin(globalTime * 4) * 0.03;
    ctx.save();
    ctx.translate(cx, pillY + pillH / 2);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(0, 149, 246, 0.45)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = 'rgba(0, 149, 246, 0.9)';
    drawRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tap Official Appeal', 0, 6);
    ctx.restore();
    return;
  }

  if (scene.visual === 'ig-email') {
    // Upper city-bokeh breathing room above the creator's head
    const y = 186 + slideUp;
    drawGlassCard(
      ctx,
      pad,
      y,
      cardW,
      128,
      26,
      'rgba(16, 185, 129, 0.52)',
      'rgba(8, 22, 18, 0.8)',
      'rgba(8, 16, 16, 0.7)',
      'rgba(16, 185, 129, 0.2)'
    );

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(pad + 44, y + 64, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#04120c';
    ctx.textAlign = 'center';
    ctx.font = '900 22px sans-serif';
    ctx.fillText('✓', pad + 44, y + 72);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VERIFIED OFFICIAL SENDER', pad + 82, y + 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 23px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('no-reply@mail.instagram.com', pad + 82, y + 74);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Genuine notice · Check domain before clicking', pad + 82, y + 102);

    // Compact red crossed phishing pill fading in beneath
    const warnAlpha = Math.max(0.15, Math.min(1, t * 3 - 0.3));
    ctx.save();
    ctx.globalAlpha = warnAlpha;
    drawGlassCard(
      ctx,
      pad + 20,
      y + 146,
      cardW - 40,
      58,
      20,
      'rgba(244, 63, 94, 0.55)',
      'rgba(32, 10, 14, 0.84)',
      'rgba(20, 8, 12, 0.74)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✕  fake-unban@gmail.com  —  Ignore & Delete', cx, y + 181);
    ctx.restore();
    return;
  }

  if (scene.visual === 'ig-appeal') {
    // Positioned cleanly on the dark sweater area below her hands & phone (face/finger 100% unobstructed!)
    const submitted = t >= 0.7;
    const cardH = 178;
    const y = 868 + slideUp * 0.6;

    drawGlassCard(
      ctx,
      pad,
      y,
      cardW,
      cardH,
      28,
      submitted ? 'rgba(16, 185, 129, 0.6)' : 'rgba(96, 165, 250, 0.5)',
      'rgba(10, 14, 24, 0.84)',
      'rgba(8, 10, 18, 0.76)',
      submitted ? 'rgba(16, 185, 129, 0.28)' : 'rgba(59, 130, 246, 0.22)'
    );

    ctx.textAlign = 'center';
    ctx.fillStyle = submitted ? '#6ee7b7' : '#93c5fd';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted ? '✓  APPEAL UNDER OFFICIAL REVIEW' : 'VERIFY 6-DIGIT OTP CODE',
      cx,
      y + 34
    );

    // 6 crisp glass OTP boxes typing smoothly one by one
    const digits = ['4', '8', '2', '9', '1', '5'];
    const boxW = 66;
    const boxH = 68;
    const gap = 14;
    const totalW = digits.length * boxW + (digits.length - 1) * gap;
    const startX = (W - totalW) / 2;
    const activeIdx = Math.floor(Math.min(1, t / 0.58) * digits.length);

    digits.forEach((d, i) => {
      const bx = startX + i * (boxW + gap);
      const by = y + 52;
      const filled = i < activeIdx || t >= 0.6;
      const isCurrent = i === activeIdx && t < 0.6;
      ctx.fillStyle = filled
        ? submitted
          ? 'rgba(16, 185, 129, 0.2)'
          : 'rgba(59, 130, 246, 0.22)'
        : 'rgba(255, 255, 255, 0.08)';
      drawRoundedRect(ctx, bx, by, boxW, boxH, 14);
      ctx.fill();
      ctx.strokeStyle = submitted
        ? 'rgba(16, 185, 129, 0.85)'
        : filled || isCurrent
          ? 'rgba(96, 165, 250, 0.9)'
          : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = isCurrent ? 2.4 : 1.5;
      ctx.stroke();

      if (filled) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 32px "Outfit", sans-serif';
        ctx.fillText(d, bx + boxW / 2, by + 45);
      } else if (isCurrent && Math.sin(globalTime * 11) > 0) {
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(bx + boxW / 2 - 1.5, by + 18, 3, 32);
      }
    });

    ctx.fillStyle = submitted ? '#ffffff' : '#cbd5e1';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted
        ? 'Submitted cleanly · Typical review: 24–72 hrs'
        : 'Only enter OTP inside the official Instagram app',
      cx,
      y + 150
    );
    return;
  }

  if (scene.visual === 'ig-scam') {
    // Upper dramatic dark wall beside the light beam — glowing phone below remains untouched!
    const y = 216 + slideUp;
    drawGlassCard(
      ctx,
      pad,
      y,
      cardW,
      196,
      28,
      'rgba(244, 63, 94, 0.45)',
      'rgba(18, 10, 14, 0.82)',
      'rgba(12, 8, 12, 0.74)',
      'rgba(225, 29, 72, 0.24)'
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(pad + 44, y + 48, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 20px sans-serif';
    ctx.fillText('!', pad + 44, y + 55);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@fake_recovery_team', pad + 78, y + 43);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Unverified DM · Scam Alert', pad + 78, y + 66);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 23px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“₹500 bhejo + password do,', pad + 30, y + 120);
    ctx.fillText('10 min mein ID unban 100%”', pad + 30, y + 154);

    // Animated red SCAM · BLOCK stamp slamming diagonally onto the message
    const stampP = Math.max(0, Math.min(1, (t - 0.16) * 4.2));
    if (stampP > 0) {
      ctx.save();
      ctx.translate(cx + 8, y + 132);
      ctx.rotate(-0.14);
      const sScale = 1.75 - 0.75 * easeOutBack(stampP);
      ctx.scale(sScale, sScale);
      ctx.shadowColor = 'rgba(225, 29, 72, 0.55)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(225, 29, 72, 0.94)';
      drawRoundedRect(ctx, -142, -34, 284, 68, 14);
      ctx.fill();
      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '900 30px "Outfit", sans-serif';
      ctx.fillText('SCAM · BLOCK', 0, 11);
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fecdd3';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Never share money, password, or OTP in DMs', cx, y + 230);
    return;
  }

  if (scene.visual === 'ig-restored') {
    // Upper warm sunlit wall — camera, mic, phone & plants shine unobstructed below!
    const y = 186 + slideUp;
    drawGlassCard(
      ctx,
      pad + 26,
      y,
      cardW - 52,
      62,
      31,
      'rgba(16, 185, 129, 0.6)',
      'rgba(12, 22, 16, 0.82)',
      'rgba(10, 16, 12, 0.74)',
      'rgba(16, 185, 129, 0.28)'
    );

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(pad + 62, y + 31, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#04120c';
    ctx.textAlign = 'center';
    ctx.font = '900 17px sans-serif';
    ctx.fillText('✓', pad + 62, y + 37);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Review Complete · Account Active', pad + 90, y + 38);

    // 3 slim animated iOS toggle chips stacked lightly in golden sunlight
    const chips = [
      { label: 'Two-Factor Auth (2FA)', onAt: 0.14 },
      { label: 'Risky Bot Apps Removed', onAt: 0.36 },
      { label: 'Backup Email & Phone Linked', onAt: 0.58 },
    ];
    chips.forEach((chip, i) => {
      const cy = y + 82 + i * 62;
      const isOn = t >= chip.onAt;
      drawGlassCard(
        ctx,
        pad + 26,
        cy,
        cardW - 52,
        52,
        18,
        isOn ? 'rgba(16, 185, 129, 0.58)' : 'rgba(255,255,255,0.2)',
        'rgba(16, 14, 12, 0.76)',
        'rgba(10, 10, 10, 0.68)'
      );
      ctx.textAlign = 'left';
      ctx.fillStyle = isOn ? '#ffffff' : '#d4d4d8';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(chip.label, pad + 52, cy + 32);

      // Slim iOS switch pill
      const tw = 52;
      const th = 28;
      const tx = W - pad - 26 - tw - 18;
      const ty = cy + 12;
      ctx.fillStyle = isOn ? '#10b981' : 'rgba(255,255,255,0.2)';
      drawRoundedRect(ctx, tx, ty, tw, th, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(isOn ? tx + tw - 14 : tx + 14, ty + 14, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }

  // Golden-hour finale CTA for account-suspended
  if (scene.visual === 'cta' && template.id === 'account-suspended') {
    const y = 198 + slideUp;
    const brandImg = images.brand;
    if (brandImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 22;
      drawRoundedRect(ctx, cx - 38, y, 76, 76, 22);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 38, y, 76, 76);
      ctx.restore();
    }

    drawGlassCard(
      ctx,
      pad + 10,
      y + 94,
      cardW - 20,
      118,
      26,
      'rgba(253, 230, 138, 0.45)',
      'rgba(20, 16, 12, 0.78)',
      'rgba(12, 10, 8, 0.7)',
      'rgba(245, 158, 11, 0.18)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OFFICIAL SAFETY GUIDE', cx, y + 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Outfit", sans-serif';
    ctx.fillText(scene.cardHighlight || 'Save · Share · Stay Safe', cx, y + 164);
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Protect every creator account organically', cx, y + 194);

    // 3 sleek translucent action pills
    const pills = [
      { label: 'Save', color: '#f59e0b' },
      { label: 'Share', color: '#38bdf8' },
      { label: 'Follow', color: '#ec4899' },
    ];
    const pw = (cardW - 20 - 24) / 3;
    pills.forEach((p, i) => {
      const px = pad + 10 + i * (pw + 12);
      const lift = Math.sin(globalTime * 2.8 + i * 1.1) * 4;
      const py = y + 232 + lift;
      drawGlassCard(
        ctx,
        px,
        py,
        pw,
        56,
        28,
        hexToRgba(p.color, 0.7),
        'rgba(16, 14, 14, 0.8)',
        'rgba(12, 10, 10, 0.72)'
      );
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(p.label, px + pw / 2, py + 35);
    });
    return;
  }

  // ------------------------------------------------------------------
  // INSTABOOST PRO OFFICIAL PROMO AD — BESPOKE GLASS OVERLAYS (9:16)
  // ------------------------------------------------------------------
  if (scene.visual === 'ad-hook') {
    const y = 198 + slideUp;
    drawGlassCard(
      ctx,
      pad,
      y,
      cardW,
      142,
      28,
      'rgba(236, 72, 153, 0.56)',
      'rgba(24, 10, 22, 0.8)',
      'rgba(12, 8, 16, 0.72)',
      'rgba(236, 72, 153, 0.28)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f9a8d4';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('REAL CREATOR PROBLEM', cx, y + 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillText('0% Bots · 100% Organic', cx, y + 78);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Ab safe & smart creator growth ka waqt hai', cx, y + 114);
    return;
  }

  if (scene.visual === 'ad-brand') {
    const y = 212 + slideUp;
    const brandImg = images.brand;
    if (brandImg) {
      ctx.save();
      const iconS = 104 + beatPulse * 6;
      ctx.shadowColor = 'rgba(236, 72, 153, 0.55)';
      ctx.shadowBlur = 34;
      drawRoundedRect(ctx, cx - iconS / 2, y, iconS, iconS, 28);
      ctx.clip();
      ctx.drawImage(brandImg, cx - iconS / 2, y, iconS, iconS);
      ctx.restore();
    }
    drawGlassCard(
      ctx,
      pad + 18,
      y + 128,
      cardW - 36,
      118,
      26,
      'rgba(236, 72, 153, 0.54)',
      'rgba(18, 10, 26, 0.8)',
      'rgba(10, 8, 18, 0.72)',
      'rgba(147, 51, 234, 0.25)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillText('InstaBoost Pro', cx, y + 174);
    ctx.fillStyle = '#f5d0fe';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Free · Hindi + English · Zero Password', cx, y + 210);
    return;
  }

  if (scene.visual === 'ad-safe') {
    const y = 186 + slideUp;
    const items = [
      { label: 'No Instagram Password', onAt: 0.08 },
      { label: 'Zero Bots or Auto-Follow', onAt: 0.3 },
      { label: 'Safe Google Sign-In Only', onAt: 0.52 },
    ];
    items.forEach((item, i) => {
      const iy = y + i * 66;
      const lit = t >= item.onAt;
      drawGlassCard(
        ctx,
        pad + 14,
        iy,
        cardW - 28,
        54,
        20,
        lit ? 'rgba(16, 185, 129, 0.62)' : 'rgba(255,255,255,0.2)',
        'rgba(8, 22, 18, 0.82)',
        'rgba(8, 14, 14, 0.72)'
      );
      ctx.fillStyle = lit ? '#10b981' : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(pad + 46, iy + 27, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lit ? '#04120c' : '#fff';
      ctx.textAlign = 'center';
      ctx.font = '900 16px sans-serif';
      ctx.fillText('✓', pad + 46, iy + 33);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.label, pad + 72, iy + 33);
    });
    return;
  }

  if (scene.visual === 'ad-features') {
    // Sleek 2x2 glass tiles tucked cleanly over the dark sweater below her hands
    const startY = 856 + slideUp * 0.5;
    const gap = 14;
    const tileW = (cardW - gap) / 2;
    const tileH = 82;
    const tiles = [
      { title: 'AI Captions', sub: 'Hinglish & Hindi', color: '#ec4899' },
      { title: 'Hashtags', sub: 'Organic discovery', color: '#8b5cf6' },
      { title: 'Reels Hub', sub: 'Share & grow', color: '#38bdf8' },
      { title: 'Video Studio', sub: 'Export HD Reels', color: '#f59e0b' },
    ];
    tiles.forEach((tile, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = pad + col * (tileW + gap);
      const ty = startY + row * (tileH + gap);
      const active = t >= i * 0.16;
      drawGlassCard(
        ctx,
        tx,
        ty,
        tileW,
        tileH,
        20,
        active ? hexToRgba(tile.color, 0.72) : 'rgba(255,255,255,0.2)',
        'rgba(12, 12, 22, 0.84)',
        'rgba(8, 8, 16, 0.76)',
        active ? hexToRgba(tile.color, 0.24) : undefined
      );
      ctx.textAlign = 'left';
      ctx.fillStyle = tile.color;
      ctx.beginPath();
      ctx.arc(tx + 24, ty + 30, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 20px "Outfit", sans-serif';
      ctx.fillText(tile.title, tx + 40, ty + 36);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tile.sub, tx + 40, ty + 61);
    });
    return;
  }

  if (scene.visual === 'ad-growth') {
    const y = 186 + slideUp;
    drawGlassCard(
      ctx,
      pad + 12,
      y,
      cardW - 24,
      208,
      28,
      'rgba(245, 158, 11, 0.56)',
      'rgba(22, 16, 10, 0.82)',
      'rgba(12, 10, 8, 0.74)',
      'rgba(245, 158, 11, 0.2)'
    );
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fcd34d';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIVE ORGANIC TRACKER', pad + 40, y + 36);
    const num = Math.round(1240 + 890 * Math.min(1, t * 1.25));
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px "Outfit", sans-serif';
    ctx.fillText(num.toLocaleString(), pad + 40, y + 84);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`+${num - 1240} ↑`, pad + 196, y + 79);

    const gx = pad + 40;
    const gy = y + 106;
    const gw = cardW - 104;
    const gh = 78;
    const pts = [0.85, 0.72, 0.58, 0.44, 0.3, 0.16, 0.05];
    const prog = Math.min(1, t * 1.3);
    const maxI = (pts.length - 1) * prog;
    const lx = gx + (gw / (pts.length - 1)) * maxI;
    const p0 = pts[Math.floor(maxI)];
    const p1 = pts[Math.min(pts.length - 1, Math.floor(maxI) + 1)];
    const ly = gy + gh * (p0 + (p1 - p0) * (maxI - Math.floor(maxI)));
    const lg = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    lg.addColorStop(0, '#ec4899');
    lg.addColorStop(1, '#10b981');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= Math.floor(maxI); i++) {
      const px = gx + (gw / (pts.length - 1)) * i;
      const py = gy + gh * pts[i];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(lx, ly, 7 + beatPulse * 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (scene.visual === 'ad-cta') {
    const y = 186 + slideUp;
    const brandImg = images.brand;
    if (brandImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(236, 72, 153, 0.5)';
      ctx.shadowBlur = 28;
      drawRoundedRect(ctx, cx - 44, y, 88, 88, 24);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 44, y, 88, 88);
      ctx.restore();
    }
    drawGlassCard(
      ctx,
      pad + 8,
      y + 106,
      cardW - 16,
      146,
      28,
      'rgba(236, 72, 153, 0.65)',
      'rgba(20, 12, 22, 0.84)',
      'rgba(10, 8, 12, 0.78)',
      'rgba(236, 72, 153, 0.28)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillText('InstaBoost Pro', cx, y + 148);
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('vijay-yomx.onrender.com', cx, y + 184);

    // Pulsing Install Free pill
    const pulse = 1 + Math.sin(globalTime * 4.5) * 0.03;
    ctx.save();
    ctx.translate(cx, y + 220);
    ctx.scale(pulse, pulse);
    const btnG = ctx.createLinearGradient(-128, -20, 128, 20);
    btnG.addColorStop(0, '#ec4899');
    btnG.addColorStop(1, '#9333ea');
    ctx.fillStyle = btnG;
    drawRoundedRect(ctx, -128, -20, 256, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('INSTALL FREE APP  ↗', 0, 6);
    ctx.restore();
  }
}

function drawLandscapeStoryOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  pad: number,
  scene: VideoScene,
  template: VideoTemplate,
  images: Record<string, HTMLImageElement>,
  t: number,
  globalTime: number,
  beatPulse: number,
  enterP: number
) {
  const cardW = W * 0.43;
  const cardX = W - pad - cardW;
  const cardY = H * 0.5 - 140 + (1 - easeOutCubic(enterP)) * 18;
  const cx = cardX + cardW / 2;

  if (scene.visual === 'ig-suspended') {
    drawGlassCard(ctx, cardX, cardY, cardW, 200, 26, 'rgba(251,113,133,0.52)');
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(cardX + 44, cardY + 58, 18 + beatPulse * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Instagram  ·  Now', cardX + 78, cardY + 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Outfit", sans-serif';
    ctx.fillText('Account suspended', cardX + 78, cardY + 86);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('180 days left to appeal officially', cardX + 78, cardY + 116);
    ctx.fillStyle = '#0095F6';
    drawRoundedRect(ctx, cardX + 32, cardY + 138, cardW - 64, 44, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tap Appeal in App', cx, cardY + 166);
    return;
  }

  if (scene.visual === 'ig-email') {
    drawGlassCard(ctx, cardX, cardY, cardW, 130, 24, 'rgba(16,185,129,0.55)');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓  VERIFIED OFFICIAL SENDER', cardX + 28, cardY + 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Outfit", sans-serif';
    ctx.fillText('no-reply@mail.instagram.com', cardX + 28, cardY + 78);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Check sender domain carefully', cardX + 28, cardY + 106);

    drawGlassCard(ctx, cardX, cardY + 148, cardW, 66, 20, 'rgba(244,63,94,0.55)');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✕  fake-unban@gmail.com — Ignore', cx, cardY + 188);
    return;
  }

  if (scene.visual === 'ig-appeal') {
    const submitted = t >= 0.7;
    drawGlassCard(
      ctx,
      cardX,
      cardY,
      cardW,
      200,
      26,
      submitted ? 'rgba(16,185,129,0.6)' : 'rgba(96,165,250,0.5)'
    );
    ctx.textAlign = 'center';
    ctx.fillStyle = submitted ? '#6ee7b7' : '#93c5fd';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted ? '✓  APPEAL UNDER REVIEW' : 'VERIFY 6-DIGIT OTP CODE',
      cx,
      cardY + 40
    );
    const digits = ['4', '8', '2', '9', '1', '5'];
    const bw = 62;
    const gap = 12;
    const startX = cx - (digits.length * bw + (digits.length - 1) * gap) / 2;
    const activeIdx = Math.floor(Math.min(1, t / 0.58) * digits.length);
    digits.forEach((d, i) => {
      const bx = startX + i * (bw + gap);
      const filled = i < activeIdx || t >= 0.6;
      ctx.fillStyle = filled ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.08)';
      drawRoundedRect(ctx, bx, cardY + 64, bw, 68, 12);
      ctx.fill();
      ctx.strokeStyle = submitted ? '#10b981' : '#60a5fa';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (filled) {
        ctx.fillStyle = '#fff';
        ctx.font = '800 30px "Outfit", sans-serif';
        ctx.fillText(d, bx + bw / 2, cardY + 109);
      }
    });
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted ? 'Typical official review: 24–72 hrs' : 'Submit cleanly inside Instagram',
      cx,
      cardY + 168
    );
    return;
  }

  if (scene.visual === 'ig-scam') {
    drawGlassCard(ctx, cardX, cardY, cardW, 200, 26, 'rgba(244,63,94,0.5)');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@fake_recovery_team · Scam DM', cardX + 28, cardY + 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.fillText('“₹500 bhejo + password do,', cardX + 28, cardY + 96);
    ctx.fillText('10 min mein ID unban!”', cardX + 28, cardY + 128);
    if (t > 0.16) {
      const sp = Math.min(1, (t - 0.16) * 4);
      ctx.save();
      ctx.translate(cx + 12, cardY + 112);
      ctx.rotate(-0.14);
      const s = 1.6 - 0.6 * easeOutBack(sp);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(225,29,72,0.94)';
      drawRoundedRect(ctx, -124, -30, 248, 60, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '900 26px "Outfit", sans-serif';
      ctx.fillText('SCAM · BLOCK', 0, 10);
      ctx.restore();
    }
    return;
  }

  if (scene.visual === 'ig-restored') {
    const chips = [
      { label: 'Two-Factor Auth (2FA)', onAt: 0.14 },
      { label: 'Risky Bot Apps Removed', onAt: 0.36 },
      { label: 'Backup Email & Phone Linked', onAt: 0.58 },
    ];
    chips.forEach((chip, i) => {
      const cy = cardY + i * 74;
      const isOn = t >= chip.onAt;
      drawGlassCard(ctx, cardX, cy, cardW, 60, 20, isOn ? 'rgba(16,185,129,0.58)' : 'rgba(255,255,255,0.2)');
      ctx.textAlign = 'left';
      ctx.fillStyle = isOn ? '#fff' : '#d4d4d8';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(chip.label, cardX + 26, cy + 36);
      const tx = cardX + cardW - 76;
      ctx.fillStyle = isOn ? '#10b981' : 'rgba(255,255,255,0.2)';
      drawRoundedRect(ctx, tx, cy + 16, 52, 28, 14);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(isOn ? tx + 38 : tx + 14, cy + 30, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }

  if (scene.visual === 'cta' && template.id === 'account-suspended') {
    const brandImg = images.brand;
    drawGlassCard(ctx, cardX, cardY, cardW, 210, 28, 'rgba(253,230,138,0.48)');
    if (brandImg) {
      ctx.save();
      drawRoundedRect(ctx, cx - 34, cardY + 24, 68, 68, 20);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 34, cardY + 24, 68, 68);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '800 26px "Outfit", sans-serif';
    ctx.fillText(scene.cardHighlight || 'Save · Share · Follow', cx, cardY + 132);
    const pills = ['Save', 'Share', 'Follow'];
    const pw = (cardW - 84) / 3;
    pills.forEach((p, i) => {
      const px = cardX + 28 + i * (pw + 14);
      ctx.fillStyle = `rgba(255,255,255,${0.14 + 0.06 * Math.sin(globalTime * 2.5 + i)})`;
      drawRoundedRect(ctx, px, cardY + 150, pw, 42, 21);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(p, px + pw / 2, cardY + 177);
    });
    return;
  }

  // Landscape 16:9 overlays for InstaBoost Pro Official Promo Ad
  if (scene.visual === 'ad-cta' || scene.visual === 'ad-brand') {
    const brandImg = images.brand;
    drawGlassCard(ctx, cardX, cardY, cardW, 230, 28, 'rgba(236,72,153,0.6)');
    if (brandImg) {
      ctx.save();
      drawRoundedRect(ctx, cx - 38, cardY + 24, 76, 76, 22);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 38, cardY + 24, 76, 76);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '800 28px "Outfit", sans-serif';
    ctx.fillText('InstaBoost Pro', cx, cardY + 136);
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('vijay-yomx.onrender.com', cx, cardY + 168);
    ctx.fillStyle = '#ec4899';
    drawRoundedRect(ctx, cx - 110, cardY + 182, 220, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.visual === 'ad-cta' ? 'INSTALL FREE APP ↗' : '0% Bots · 100% Safe', cx, cardY + 205);
    return;
  }

  if (scene.visual.startsWith('ad-')) {
    const items =
      scene.visual === 'ad-safe'
        ? ['No Instagram Password', 'Zero Bots or Auto-Follow', 'Safe Google Sign-In']
        : scene.visual === 'ad-features'
          ? ['AI Captions & Hashtags', 'Reels Hub & Discovery', 'HD Video Studio']
          : scene.visual === 'ad-growth'
            ? ['Daily Organic Tasks', 'Live Follower Graph (+890)', 'Consistent Streaks']
            : ['0% Bots · 100% Organic', 'Real Indian Community', 'Free & Safe App'];
    drawGlassCard(ctx, cardX, cardY, cardW, 224, 26, 'rgba(236,72,153,0.48)');
    items.forEach((txt, i) => {
      const iy = cardY + 54 + i * 58;
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(cardX + 38, iy - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(txt, cardX + 60, iy);
    });
  }
}

function drawStandardShowcase(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scene: VideoScene,
  bullets: string[],
  titleText: string,
  images: Record<string, HTMLImageElement>,
  accA: string,
  accB: string,
  globalTime: number,
  t: number,
  beatPulse: number
) {
  if (scene.visual === 'reels') {
    const imgs = [images.travel, images.lifestyle, images.fashion];
    const gap = 16;
    const rw = (w - 48 - gap * 2) / 3;
    const rh = h - 56;
    imgs.forEach((im, i) => {
      const rx = x + 24 + i * (rw + gap);
      const lift = Math.sin(globalTime * 2.4 + i * 1.2) * 6;
      const ry = y + 28 + lift;
      ctx.save();
      drawRoundedRect(ctx, rx, ry, rw, rh, 20);
      ctx.clip();
      if (im) ctx.drawImage(im, rx, ry, rw, rh);
      else {
        const g = ctx.createLinearGradient(rx, ry, rx, ry + rh);
        g.addColorStop(0, accA);
        g.addColorStop(1, accB);
        ctx.fillStyle = g;
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.restore();

      const pr = 21 + beatPulse * 4;
      ctx.fillStyle = hexToRgba(accA, 0.9);
      ctx.beginPath();
      ctx.arc(rx + rw / 2, ry + rh / 2, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(rx + rw / 2 - 5, ry + rh / 2 - 8);
      ctx.lineTo(rx + rw / 2 + 10, ry + rh / 2);
      ctx.lineTo(rx + rw / 2 - 5, ry + rh / 2 + 8);
      ctx.closePath();
      ctx.fill();
    });
    return;
  }

  if (scene.visual === 'myth') {
    ctx.textAlign = 'left';
    const items = [
      { tag: '✕  MYTH', bg: 'rgba(244,63,94,0.22)', fg: '#fda4af', txt: bullets[0] || titleText },
      { tag: '✓  FACT', bg: 'rgba(16,185,129,0.22)', fg: '#6ee7b7', txt: bullets[1] || bullets[0] || '' },
    ];
    items.forEach((it, i) => {
      const ry = y + 36 + i * 172;
      ctx.fillStyle = it.bg;
      drawRoundedRect(ctx, x + 28, ry, w - 56, 146, 22);
      ctx.fill();
      ctx.fillStyle = it.fg;
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(it.tag, x + 50, ry + 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 24px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      wrapTextLines(ctx, it.txt, w - 104)
        .slice(0, 2)
        .forEach((ln, li) => ctx.fillText(ln, x + 50, ry + 84 + li * 34));
    });
    return;
  }

  if (scene.visual === 'tracker') {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIVE ORGANIC GROWTH', x + 32, y + 50);

    const num = Math.round(1240 + 890 * Math.min(1, t * 1.25));
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 48px "Outfit", sans-serif';
    ctx.fillText(num.toLocaleString(), x + 32, y + 106);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`+${num - 1240} ↑`, x + 204, y + 100);

    const gx = x + 32;
    const gy = y + 148;
    const gw = w - 64;
    const gh = h - 196;
    const pts = [0.82, 0.72, 0.58, 0.5, 0.34, 0.22, 0.08];
    const prog = Math.min(1, t * 1.35);
    const maxI = (pts.length - 1) * prog;
    const lx = gx + (gw / (pts.length - 1)) * maxI;
    const p0 = pts[Math.floor(maxI)];
    const p1 = pts[Math.min(pts.length - 1, Math.floor(maxI) + 1)];
    const ly = gy + gh * (p0 + (p1 - p0) * (maxI - Math.floor(maxI)));

    const fillG = ctx.createLinearGradient(0, gy, 0, gy + gh);
    fillG.addColorStop(0, hexToRgba(accA, 0.45));
    fillG.addColorStop(1, hexToRgba(accB, 0));
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    for (let i = 0; i <= Math.floor(maxI); i++) {
      ctx.lineTo(gx + (gw / (pts.length - 1)) * i, gy + gh * pts[i]);
    }
    ctx.lineTo(lx, ly);
    ctx.lineTo(lx, gy + gh);
    ctx.closePath();
    ctx.fillStyle = fillG;
    ctx.fill();

    const lineG = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    lineG.addColorStop(0, accA);
    lineG.addColorStop(1, accB);
    ctx.strokeStyle = lineG;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= Math.floor(maxI); i++) {
      const px = gx + (gw / (pts.length - 1)) * i;
      const py = gy + gh * pts[i];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = accA;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(lx, ly, 8 + beatPulse * 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    return;
  }

  if (scene.visual === 'cta') {
    const cx = x + w / 2;
    const brandImg = images.brand;
    if (brandImg) {
      ctx.save();
      drawRoundedRect(ctx, cx - 48, y + 46, 96, 96, 26);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 48, y + 46, 96, 96);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Outfit", sans-serif';
    ctx.fillText(scene.cardHighlight || 'Save & Share', cx, y + 190);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Grow organically without risk', cx, y + 226);

    const actions = [
      { label: 'Like', color: '#f43f5e' },
      { label: 'Share', color: '#38bdf8' },
      { label: 'Save', color: '#f59e0b' },
    ];
    const bw = (w - 84 - 24) / 3;
    actions.forEach((a, i) => {
      const bx = x + 42 + i * (bw + 12);
      const lift = Math.sin(globalTime * 2.8 + i * 1.1) * 4;
      const by = y + 278 + lift;
      ctx.fillStyle = hexToRgba(a.color, 0.22);
      drawRoundedRect(ctx, bx, by, bw, 66, 22);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(a.color, 0.65);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(a.label, bx + bw / 2, by + 40);
    });
    return;
  }

  // Clean frosted 3-row bullet list
  const rows = bullets.slice(0, 3);
  rows.forEach((b, i) => {
    const ry = y + 42 + i * 112;
    const rowAlpha = Math.max(0.22, Math.min(1, t * 5.2 - i * 0.25));
    ctx.save();
    ctx.globalAlpha = rowAlpha;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedRect(ctx, x + 28, ry, w - 56, 88, 22);
    ctx.fill();

    const badgeG = ctx.createLinearGradient(x + 48, ry + 20, x + 96, ry + 68);
    badgeG.addColorStop(0, accA);
    badgeG.addColorStop(1, accB);
    ctx.fillStyle = badgeG;
    drawRoundedRect(ctx, x + 48, ry + 20, 48, 48, 15);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 21px "Outfit", sans-serif';
    ctx.fillText(`0${i + 1}`, x + 72, ry + 51);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const shortB = b.length > 32 ? `${b.slice(0, 31)}…` : b;
    ctx.fillText(shortB, x + 114, ry + 51);
    ctx.restore();
  });
}

function drawFloatingCaptions(
  ctx: CanvasRenderingContext2D,
  scriptText: string,
  W: number,
  H: number,
  pad: number,
  portrait: boolean,
  progress: number,
  accA: string,
  accB: string,
  pillText: string
) {
  const words = scriptText.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const wordsPerPage = portrait ? 4 : 7;
  const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
  const pageStart = Math.floor(activeWordIdx / wordsPerPage) * wordsPerPage;
  const pageWords = words.slice(pageStart, pageStart + wordsPerPage);
  const localActive = activeWordIdx - pageStart;

  const fontSize = portrait ? 38 : 30;
  ctx.font = `900 ${fontSize}px "Outfit", "Noto Sans Devanagari", sans-serif`;
  ctx.textBaseline = 'middle';

  const maxW = W - pad * 2 - 20;
  const spaceW = ctx.measureText(' ').width + 14;
  const wordWidths = pageWords.map((wd) => ctx.measureText(wd).width);
  const totalW =
    wordWidths.reduce((a, b) => a + b, 0) + Math.max(0, pageWords.length - 1) * spaceW;

  const fitScale = totalW > maxW ? maxW / totalW : 1;
  const yCenter = portrait ? H - 144 : H - 88;

  ctx.save();
  ctx.translate(W / 2, yCenter);
  ctx.scale(fitScale, fitScale);

  let curX = -totalW / 2;
  pageWords.forEach((wd, idx) => {
    const ww = wordWidths[idx];
    const isActive = idx === localActive;
    if (isActive) {
      const pg = ctx.createLinearGradient(curX - 12, -26, curX + ww + 12, 26);
      pg.addColorStop(0, accA);
      pg.addColorStop(1, accB);
      ctx.save();
      ctx.shadowColor = hexToRgba(accA, 0.72);
      ctx.shadowBlur = 22;
      ctx.fillStyle = pg;
      drawRoundedRect(ctx, curX - 12, -fontSize * 0.7, ww + 24, fontSize * 1.4, 15);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = pillText;
      ctx.textAlign = 'left';
      ctx.fillText(wd, curX, 2);
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 10;
      ctx.textAlign = 'left';
      ctx.strokeText(wd, curX, 2);
      ctx.fillStyle = idx < localActive ? '#ffffff' : 'rgba(255,255,255,0.86)';
      ctx.fillText(wd, curX, 2);
      ctx.restore();
    }
    curX += ww + spaceW;
  });

  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}
