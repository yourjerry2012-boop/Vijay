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
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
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

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 41) % 100) / 100,
  y: ((i * 59) % 100) / 100,
  r: 2.5 + (i % 4) * 2.5,
  speed: 0.025 + (i % 5) * 0.012,
  drift: (i % 2 === 0 ? 1 : -1) * (0.01 + (i % 3) * 0.006),
  phase: i * 1.4,
}));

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

const IG_PHONE_VISUALS = new Set([
  'ig-suspended',
  'ig-email',
  'ig-appeal',
  'ig-scam',
  'ig-restored',
]);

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
  const isPhoneScene = IG_PHONE_VISUALS.has(scene.visual);

  const beatPhase = (globalTime * (bpm / 60)) % 1;
  const beatPulse = isPlaying ? Math.pow(1 - beatPhase, 3) : 0.1;

  const enterP = Math.min(1, sceneElapsed / 0.36);
  const popScale = 0.92 + 0.08 * easeOutBack(enterP);
  const exitAlpha = Math.min(1, (sceneDur - sceneElapsed) / 0.22);
  const contentAlpha = Math.max(0, Math.min(Math.min(1, sceneElapsed / 0.16), exitAlpha));

  // Subtle camera shake when the SCAM stamp slams down
  let shakeX = 0;
  let shakeY = 0;
  if (scene.visual === 'ig-scam' && t > 0.22 && t < 0.38) {
    const intensity = (1 - (t - 0.22) / 0.16) * 9;
    shakeX = Math.sin(globalTime * 80) * intensity;
    shakeY = Math.cos(globalTime * 95) * intensity;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Cinematic obsidian gradient base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(0.5, theme.bgMid);
  bg.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  // 2. Full-bleed Ken Burns photo backdrop
  const bgKeys = ['hero', 'travel', 'lifestyle', 'fashion'];
  const bgImg = images[bgKeys[sceneIdx % bgKeys.length]] || images.hero;
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = isPhoneScene ? 0.24 : 0.34 + beatPulse * 0.05;
    const zoom = 1.06 + t * 0.1 + beatPulse * 0.015;
    const panX = Math.sin(t * Math.PI + sceneIdx) * 14;
    const imgAspect = bgImg.width / bgImg.height;
    const boxAspect = W / H;
    let dw = W * zoom;
    let dh = H * zoom;
    if (imgAspect > boxAspect) dw = dh * imgAspect;
    else dh = dw / imgAspect;
    ctx.drawImage(bgImg, (W - dw) / 2 + panX, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // 3. Soft cinematic ambient glow
  const g1 = ctx.createRadialGradient(
    W * (0.22 + 0.08 * Math.sin(globalTime * 0.5)),
    H * 0.25,
    10,
    W * 0.25,
    H * 0.25,
    W * 0.72
  );
  g1.addColorStop(0, hexToRgba(accA, isPhoneScene ? 0.24 + beatPulse * 0.08 : 0.32 + beatPulse * 0.12));
  g1.addColorStop(1, hexToRgba(accA, 0));
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(
    W * 0.78,
    H * 0.72,
    10,
    W * 0.78,
    H * 0.72,
    W * 0.68
  );
  g2.addColorStop(0, hexToRgba(accB, isPhoneScene ? 0.22 + beatPulse * 0.06 : 0.34 + beatPulse * 0.1));
  g2.addColorStop(1, hexToRgba(accB, 0));
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Dark vignette for crisp creator legibility
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, 'rgba(4,4,8,0.72)');
  scrim.addColorStop(0.35, 'rgba(4,4,8,0.28)');
  scrim.addColorStop(0.75, 'rgba(4,4,8,0.45)');
  scrim.addColorStop(1, 'rgba(4,4,8,0.88)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  if (theme.showGrid) {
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
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 32, horizon);
      ctx.lineTo(W / 2 + i * 160, H);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle floating bokeh
  ctx.save();
  PARTICLES.forEach((p) => {
    const py = ((p.y - globalTime * p.speed) % 1 + 1) % 1;
    const px = ((p.x + Math.sin(globalTime * 0.7 + p.phase) * p.drift) % 1 + 1) % 1;
    const alpha = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(globalTime * 2 + p.phase));
    ctx.fillStyle = hexToRgba(theme.particleColor, alpha);
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // 4. Ultra-clean top Instagram Story progress bar
  const segGap = 6;
  const segTotalW = W - pad * 2;
  const segW = (segTotalW - segGap * (sceneCount - 1)) / sceneCount;
  const segY = portrait ? 28 : 22;
  for (let i = 0; i < sceneCount; i++) {
    const sx = pad + i * (segW + segGap);
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    drawRoundedRect(ctx, sx, segY, segW, 4, 2);
    ctx.fill();
    if (i < sceneIdx || (i === sceneIdx && t > 0)) {
      const fillW = i < sceneIdx ? segW : segW * t;
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, sx, segY, Math.max(3, fillW), 4, 2);
      ctx.fill();
    }
  }

  // Tiny subtle brand watermark (keeps focus on the real phone video!)
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 16px "Outfit", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('InstaBoost Pro', pad, segY + 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${scene.step} / ${String(sceneCount).padStart(2, '0')}`, W - pad, segY + 30);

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

  if (portrait && isPhoneScene) {
    // -------------------------------------------------------------
    // REALISTIC FULL-HEIGHT SMARTPHONE SCREEN-RECORDING LAYOUT (9:16)
    // -------------------------------------------------------------
    const centerX = W / 2;

    // Minimal punchy top headline above phone
    ctx.save();
    ctx.translate(centerX, 118);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'center';
    ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = accA;
    ctx.fillText(scene.kicker.toUpperCase(), 0, -28);

    ctx.font = '800 40px "Outfit", "Noto Sans Devanagari", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffffff';
    const shortTitle = titleText.length > 28 ? `${titleText.slice(0, 27)}…` : titleText;
    ctx.fillText(shortTitle, 0, 14);
    ctx.restore();

    // Realistic Tall iPhone Bezel Mockup filling center of the Reel!
    const phoneW = 540;
    const phoneH = 820;
    const phoneX = (W - phoneW) / 2;
    const phoneY = 178;
    const zoomIn = 1 + t * 0.025 + (scene.visual === 'ig-suspended' && t > 0.56 ? 0.025 : 0);

    ctx.save();
    ctx.translate(W / 2, phoneY + phoneH / 2);
    ctx.scale(zoomIn * (0.95 + 0.05 * easeOutCubic(enterP)), zoomIn * (0.95 + 0.05 * easeOutCubic(enterP)));
    ctx.translate(-W / 2, -(phoneY + phoneH / 2));

    drawRealisticPhoneBody(ctx, phoneX, phoneY, phoneW, phoneH, scene.step, accA, accB, beatPulse);
    drawRealisticPhoneContent(
      ctx,
      phoneX + 18,
      phoneY + 66,
      phoneW - 36,
      phoneH - 102,
      scene,
      images,
      t,
      globalTime,
      beatPulse,
      voiceLang
    );
    ctx.restore();
  } else if (!portrait && isPhoneScene) {
    // LANDSCAPE 16:9: Left crisp story headline + Right realistic tall phone mockup
    const leftW = W * 0.48;
    ctx.save();
    ctx.translate(pad, 210);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'left';
    ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = accA;
    ctx.fillText(scene.kicker.toUpperCase(), 0, 0);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 46px "Outfit", "Noto Sans Devanagari", sans-serif';
    const lines = wrapTextLines(ctx, titleText, leftW).slice(0, 2);
    let cy = 58;
    lines.forEach((ln) => {
      ctx.fillText(ln, 0, cy);
      cy += 56;
    });
    cy += 18;
    ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    bullets.slice(0, 3).forEach((b, i) => {
      const ba = Math.max(0.25, Math.min(1, (sceneElapsed - i * 0.25) / 0.3));
      ctx.save();
      ctx.globalAlpha = contentAlpha * ba;
      ctx.fillStyle = accA;
      ctx.beginPath();
      ctx.arc(8, cy - 7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(b, 24, cy);
      ctx.restore();
      cy += 42;
    });
    ctx.restore();

    const phoneW = 360;
    const phoneH = 548;
    const phoneX = W - pad - phoneW - 24;
    const phoneY = 76;
    drawRealisticPhoneBody(ctx, phoneX, phoneY, phoneW, phoneH, scene.step, accA, accB, beatPulse);
    drawRealisticPhoneContent(
      ctx,
      phoneX + 14,
      phoneY + 52,
      phoneW - 28,
      phoneH - 80,
      scene,
      images,
      t,
      globalTime,
      beatPulse,
      voiceLang
    );
  } else if (portrait) {
    // Standard Portrait Reel Layout (non-phone templates: growth tips, hooks, etc.)
    const centerX = W / 2;
    ctx.save();
    ctx.translate(centerX, 185);
    ctx.scale(popScale, popScale);
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    const kickW = Math.min(W - pad * 2, ctx.measureText(scene.kicker.toUpperCase()).width + 44);
    const kg = ctx.createLinearGradient(-kickW / 2, 0, kickW / 2, 0);
    kg.addColorStop(0, accA);
    kg.addColorStop(1, accB);
    ctx.fillStyle = kg;
    drawRoundedRect(ctx, -kickW / 2, -20, kickW, 40, 20);
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.textAlign = 'center';
    ctx.fillText(scene.kicker.toUpperCase(), 0, 6);
    ctx.restore();

    ctx.save();
    ctx.translate(centerX, 275);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'center';
    ctx.font = '800 54px "Outfit", "Noto Sans Devanagari", sans-serif';
    ctx.shadowColor = hexToRgba(accA, 0.5);
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    const titleLines = wrapTextLines(ctx, titleText, W - pad * 2).slice(0, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, 0, idx * 66);
    });
    ctx.restore();

    const cardW = W - pad * 2;
    const cardH = 440;
    const cardX = pad;
    const cardY = titleLines.length > 1 ? 425 : 375;
    const floatY = Math.sin(globalTime * 2) * 5;

    ctx.save();
    ctx.shadowColor = hexToRgba(accA, 0.42 + beatPulse * 0.25);
    ctx.shadowBlur = 34 + beatPulse * 20;
    ctx.fillStyle = 'rgba(12, 12, 18, 0.86)';
    drawRoundedRect(ctx, cardX, cardY + floatY, cardW, cardH, 32);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = hexToRgba(accA, 0.72);
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cardX, cardY + floatY, cardW, cardH, 32);
    ctx.stroke();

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
    // Standard Landscape Layout
    const leftW = W * 0.48;
    ctx.save();
    ctx.translate(pad, 155);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'left';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = accA;
    ctx.fillText(scene.kicker.toUpperCase(), 0, 0);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 48px "Outfit", "Noto Sans Devanagari", sans-serif';
    const titleLines = wrapTextLines(ctx, titleText, leftW).slice(0, 2);
    let cy = 60;
    titleLines.forEach((ln) => {
      ctx.fillText(ln, 0, cy);
      cy += 58;
    });
    cy += 18;
    ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    bullets.slice(0, 3).forEach((b, i) => {
      const ba = Math.max(0.25, Math.min(1, (sceneElapsed - i * 0.25) / 0.35));
      ctx.save();
      ctx.globalAlpha = contentAlpha * ba;
      ctx.fillStyle = accA;
      ctx.beginPath();
      ctx.arc(10, cy - 8, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(b, 26, cy);
      ctx.restore();
      cy += 42;
    });
    ctx.restore();

    const cardX = W * 0.54;
    const cardY = 120 + Math.sin(globalTime * 2) * 5;
    const cardW = W - pad - cardX;
    const cardH = 395;
    ctx.fillStyle = 'rgba(12, 12, 18, 0.86)';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accA, 0.65);
    ctx.lineWidth = 2;
    ctx.stroke();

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

  // 5. Floating CapCut-Style Karaoke Captions (NO bulky dark rectangle box!)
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

  // 6. Subtle slim bottom beat bar
  const barCount = portrait ? 28 : 44;
  const barAreaW = W - pad * 2;
  const barStep = barAreaW / barCount;
  const barBaseY = H - (portrait ? 34 : 20);
  for (let i = 0; i < barCount; i++) {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
    const wave = isPlaying
      ? 0.2 + 0.8 * Math.abs(Math.sin(globalTime * 7 + i * 0.5)) * (1 - centerDist * 0.45)
      : 0.14;
    const bh = 4 + (wave + beatPulse * 0.4) * 18;
    const barG = ctx.createLinearGradient(0, barBaseY - bh, 0, barBaseY);
    barG.addColorStop(0, accA);
    barG.addColorStop(1, accB);
    ctx.fillStyle = barG;
    ctx.globalAlpha = 0.72;
    drawRoundedRect(ctx, pad + i * barStep + 2, barBaseY - bh, Math.max(3, barStep - 5), bh, 3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Quick crisp flash on scene cut
  if (sceneElapsed < 0.2 && isPlaying) {
    ctx.fillStyle = hexToRgba('#ffffff', (1 - sceneElapsed / 0.2) * 0.22);
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

function drawRealisticPhoneBody(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  step: string,
  accA: string,
  accB: string,
  beatPulse: number
) {
  // Subtle ambient phone shadow + rim glow
  ctx.save();
  ctx.shadowColor = hexToRgba(accA, 0.35 + beatPulse * 0.2);
  ctx.shadowBlur = 46;
  ctx.fillStyle = '#09090c';
  drawRoundedRect(ctx, x, y, w, h, 46);
  ctx.fill();
  ctx.restore();

  // Metallic titanium frame border
  const rim = ctx.createLinearGradient(x, y, x + w, y + h);
  rim.addColorStop(0, 'rgba(255,255,255,0.42)');
  rim.addColorStop(0.5, hexToRgba(accA, 0.35));
  rim.addColorStop(1, hexToRgba(accB, 0.45));
  ctx.strokeStyle = rim;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x, y, w, h, 46);
  ctx.stroke();

  // OLED inner screen
  ctx.fillStyle = '#050507';
  drawRoundedRect(ctx, x + 7, y + 7, w - 14, h - 14, 40);
  ctx.fill();

  // Realistic iOS Status Bar (time, Dynamic Island, 5G & Battery)
  const topY = y + 34;
  ctx.fillStyle = '#f4f4f5';
  ctx.textAlign = 'left';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  const times = ['9:41', '9:42', '9:44', '9:46', '9:58', '10:02'];
  const timeIdx = Math.max(0, (parseInt(step, 10) || 1) - 1) % times.length;
  ctx.fillText(times[timeIdx], x + 32, topY);

  // Dynamic Island pill
  ctx.fillStyle = '#000000';
  drawRoundedRect(ctx, x + w / 2 - 48, y + 18, 96, 26, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Camera lens glint inside Dynamic Island
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 28, y + 31, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 5G + Battery icon on right
  ctx.fillStyle = '#f4f4f5';
  ctx.textAlign = 'right';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('5G', x + w - 66, topY - 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, x + w - 58, topY - 12, 26, 13, 3);
  ctx.stroke();
  ctx.fillStyle = '#22c55e';
  drawRoundedRect(ctx, x + w - 55, topY - 9, 18, 7, 1.5);
  ctx.fill();

  // Bottom iOS home indicator bar
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  drawRoundedRect(ctx, x + w / 2 - 64, y + h - 18, 128, 5, 2.5);
  ctx.fill();
}

function drawTouchCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ripplePhase: number,
  pressed: boolean
) {
  ctx.save();
  // Expanding touch ripple
  if (ripplePhase >= 0 && ripplePhase <= 1) {
    ctx.strokeStyle = `rgba(255,255,255,${(1 - ripplePhase) * 0.85})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 16 + ripplePhase * 42, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Translucent finger tap ring
  ctx.fillStyle = pressed ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.58)';
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, pressed ? 13 : 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawRealisticPhoneContent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scene: VideoScene,
  images: Record<string, HTMLImageElement>,
  t: number,
  globalTime: number,
  beatPulse: number,
  _voiceLang: 'hinglish' | 'hi' | 'en'
) {
  const cx = x + w / 2;
  const scale = w / 504; // Automatically scales crisply for both 9:16 and 16:9!

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sw = 504;
  const sh = h / scale;
  const scx = sw / 2;

  // Clip cleanly inside OLED display bounds
  drawRoundedRect(ctx, 0, 0, sw, sh, 20);
  ctx.clip();

  if (scene.visual === 'ig-suspended') {
    // Top fake app bar
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 56, sw, 1);
    ctx.fillStyle = '#a1a1aa';
    ctx.textAlign = 'left';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('←', 26, 36);
    ctx.textAlign = 'right';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#71717a';
    ctx.fillText('Illustrative Example', sw - 24, 34);

    // Big red alert circle + warning icon
    ctx.save();
    ctx.fillStyle = 'rgba(244,63,94,0.16)';
    ctx.beginPath();
    ctx.arc(scx, 148, 52 + beatPulse * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(scx, 148, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.textAlign = 'center';
    ctx.font = '800 42px "Outfit", sans-serif';
    ctx.fillText('!', scx, 163);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 33px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('We suspended your account', scx, 248);

    // Example handle chip
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedRect(ctx, scx - 132, 272, 264, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@creator.demo · Suspended', scx, 299);

    // Countdown card
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    drawRoundedRect(ctx, 32, 344, sw - 64, 112, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fcd34d';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('⏱  180 days left to appeal', 58, 386);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('If you think this was a mistake, tap', 58, 418);
    ctx.fillText('Appeal directly inside the official app.', 58, 442);

    // Authentic Instagram Blue Appeal button
    const btnY = 508;
    const btnH = 68;
    const isPressed = t > 0.56 && t < 0.72;
    ctx.save();
    ctx.translate(scx, btnY + btnH / 2);
    ctx.scale(isPressed ? 0.95 : 1, isPressed ? 0.95 : 1);
    ctx.fillStyle = '#0095F6';
    drawRoundedRect(ctx, -(sw - 64) / 2, -btnH / 2, sw - 64, btnH, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Appeal', 0, 9);
    ctx.restore();

    // Secondary muted button below
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, 32, 594, sw - 64, 56, 16);
    ctx.fill();
    ctx.fillStyle = '#a1a1aa';
    ctx.textAlign = 'center';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Download your information', scx, 629);

    // Animated floating finger cursor gliding to Appeal button and tapping!
    const moveP = easeOutCubic(Math.min(1, t / 0.52));
    const curX = scx + 120 * (1 - moveP) + 28;
    const curY = 660 - (660 - (btnY + btnH / 2 + 4)) * moveP;
    const rip = t > 0.55 ? ((t - 0.55) * 2.4) % 1 : -1;
    drawTouchCursor(ctx, curX, curY, rip, isPressed);
  } else if (scene.visual === 'ig-email') {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = '800 28px "Outfit", sans-serif';
    ctx.fillText('Inbox', 28, 42);
    ctx.fillStyle = '#71717a';
    ctx.textAlign = 'right';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Check sender first!', sw - 26, 38);

    // Search bar pill
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedRect(ctx, 24, 62, sw - 48, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#a1a1aa';
    ctx.textAlign = 'left';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🔍  Search “instagram”', 46, 93);

    // Real Verified Meta Email Card
    const card1Slide = easeOutCubic(Math.min(1, t * 2.8));
    ctx.save();
    ctx.translate(0, (1 - card1Slide) * 40);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    drawRoundedRect(ctx, 24, 134, sw - 48, 248, 24);
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 46, 158, 212, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#04120c';
    ctx.textAlign = 'center';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓ VERIFIED REAL MAIL', 152, 181);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('no-reply@mail.instagram.com', 46, 232);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Subject: Review your account status', 46, 268);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Check Settings → Accounts Center or', 46, 306);
    ctx.fillText('open the Instagram app directly.', 46, 332);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Domain matched: mail.instagram.com', 46, 362);
    ctx.restore();

    // Fake Phishing Email Card below
    const card2Alpha = Math.max(0.15, Math.min(1, t * 2.5 - 0.35));
    ctx.save();
    ctx.globalAlpha = card2Alpha;
    ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
    drawRoundedRect(ctx, 24, 412, sw - 48, 206, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    drawRoundedRect(ctx, 46, 436, 224, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✕ FAKE PHISHING MAIL', 158, 459);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('meta-unban99@gmail.com', 46, 508);
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“Click here to enter password fast!”', 46, 544);
    ctx.fillStyle = '#fb7185';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('⚠ Delete immediately — do NOT click', 46, 584);
    ctx.restore();
  } else if (scene.visual === 'ig-appeal') {
    // Live OTP & Appeal Submission screen!
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillText('Confirm It’s You', scx, 68);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Enter the 6-digit code sent to your', scx, 102);
    ctx.fillText('registered email / phone number', scx, 128);

    // 6 Animated OTP boxes typing in one-by-one!
    const digits = ['4', '8', '2', '9', '1', '5'];
    const boxW = 62;
    const gap = 12;
    const totalW = digits.length * boxW + (digits.length - 1) * gap;
    const startX = (sw - totalW) / 2;
    const activeIdx = Math.floor(Math.min(1, t / 0.56) * digits.length);

    digits.forEach((d, i) => {
      const bx = startX + i * (boxW + gap);
      const by = 164;
      const filled = i < activeIdx || t >= 0.58;
      const isCurrent = i === activeIdx && t < 0.58;
      ctx.fillStyle = filled ? 'rgba(0,149,246,0.16)' : 'rgba(255,255,255,0.06)';
      drawRoundedRect(ctx, bx, by, boxW, 74, 14);
      ctx.fill();
      ctx.strokeStyle = filled || isCurrent ? '#0095F6' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isCurrent ? 3 : 2;
      ctx.stroke();

      if (filled) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 34px "Outfit", sans-serif';
        ctx.fillText(d, bx + boxW / 2, by + 49);
      } else if (isCurrent && Math.sin(globalTime * 10) > 0) {
        ctx.fillStyle = '#0095F6';
        ctx.fillRect(bx + boxW / 2 - 1.5, by + 20, 3, 34);
      }
    });

    // Live Appeal Timeline Steps inside phone
    const steps = [
      { label: 'Phone / Email OTP Verified', done: t >= 0.54 },
      { label: 'Honest Review Details Sent', done: t >= 0.68 },
      { label: 'Queued For Official Review', done: t >= 0.8 },
    ];
    steps.forEach((st, i) => {
      const sy = 286 + i * 74;
      ctx.fillStyle = st.done ? 'rgba(16,185,129,0.14)' : 'rgba(255,255,255,0.04)';
      drawRoundedRect(ctx, 28, sy, sw - 56, 60, 16);
      ctx.fill();
      ctx.strokeStyle = st.done ? 'rgba(16,185,129,0.55)' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = st.done ? '#10b981' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(62, sy + 30, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 17px sans-serif';
      ctx.fillText(st.done ? '✓' : `${i + 1}`, 62, sy + 36);

      ctx.textAlign = 'left';
      ctx.fillStyle = st.done ? '#ffffff' : '#a1a1aa';
      ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.label, 92, sy + 36);
    });

    // Bottom button turning from Blue -> Emerald Review Submitted!
    const submitted = t >= 0.72;
    ctx.fillStyle = submitted ? '#10b981' : '#0095F6';
    drawRoundedRect(ctx, 28, 534, sw - 56, 66, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted ? '✓ Appeal Submitted · Under Review' : 'Submit Appeal',
      scx,
      575
    );

    ctx.fillStyle = '#71717a';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Typical official review time: 24–72 hours', scx, 634);
  } else if (scene.visual === 'ig-scam') {
    // Realistic Dark Instagram DM Chat Thread!
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 68, sw, 1);

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(54, 34, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('?', 54, 41);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@fake_recovery_team', 88, 30);
    ctx.fillStyle = '#fb7185';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Not verified · Unknown sender', 88, 51);

    // Incoming scam DM bubble
    ctx.fillStyle = '#26262e';
    drawRoundedRect(ctx, 26, 114, sw - 96, 162, 24);
    ctx.fill();
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Bhai ₹500 bhejo + password', 52, 164);
    ctx.fillText('send karo… 10 min mein ID', 52, 198);
    ctx.fillText('unban kara dunga 100% ✅', 52, 232);

    // User's smart reply bubble
    if (t > 0.35) {
      ctx.fillStyle = '#0095F6';
      drawRoundedRect(ctx, 168, 306, sw - 194, 62, 22);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('No! Scam alert 🚫', 168 + (sw - 194) / 2, 344);
    }

    // Slammed Red SCAM · BLOCK stamp!
    const stampP = Math.max(0, Math.min(1, (t - 0.16) * 4));
    if (stampP > 0) {
      ctx.save();
      ctx.translate(scx + 12, 200);
      ctx.rotate(-0.18);
      const sScale = 1.8 - 0.8 * easeOutBack(stampP);
      ctx.scale(sScale, sScale);
      ctx.fillStyle = 'rgba(225, 29, 72, 0.94)';
      drawRoundedRect(ctx, -138, -36, 276, 72, 14);
      ctx.fill();
      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '900 32px "Outfit", sans-serif';
      ctx.fillText('SCAM · BLOCK', 0, 12);
      ctx.restore();
    }

    // Bottom Report & Block banner
    ctx.fillStyle = 'rgba(244,63,94,0.16)';
    drawRoundedRect(ctx, 26, 444, sw - 52, 108, 22);
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fda4af';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Block & Report Immediately', scx, 488);
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Never share password, OTP, or money', scx, 522);

    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 26, 578, sw - 52, 62, 18);
    ctx.fill();
    ctx.fillStyle = '#04120c';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓ Only Meta Reviews Official Appeals', scx, 616);
  } else if (scene.visual === 'ig-restored') {
    // Realistic Restored Instagram Profile + Animated 2FA Switches!
    const ringGrad = ctx.createLinearGradient(scx - 54, 42, scx + 54, 150);
    ringGrad.addColorStop(0, '#f59e0b');
    ringGrad.addColorStop(0.5, '#ec4899');
    ringGrad.addColorStop(1, '#8b5cf6');
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(scx, 108, 56, 0, Math.PI * 2);
    ctx.stroke();

    const avatarImg = images.brand || images.hero;
    if (avatarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(scx, 108, 46, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avatarImg, scx - 46, 62, 92, 92);
      ctx.restore();
    }

    // Verified green restored dot
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(scx + 38, 146, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('✓', scx + 38, 153);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Outfit", sans-serif';
    ctx.fillText('@creator.demo', scx, 204);

    // Restored badge pill
    ctx.fillStyle = 'rgba(16,185,129,0.18)';
    drawRoundedRect(ctx, scx - 156, 222, 312, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓  Review Complete · Account Active', scx, 249);

    ctx.fillStyle = '#a1a1aa';
    ctx.textAlign = 'left';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LOCK YOUR ACCOUNT NOW', 32, 306);

    const toggles = [
      { label: 'Two-Factor Auth (2FA)', sub: 'Extra login protection', onAt: 0.14 },
      { label: 'Remove Risky Bot Apps', sub: 'Stop auto-follow tools', onAt: 0.38 },
      { label: 'Backup Email & Phone', sub: 'Fast future recovery', onAt: 0.62 },
    ];
    toggles.forEach((tg, i) => {
      const ry = 326 + i * 96;
      const isOn = t >= tg.onAt;
      ctx.fillStyle = isOn ? 'rgba(16,185,129,0.13)' : 'rgba(255,255,255,0.06)';
      drawRoundedRect(ctx, 28, ry, sw - 56, 80, 20);
      ctx.fill();
      ctx.strokeStyle = isOn ? 'rgba(16,185,129,0.55)' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tg.label, 48, ry + 34);
      ctx.fillStyle = isOn ? '#6ee7b7' : '#a1a1aa';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tg.sub, 48, ry + 60);

      // Crisp iOS toggle pill
      const tw = 64;
      const th = 36;
      const tx = sw - 28 - tw - 18;
      const ty = ry + 22;
      ctx.fillStyle = isOn ? '#10b981' : '#3f3f46';
      drawRoundedRect(ctx, tx, ty, tw, th, 18);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(isOn ? tx + tw - 18 : tx + 18, ty + 18, 13, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#71717a';
    ctx.textAlign = 'center';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Example post-review security checklist', scx, 646);
  }

  ctx.restore();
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
      const lift = Math.sin(globalTime * 2.6 + i * 1.2) * 8;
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
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.restore();

      const pr = 22 + beatPulse * 5;
      ctx.fillStyle = hexToRgba(accA, 0.88);
      ctx.beginPath();
      ctx.arc(rx + rw / 2, ry + rh / 2, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(rx + rw / 2 - 5, ry + rh / 2 - 9);
      ctx.lineTo(rx + rw / 2 + 10, ry + rh / 2);
      ctx.lineTo(rx + rw / 2 - 5, ry + rh / 2 + 9);
      ctx.closePath();
      ctx.fill();
    });
    return;
  }

  if (scene.visual === 'myth') {
    ctx.textAlign = 'left';
    const items = [
      { tag: '✕  MYTH', bg: 'rgba(244,63,94,0.2)', fg: '#fda4af', txt: bullets[0] || titleText },
      { tag: '✓  FACT', bg: 'rgba(16,185,129,0.2)', fg: '#6ee7b7', txt: bullets[1] || bullets[0] || '' },
    ];
    items.forEach((it, i) => {
      const ry = y + 40 + i * 176;
      ctx.fillStyle = it.bg;
      drawRoundedRect(ctx, x + 28, ry, w - 56, 148, 22);
      ctx.fill();
      ctx.fillStyle = it.fg;
      ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(it.tag, x + 50, ry + 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 25px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      wrapTextLines(ctx, it.txt, w - 104)
        .slice(0, 2)
        .forEach((ln, li) => ctx.fillText(ln, x + 50, ry + 86 + li * 34));
    });
    return;
  }

  if (scene.visual === 'tracker') {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIVE ORGANIC GROWTH', x + 32, y + 54);

    const num = Math.round(1240 + 890 * Math.min(1, t * 1.25));
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px "Outfit", sans-serif';
    ctx.fillText(num.toLocaleString(), x + 32, y + 112);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`+${num - 1240} ↑`, x + 206, y + 106);

    const gx = x + 32;
    const gy = y + 156;
    const gw = w - 64;
    const gh = h - 208;
    const pts = [0.82, 0.72, 0.58, 0.5, 0.34, 0.22, 0.08];
    const prog = Math.min(1, t * 1.35);
    const maxI = (pts.length - 1) * prog;
    const lx = gx + (gw / (pts.length - 1)) * maxI;
    const p0 = pts[Math.floor(maxI)];
    const p1 = pts[Math.min(pts.length - 1, Math.floor(maxI) + 1)];
    const ly = gy + gh * (p0 + (p1 - p0) * (maxI - Math.floor(maxI)));

    const fillG = ctx.createLinearGradient(0, gy, 0, gy + gh);
    fillG.addColorStop(0, hexToRgba(accA, 0.48));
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

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = accA;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(lx, ly, 9 + beatPulse * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    return;
  }

  if (scene.visual === 'cta') {
    const cx = x + w / 2;
    const brandImg = images.brand;
    if (brandImg) {
      ctx.save();
      drawRoundedRect(ctx, cx - 50, y + 48, 100, 100, 26);
      ctx.clip();
      ctx.drawImage(brandImg, cx - 50, y + 48, 100, 100);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Outfit", sans-serif';
    ctx.fillText(scene.cardHighlight || 'Save & Share', cx, y + 196);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Help every creator stay safe online', cx, y + 234);

    // Floating Instagram action pills
    const actions = [
      { icon: '♥', label: 'Like', color: '#f43f5e' },
      { icon: '↗', label: 'Share', color: '#3b82f6' },
      { icon: '🔖', label: 'Save', color: '#f59e0b' },
    ];
    const bw = (w - 84 - 24) / 3;
    actions.forEach((a, i) => {
      const bx = x + 42 + i * (bw + 12);
      const lift = Math.sin(globalTime * 3 + i * 1.1) * 5;
      const by = y + 296 + lift;
      ctx.fillStyle = hexToRgba(a.color, 0.18);
      drawRoundedRect(ctx, bx, by, bw, 84, 22);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(a.color, 0.65);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 26px sans-serif';
      ctx.fillText(a.icon, bx + bw / 2, by + 38);
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(a.label, bx + bw / 2, by + 66);
    });
    return;
  }

  // Animated 3-point neon action rows
  const rows = bullets.slice(0, 3);
  rows.forEach((b, i) => {
    const ry = y + 48 + i * 116;
    const rowAlpha = Math.max(0.22, Math.min(1, t * 5.5 - i * 0.25));
    ctx.save();
    ctx.globalAlpha = rowAlpha;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, x + 28, ry, w - 56, 94, 22);
    ctx.fill();

    const badgeG = ctx.createLinearGradient(x + 48, ry + 20, x + 98, ry + 70);
    badgeG.addColorStop(0, accA);
    badgeG.addColorStop(1, accB);
    ctx.fillStyle = badgeG;
    drawRoundedRect(ctx, x + 48, ry + 22, 50, 50, 15);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Outfit", sans-serif';
    ctx.fillText(`0${i + 1}`, x + 73, ry + 55);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 23px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const shortB = b.length > 32 ? `${b.slice(0, 31)}…` : b;
    ctx.fillText(shortB, x + 116, ry + 55);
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

  // Punchy floating CapCut-style karaoke captions — NO bulky dark box!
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
  const yCenter = portrait ? H - 150 : H - 92;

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
      drawRoundedRect(ctx, curX - 12, -fontSize * 0.72, ww + 24, fontSize * 1.44, 15);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = pillText;
      ctx.textAlign = 'left';
      ctx.fillText(wd, curX, 2);
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(0,0,0,0.88)';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.textAlign = 'left';
      ctx.strokeText(wd, curX, 2);
      ctx.fillStyle = idx < localActive ? '#ffffff' : 'rgba(255,255,255,0.82)';
      ctx.fillText(wd, curX, 2);
      ctx.restore();
    }
    curX += ww + spaceW;
  });

  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}
