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
    bgTop: '#0b0714',
    bgMid: '#1a0c2a',
    bgBot: '#09090b',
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
    bgTop: '#160c07',
    bgMid: '#24110b',
    bgBot: '#0c0908',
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
    bgTop: '#040a14',
    bgMid: '#0b162c',
    bgBot: '#05080f',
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

// Deterministic floating bokeh orbs so animation is silky smooth every frame
const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 37) % 100) / 100,
  y: ((i * 53) % 100) / 100,
  r: 3 + (i % 5) * 3.2,
  speed: 0.03 + (i % 6) * 0.014,
  drift: (i % 2 === 0 ? 1 : -1) * (0.012 + (i % 3) * 0.008),
  phase: i * 1.3,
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
  const pad = portrait ? 48 : 64;
  const t = Math.min(1, Math.max(0, sceneElapsed / Math.max(0.1, sceneDur)));

  // Beat pulse synced to BPM for lively music-video feel
  const beatPhase = (globalTime * (bpm / 60)) % 1;
  const beatPulse = isPlaying ? Math.pow(1 - beatPhase, 3) : 0.12;

  // Punchy entry curve (bouncy pop-in, like CapCut reels)
  const enterP = Math.min(1, sceneElapsed / 0.42);
  const popScale = 0.88 + 0.12 * easeOutBack(enterP);
  const exitAlpha = Math.min(1, (sceneDur - sceneElapsed) / 0.25);
  const contentAlpha = Math.max(0, Math.min(Math.min(1, sceneElapsed / 0.18), exitAlpha));

  // 1. Base rich gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(0.5, theme.bgMid);
  bg.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Full-bleed Ken Burns photo on EVERY scene (cycles images cleanly!)
  const bgKeys = ['hero', 'travel', 'lifestyle', 'fashion'];
  const bgImg = images[bgKeys[sceneIdx % bgKeys.length]] || images.hero;
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.34 + beatPulse * 0.06;
    const zoom = 1.06 + t * 0.11 + beatPulse * 0.02;
    const panX = Math.sin(t * Math.PI + sceneIdx) * 18;
    const imgAspect = bgImg.width / bgImg.height;
    const boxAspect = W / H;
    let dw = W * zoom;
    let dh = H * zoom;
    if (imgAspect > boxAspect) dw = dh * imgAspect;
    else dh = dw / imgAspect;
    ctx.drawImage(bgImg, (W - dw) / 2 + panX, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // 3. Dramatic color wash + radial beat-glow blobs
  const g1x = W * (0.2 + 0.12 * Math.sin(globalTime * 0.7 + sceneIdx));
  const g1y = H * (0.24 + 0.08 * Math.cos(globalTime * 0.55));
  const rg1 = ctx.createRadialGradient(g1x, g1y, 10, g1x, g1y, W * (0.72 + beatPulse * 0.12));
  rg1.addColorStop(0, hexToRgba(accA, 0.36 + beatPulse * 0.14));
  rg1.addColorStop(1, hexToRgba(accA, 0));
  ctx.fillStyle = rg1;
  ctx.fillRect(0, 0, W, H);

  const g2x = W * (0.82 - 0.12 * Math.sin(globalTime * 0.5 + sceneIdx));
  const g2y = H * (0.74 + 0.08 * Math.cos(globalTime * 0.6));
  const rg2 = ctx.createRadialGradient(g2x, g2y, 10, g2x, g2y, W * (0.7 + beatPulse * 0.1));
  rg2.addColorStop(0, hexToRgba(accB, 0.38 + beatPulse * 0.12));
  rg2.addColorStop(1, hexToRgba(accB, 0));
  ctx.fillStyle = rg2;
  ctx.fillRect(0, 0, W, H);

  // Dark vignette scrim for razor-sharp white typography
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, 'rgba(5,5,9,0.7)');
  scrim.addColorStop(0.45, 'rgba(5,5,9,0.42)');
  scrim.addColorStop(0.82, 'rgba(5,5,9,0.76)');
  scrim.addColorStop(1, 'rgba(5,5,9,0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Optional Cyber neon motion grid on lower half
  if (theme.showGrid) {
    ctx.save();
    ctx.strokeStyle = hexToRgba(accA, 0.18);
    ctx.lineWidth = 1.2;
    const gridOffset = (globalTime * 48) % 60;
    const horizon = H * 0.58;
    for (let y = horizon; y < H; y += 44) {
      const yy = y + gridOffset * 0.72;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(W, yy);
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

  // 4. Floating Bokeh / Light Sparks
  ctx.save();
  PARTICLES.forEach((p) => {
    const py = ((p.y - globalTime * p.speed) % 1 + 1) % 1;
    const px = ((p.x + Math.sin(globalTime * 0.8 + p.phase) * p.drift) % 1 + 1) % 1;
    const alpha = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(globalTime * 2.2 + p.phase)) + beatPulse * 0.15;
    ctx.fillStyle = hexToRgba(theme.particleColor, Math.min(0.8, alpha));
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r * (1 + beatPulse * 0.22), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // 5. Top Story-Style Progress Bars
  const segGap = 8;
  const segTotalW = W - pad * 2;
  const segW = (segTotalW - segGap * (sceneCount - 1)) / sceneCount;
  const segY = portrait ? 42 : 28;
  for (let i = 0; i < sceneCount; i++) {
    const sx = pad + i * (segW + segGap);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    drawRoundedRect(ctx, sx, segY, segW, 6, 3);
    ctx.fill();
    if (i < sceneIdx || (i === sceneIdx && t > 0)) {
      const fillW = i < sceneIdx ? segW : segW * t;
      const pg = ctx.createLinearGradient(sx, segY, sx + segW, segY);
      pg.addColorStop(0, accA);
      pg.addColorStop(1, accB);
      ctx.fillStyle = pg;
      drawRoundedRect(ctx, sx, segY, Math.max(4, fillW), 6, 3);
      ctx.fill();
    }
  }

  // 6. Top Brand Header + Animated Step Pill
  const brandY = segY + 34;
  const brandImg = images.brand;
  if (brandImg) {
    ctx.save();
    drawRoundedRect(ctx, pad, brandY - 4, 42, 42, 12);
    ctx.clip();
    ctx.drawImage(brandImg, pad, brandY - 4, 42, 42);
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px "Outfit", "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('InstaBoost Pro', pad + (brandImg ? 54 : 0), brandY + 24);

  // Glowing step pill on right
  const stepLabel = `${scene.step} / ${String(sceneCount).padStart(2, '0')}`;
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  const pillW = 92;
  ctx.fillStyle = hexToRgba(accA, 0.22);
  drawRoundedRect(ctx, W - pad - pillW, brandY - 2, pillW, 36, 18);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accA, 0.65);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(stepLabel, W - pad - pillW / 2, brandY + 22);

  // 7. Kinetic Scene Content (Title + Visual Hero Centerpiece)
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

  if (portrait) {
    // PORTRAIT 9:16 VIRAL REEL LAYOUT:
    // Center-aligned big kinetic headline + bold glowing feature showcase + animated karaoke captions!
    const centerX = W / 2;

    // Kicker badge
    ctx.save();
    ctx.translate(centerX, 185);
    ctx.scale(popScale, popScale);
    ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    const kickW = Math.min(W - pad * 2, ctx.measureText(scene.kicker.toUpperCase()).width + 44);
    const kg = ctx.createLinearGradient(-kickW / 2, 0, kickW / 2, 0);
    kg.addColorStop(0, accA);
    kg.addColorStop(1, accB);
    ctx.fillStyle = kg;
    drawRoundedRect(ctx, -kickW / 2, -22, kickW, 42, 21);
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.textAlign = 'center';
    ctx.fillText(scene.kicker.toUpperCase(), 0, 6);
    ctx.restore();

    // MASSIVE Bold Headline with soft shadow glow
    ctx.save();
    ctx.translate(centerX, 275);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'center';
    ctx.font = '800 58px "Outfit", "Noto Sans Devanagari", sans-serif';
    ctx.shadowColor = hexToRgba(accA, 0.55);
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    const titleLines = wrapTextLines(ctx, titleText, W - pad * 2).slice(0, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, 0, idx * 68);
    });
    ctx.restore();

    // Centerpiece Floating Showcase Card with Beat-Reactive Glow Ring
    const cardW = W - pad * 2;
    const cardH = 385;
    const cardX = pad;
    const cardY = titleLines.length > 1 ? 425 : 380;
    const floatY = Math.sin(globalTime * 2.1) * 7;

    // Beat halo behind card
    ctx.save();
    ctx.shadowColor = hexToRgba(accA, 0.55 + beatPulse * 0.35);
    ctx.shadowBlur = 42 + beatPulse * 28;
    ctx.fillStyle = 'rgba(14, 14, 22, 0.82)';
    drawRoundedRect(ctx, cardX, cardY + floatY, cardW, cardH, 32);
    ctx.fill();
    ctx.restore();

    // Gradient glass border
    const borderG = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderG.addColorStop(0, hexToRgba(accA, 0.85));
    borderG.addColorStop(1, hexToRgba(accB, 0.85));
    ctx.strokeStyle = borderG;
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, cardX, cardY + floatY, cardW, cardH, 32);
    ctx.stroke();

    drawCenterShowcase(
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
    // LANDSCAPE 16:9 CINEMATIC LAYOUT
    const leftW = W * 0.48;
    ctx.textAlign = 'left';
    ctx.save();
    ctx.translate(pad, 155);
    ctx.scale(popScale, popScale);
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    const kg = ctx.createLinearGradient(0, 0, 220, 0);
    kg.addColorStop(0, accA);
    kg.addColorStop(1, accB);
    ctx.fillStyle = kg;
    ctx.fillText(scene.kicker.toUpperCase(), 0, 0);

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = hexToRgba(accA, 0.45);
    ctx.shadowBlur = 18;
    ctx.font = '800 50px "Outfit", "Noto Sans Devanagari", sans-serif';
    const titleLines = wrapTextLines(ctx, titleText, leftW).slice(0, 2);
    let cy = 62;
    titleLines.forEach((ln) => {
      ctx.fillText(ln, 0, cy);
      cy += 60;
    });
    ctx.shadowBlur = 0;

    cy += 16;
    ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    bullets.slice(0, 3).forEach((b, i) => {
      const ba = Math.max(0, Math.min(1, (sceneElapsed - i * 0.28) / 0.35));
      ctx.save();
      ctx.globalAlpha = contentAlpha * (0.25 + 0.75 * ba);
      ctx.fillStyle = accA;
      ctx.beginPath();
      ctx.arc(10, cy - 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(b, 28, cy);
      ctx.restore();
      cy += 44;
    });
    ctx.restore();

    const cardX = W * 0.54;
    const cardY = 128 + Math.sin(globalTime * 2.1) * 6;
    const cardW = W - pad - cardX;
    const cardH = 385;
    ctx.save();
    ctx.shadowColor = hexToRgba(accA, 0.45 + beatPulse * 0.3);
    ctx.shadowBlur = 36 + beatPulse * 20;
    ctx.fillStyle = 'rgba(14, 14, 22, 0.82)';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = hexToRgba(accA, 0.72);
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
    ctx.stroke();

    drawCenterShowcase(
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

  // 8. VIRAL KARAOKE WORD-BY-WORD CAPTIONS (CapCut / Creator style!)
  drawKaraokeCaptions(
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

  // 9. Beat-Reactive Symmetric Bottom Audio Equalizer
  const barCount = portrait ? 30 : 48;
  const barAreaW = W - pad * 2;
  const barStep = barAreaW / barCount;
  const barBaseY = H - (portrait ? 48 : 24);
  for (let i = 0; i < barCount; i++) {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
    const wave = isPlaying
      ? 0.25 + 0.75 * Math.abs(Math.sin(globalTime * 7.2 + i * 0.55)) * (1 - centerDist * 0.4)
      : 0.2;
    const bh = 6 + (wave + beatPulse * 0.45) * 26;
    const bgBar = ctx.createLinearGradient(0, barBaseY - bh, 0, barBaseY);
    bgBar.addColorStop(0, accA);
    bgBar.addColorStop(1, accB);
    ctx.fillStyle = bgBar;
    drawRoundedRect(ctx, pad + i * barStep + 2, barBaseY - bh, Math.max(3, barStep - 5), bh, 4);
    ctx.fill();
  }

  // 10. Crisp Camera Flash Transition on first 0.24s of every scene cut!
  if (sceneElapsed < 0.24 && isPlaying) {
    const flashAlpha = (1 - sceneElapsed / 0.24) * 0.34;
    ctx.fillStyle = hexToRgba(accA, flashAlpha);
    ctx.fillRect(0, 0, W, H);
  }
}

function drawCenterShowcase(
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
      const lift = Math.sin(globalTime * 2.8 + i * 1.2) * 8;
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

  if (scene.visual === 'ig-suspended') {
    drawPhoneFrame(ctx, x, y, w, h, '9:41', 'EXAMPLE SCREEN');
    const px = x + 30;
    const pw = w - 60;
    // Soft alert shield icon circle
    const cx = x + w / 2;
    const shieldY = y + 98;
    ctx.save();
    ctx.fillStyle = 'rgba(244,63,94,0.16)';
    ctx.beginPath();
    ctx.arc(cx, shieldY, 34 + beatPulse * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, shieldY, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.font = '800 26px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx, shieldY + 9);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('We suspended your account', cx, y + 162);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@your_handle · Official Notice', cx, y + 194);

    // Realistic countdown chip
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, px + 18, y + 216, pw - 36, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('⏱  180 days left to appeal', cx, y + 245);

    // Realistic pulsing Appeal CTA button + animated tap ripple
    const btnY = y + 286;
    const btnH = 58;
    const pressScale = t > 0.55 && t < 0.72 ? 0.96 : 1;
    ctx.save();
    ctx.translate(cx, btnY + btnH / 2);
    ctx.scale(pressScale, pressScale);
    const bgBtn = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0);
    bgBtn.addColorStop(0, '#3b82f6');
    bgBtn.addColorStop(1, '#2563eb');
    ctx.fillStyle = bgBtn;
    drawRoundedRect(ctx, -(pw - 36) / 2, -btnH / 2, pw - 36, btnH, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Appeal', 0, 8);
    ctx.restore();

    // Animated touch ripple over Appeal button
    if (t > 0.45) {
      const rp = ((t - 0.45) * 2.1) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${(1 - rp) * 0.75})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx + 28, btnY + btnH / 2 + 4, 14 + rp * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(cx + 28, btnY + btnH / 2 + 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (scene.visual === 'ig-email') {
    drawPhoneFrame(ctx, x, y, w, h, '9:42', 'INBOX CHECK');
    const px = x + 28;
    const pw = w - 56;
    ctx.textAlign = 'left';

    // Real verified sender box
    const okAlpha = Math.max(0.35, Math.min(1, t * 4));
    ctx.save();
    ctx.globalAlpha = okAlpha;
    ctx.fillStyle = 'rgba(16,185,129,0.12)';
    drawRoundedRect(ctx, px, y + 66, pw, 152, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Avatar badge
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px + 38, y + 108, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 20px sans-serif';
    ctx.fillText('✓', px + 38, y + 115);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VERIFIED OFFICIAL SENDER', px + 70, y + 99);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('no-reply@mail.instagram.com', px + 70, y + 126);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“Your account has been suspended”', px + 22, y + 168);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Open the Instagram app directly to appeal', px + 22, y + 196);
    ctx.restore();

    // Fake phishing email warning card below
    const badAlpha = Math.max(0.2, Math.min(1, t * 3 - 0.5));
    ctx.save();
    ctx.globalAlpha = badAlpha;
    ctx.fillStyle = 'rgba(244,63,94,0.12)';
    drawRoundedRect(ctx, px, y + 236, pw, 114, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,63,94,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fda4af';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✕  FAKE PHISHING MAIL — IGNORE', px + 22, y + 269);
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('meta-help-unban99@gmail.com', px + 22, y + 300);
    ctx.fillStyle = '#fb7185';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Never enter password on external links', px + 22, y + 328);
    ctx.restore();
    return;
  }

  if (scene.visual === 'ig-appeal') {
    drawPhoneFrame(ctx, x, y, w, h, '9:44', 'LIVE APPEAL');
    const px = x + 28;
    const pw = w - 56;
    const steps = [
      { label: 'Confirm phone / email', sub: 'OTP verification sent', doneAt: 0.16 },
      { label: 'Identity check', sub: 'Submitted inside official app', doneAt: 0.44 },
      { label: 'Appeal under review', sub: 'Typical wait: 24–72 hours', doneAt: 0.7 },
    ];

    ctx.textAlign = 'left';
    steps.forEach((st, i) => {
      const ry = y + 72 + i * 86;
      const done = t >= st.doneAt;
      ctx.fillStyle = done ? 'rgba(16,185,129,0.13)' : 'rgba(255,255,255,0.05)';
      drawRoundedRect(ctx, px, ry, pw, 72, 16);
      ctx.fill();
      ctx.strokeStyle = done ? 'rgba(16,185,129,0.55)' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = done ? '#10b981' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(px + 34, ry + 36, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 18px sans-serif';
      ctx.fillText(done ? '✓' : `${i + 1}`, px + 34, ry + 42);

      ctx.textAlign = 'left';
      ctx.fillStyle = done ? '#ffffff' : '#d4d4d8';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.label, px + 66, ry + 32);
      ctx.fillStyle = done ? '#6ee7b7' : '#a1a1aa';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.sub, px + 66, ry + 56);
    });

    // Bottom live status bar
    const submitted = t >= 0.7;
    const statusG = ctx.createLinearGradient(px, 0, px + pw, 0);
    statusG.addColorStop(0, submitted ? '#10b981' : accA);
    statusG.addColorStop(1, submitted ? '#059669' : accB);
    ctx.fillStyle = statusG;
    drawRoundedRect(ctx, px, y + 328, pw, 42, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      submitted ? '✓  APPEAL SUBMITTED · UNDER REVIEW' : 'SUBMITTING TO OFFICIAL REVIEW…',
      x + w / 2,
      y + 355
    );
    return;
  }

  if (scene.visual === 'ig-scam') {
    drawPhoneFrame(ctx, x, y, w, h, '9:46', 'SCAM ALERT');
    const px = x + 28;
    const pw = w - 56;

    // Realistic fake DM bubble
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, px, y + 72, pw, 152, 20);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Unknown DM · @fake_recovery_team', px + 22, y + 104);
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“Bro ₹500 bhejo + password,', px + 22, y + 144);
    ctx.fillText('10 min mein unban kar dunga”', px + 22, y + 178);

    // Big red SCAM · BLOCK stamp animating onto the DM
    const stampP = Math.max(0, Math.min(1, (t - 0.12) * 3.5));
    if (stampP > 0) {
      ctx.save();
      ctx.translate(x + w / 2 + 24, y + 148);
      ctx.rotate(-0.18);
      const sScale = 1.6 - 0.6 * easeOutBack(stampP);
      ctx.scale(sScale, sScale);
      ctx.globalAlpha = Math.min(1, stampP * 1.4);
      ctx.fillStyle = 'rgba(225, 29, 72, 0.92)';
      drawRoundedRect(ctx, -110, -28, 220, 56, 12);
      ctx.fill();
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '900 24px "Outfit", sans-serif';
      ctx.fillText('SCAM · BLOCK', 0, 9);
      ctx.restore();
    }

    // Safe Official Rule box below
    ctx.fillStyle = 'rgba(16,185,129,0.14)';
    drawRoundedRect(ctx, px, y + 244, pw, 114, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓  REAL RULE', px + 22, y + 279);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Only Meta reviews official appeals.', px + 22, y + 312);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Never share password, OTP, or money.', px + 22, y + 339);
    return;
  }

  if (scene.visual === 'ig-restored') {
    drawPhoneFrame(ctx, x, y, w, h, '10:02', 'SECURED');
    const px = x + 28;
    const pw = w - 56;
    const cx = x + w / 2;

    // Glowing emerald restored header
    ctx.save();
    ctx.fillStyle = 'rgba(16,185,129,0.18)';
    ctx.beginPath();
    ctx.arc(cx, y + 96, 30 + beatPulse * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(cx, y + 96, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('✓', cx, y + 105);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Outfit", sans-serif';
    ctx.fillText('Account Restored · Lock It!', cx, y + 148);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Example post-review security checklist', cx, y + 174);

    // 3 animated green security toggle switches
    const toggles = [
      { label: 'Two-Factor Auth (2FA)', onAt: 0.15 },
      { label: 'Remove Risky Bot Apps', onAt: 0.42 },
      { label: 'Backup Email & Phone', onAt: 0.68 },
    ];
    toggles.forEach((tg, i) => {
      const ry = y + 196 + i * 56;
      const isOn = t >= tg.onAt;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      drawRoundedRect(ctx, px, ry, pw, 46, 13);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = isOn ? '#ffffff' : '#a1a1aa';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tg.label, px + 18, ry + 29);

      // Toggle pill switch
      const swW = 48;
      const swH = 26;
      const swX = px + pw - swW - 14;
      const swY = ry + 10;
      ctx.fillStyle = isOn ? '#10b981' : '#3f3f46';
      drawRoundedRect(ctx, swX, swY, swW, swH, 13);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(isOn ? swX + swW - 13 : swX + 13, swY + 13, 9, 0, Math.PI * 2);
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
      const ry = y + 36 + i * 164;
      ctx.fillStyle = it.bg;
      drawRoundedRect(ctx, x + 28, ry, w - 56, 140, 22);
      ctx.fill();
      ctx.fillStyle = it.fg;
      ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(it.tag, x + 50, ry + 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 25px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      wrapTextLines(ctx, it.txt, w - 104)
        .slice(0, 2)
        .forEach((ln, li) => ctx.fillText(ln, x + 50, ry + 84 + li * 34));
    });
    return;
  }

  if (scene.visual === 'tracker') {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIVE ORGANIC GROWTH', x + 32, y + 52);

    const num = Math.round(1240 + 890 * Math.min(1, t * 1.25));
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px "Outfit", sans-serif';
    ctx.fillText(num.toLocaleString(), x + 32, y + 108);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`+${num - 1240} ↑`, x + 204, y + 102);

    const gx = x + 32;
    const gy = y + 148;
    const gw = w - 64;
    const gh = 190;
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

  // Default / Hero / Hook / Tip / Checklist / CTA / Profiles / Safety / Captions
  // Big vibrant bullet showcase with pulsing accent icons
  ctx.textAlign = 'left';
  if (scene.visual === 'hero' && images.brand) {
    ctx.save();
    const iconS = 110 + beatPulse * 8;
    drawRoundedRect(ctx, x + w / 2 - iconS / 2, y + 42, iconS, iconS, 28);
    ctx.clip();
    ctx.drawImage(images.brand, x + w / 2 - iconS / 2, y + 42, iconS, iconS);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 36px "Outfit", sans-serif';
    ctx.fillText('InstaBoost Pro', x + w / 2, y + 206);
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.cardHighlight || '100% Free · Organic · Safe', x + w / 2, y + 250);
    const pillG = ctx.createLinearGradient(x + w / 2 - 140, 0, x + w / 2 + 140, 0);
    pillG.addColorStop(0, accA);
    pillG.addColorStop(1, accB);
    ctx.fillStyle = pillG;
    drawRoundedRect(ctx, x + w / 2 - 140, y + 286, 280, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('GROW GENUINELY', x + w / 2, y + 320);
    return;
  }

  // Animated 3-point neon action cards (super punchy & readable on mobile Reels!)
  const rows = bullets.slice(0, 3);
  rows.forEach((b, i) => {
    const ry = y + 38 + i * 108;
    const rowDelay = i * 0.2;
    const rowAlpha = Math.max(0, Math.min(1, (t * 6 - rowDelay)));
    ctx.save();
    ctx.globalAlpha = 0.2 + 0.8 * rowAlpha;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, x + 26, ry, w - 52, 88, 20);
    ctx.fill();

    const badgeG = ctx.createLinearGradient(x + 44, ry + 18, x + 94, ry + 68);
    badgeG.addColorStop(0, accA);
    badgeG.addColorStop(1, accB);
    ctx.fillStyle = badgeG;
    drawRoundedRect(ctx, x + 44, ry + 19, 50, 50, 15);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Outfit", sans-serif';
    ctx.fillText(scene.visual === 'cta' ? '★' : `0${i + 1}`, x + 69, ry + 52);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 23px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const shortB = b.length > 32 ? `${b.slice(0, 31)}…` : b;
    ctx.fillText(shortB, x + 112, ry + 52);
    ctx.restore();
  });
}

function drawPhoneFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  timeText: string,
  tagText: string
) {
  // Subtle dark OLED screen backdrop inside the glowing card
  ctx.save();
  ctx.fillStyle = 'rgba(10, 10, 16, 0.92)';
  drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 28);
  ctx.fill();

  // Top mobile status bar (time left, subtle notch dot center, tag pill right)
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.textAlign = 'left';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(timeText, x + 30, y + 36);

  // Speaker/camera pill notch
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  drawRoundedRect(ctx, x + w / 2 - 28, y + 20, 56, 14, 7);
  ctx.fill();

  // Crisp subtle tag badge on right
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  drawRoundedRect(ctx, x + w - 156, y + 18, 128, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#d4d4d8';
  ctx.textAlign = 'center';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tagText, x + w - 92, y + 34);

  // Hairline divider beneath status bar
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 52);
  ctx.lineTo(x + w - 26, y + 52);
  ctx.stroke();
  ctx.restore();
}

function drawKaraokeCaptions(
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

  // Show a punchy sliding chunk of words (CapCut / Alex Hormozi viral Reel style!)
  const wordsPerPage = portrait ? 5 : 8;
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(progress * words.length)
  );
  const pageStart = Math.floor(activeWordIdx / wordsPerPage) * wordsPerPage;
  const pageWords = words.slice(pageStart, pageStart + wordsPerPage);
  const localActive = activeWordIdx - pageStart;

  const boxH = portrait ? 132 : 90;
  const boxY = H - boxH - (portrait ? 112 : 68);
  ctx.fillStyle = 'rgba(5,5,9,0.72)';
  drawRoundedRect(ctx, pad, boxY, W - pad * 2, boxH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const fontSize = portrait ? 30 : 26;
  ctx.font = `800 ${fontSize}px "Noto Sans Devanagari", "Outfit", sans-serif`;
  ctx.textBaseline = 'middle';

  const maxW = W - pad * 2 - 44;
  const spaceW = ctx.measureText(' ').width + 10;
  const wordWidths = pageWords.map((wd) => ctx.measureText(wd).width);
  const totalW =
    wordWidths.reduce((a, b) => a + b, 0) + Math.max(0, pageWords.length - 1) * spaceW;

  // Scale down gently if a chunk is wider than box
  const fitScale = totalW > maxW ? maxW / totalW : 1;
  ctx.save();
  ctx.translate(W / 2, boxY + boxH / 2);
  ctx.scale(fitScale, fitScale);

  let curX = -totalW / 2;
  pageWords.forEach((wd, idx) => {
    const ww = wordWidths[idx];
    const isActive = idx === localActive;
    if (isActive) {
      const pg = ctx.createLinearGradient(curX - 10, -24, curX + ww + 10, 24);
      pg.addColorStop(0, accA);
      pg.addColorStop(1, accB);
      ctx.fillStyle = pg;
      drawRoundedRect(ctx, curX - 10, -fontSize * 0.85, ww + 20, fontSize * 1.7, 14);
      ctx.fill();
      ctx.fillStyle = pillText;
    } else {
      ctx.fillStyle = idx < localActive ? '#ffffff' : 'rgba(255,255,255,0.62)';
    }
    ctx.textAlign = 'left';
    ctx.fillText(wd, curX, 2);
    curX += ww + spaceW;
  });

  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}
