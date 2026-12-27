import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Film,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BRAND_ICON_IMAGE, COVER_OPTIONS, HERO_IMAGE } from '../data/content';
import { VIDEO_TEMPLATES, type VideoScene, type VideoTemplate } from '../data/videoTemplates';
import type { Language } from '../types';
import { splitAudioBufferByScripts } from '../utils/audioSplit';
import { buildLocalReelTemplate } from '../utils/reelScriptBuilder';
import {
  createBackgroundMusic,
  type MusicController,
  type MusicMood,
} from '../utils/bgMusic';

interface PromoVideoTabProps {
  language: Language;
  onToast: (msg: string) => void;
}

type VideoFormat = '9:16' | '16:9';
type VoiceName = 'Kore' | 'Puck' | 'Zephyr' | 'Charon';

const VOICE_OPTIONS: { id: VoiceName; label: string }[] = [
  { id: 'Kore', label: 'Kore · Warm' },
  { id: 'Puck', label: 'Puck · Energetic' },
  { id: 'Zephyr', label: 'Zephyr · Friendly' },
  { id: 'Charon', label: 'Charon · Calm' },
];

const MOOD_OPTIONS: { id: MusicMood; labelHi: string; labelEn: string }[] = [
  { id: 'lofi', labelHi: 'लो-फाई चिल', labelEn: 'Lo-Fi Chill' },
  { id: 'upbeat', labelHi: 'अपबीट क्रिएटर', labelEn: 'Upbeat Creator' },
  { id: 'ambient', labelHi: 'सॉफ्ट एम्बिएंट', labelEn: 'Soft Ambient' },
];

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

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(236, 72, 153, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const PromoVideoTab: React.FC<PromoVideoTabProps> = ({ language, onToast }) => {
  const isHi = language === 'hi';

  const [templates, setTemplates] = useState<VideoTemplate[]>(VIDEO_TEMPLATES);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(VIDEO_TEMPLATES[0].id);
  const activeTemplate =
    templates.find((t) => t.id === selectedTemplateId) ?? templates[0];
  const scenes = activeTemplate.scenes;

  const [format, setFormat] = useState<VideoFormat>('9:16');
  const [voice, setVoice] = useState<VoiceName>(VIDEO_TEMPLATES[0].defaultVoice);
  const [voiceLang, setVoiceLang] = useState<'hi' | 'en'>('hi');
  const [musicMood, setMusicMood] = useState<MusicMood>(VIDEO_TEMPLATES[0].defaultMood);
  const [musicVolume, setMusicVolume] = useState(0.18);
  const [musicMuted, setMusicMuted] = useState(false);

  const [scripts, setScripts] = useState<Record<string, string>>(() =>
    Object.fromEntries(VIDEO_TEMPLATES[0].scenes.map((s) => [s.id, s.scriptHi]))
  );
  const [editingSceneId, setEditingSceneId] = useState<string>(VIDEO_TEMPLATES[0].scenes[0].id);

  // Custom AI Reel generator state
  const [customTopic, setCustomTopic] = useState('');
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Audio buffers cached per scene id
  const audioBuffersRef = useRef<Record<string, AudioBuffer>>({});
  const [readyAudioIds, setReadyAudioIds] = useState<Set<string>>(new Set());
  const [generatingSceneId, setGeneratingSceneId] = useState<string | null>(null);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const useBrowserVoiceRef = useRef(false);

  // Playback & export state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicCtrlRef = useRef<MusicController | null>(null);
  const activeVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const destNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const stopPlaybackRef = useRef<() => void>(() => {});
  const scenesRef = useRef<VideoScene[]>(scenes);

  useEffect(() => {
    scenesRef.current = scenes;
  }, [scenes]);

  const playbackStateRef = useRef({
    playing: false,
    sceneIndex: 0,
    sceneStartTime: 0,
    totalStartTime: 0,
    totalDuration: VIDEO_TEMPLATES[0].scenes.reduce((acc, s) => acc + s.fallbackDuration, 0),
  });

  // Preload images for crisp canvas drawing
  useEffect(() => {
    const map: Record<string, string> = {
      hero: HERO_IMAGE,
      brand: BRAND_ICON_IMAGE,
      travel: COVER_OPTIONS[0].image || '',
      lifestyle: COVER_OPTIONS[1].image || '',
      fashion: COVER_OPTIONS[2].image || '',
    };
    Object.entries(map).forEach(([key, src]) => {
      if (!src) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        imagesRef.current[key] = img;
      };
    });
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const getSceneDuration = useCallback((scene: VideoScene) => {
    const buf = audioBuffersRef.current[scene.id];
    if (buf) return Math.max(4.5, buf.duration + 0.9);
    return scene.fallbackDuration;
  }, []);

  const totalDuration = scenes.reduce((sum, s) => sum + getSceneDuration(s), 0);

  const stopPlayback = useCallback((finishRecording = false) => {
    playbackStateRef.current.playing = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (activeVoiceSourceRef.current) {
      try {
        activeVoiceSourceRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      activeVoiceSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    useBrowserVoiceRef.current = false;
    if (musicCtrlRef.current) {
      musicCtrlRef.current.stop();
      musicCtrlRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      if (finishRecording) {
        recorderRef.current.stop();
      } else {
        recorderRef.current.ondataavailable = null;
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
        setIsRecording(false);
      }
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    stopPlaybackRef.current = () => stopPlayback(true);
  }, [stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback(false);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, [stopPlayback]);

  const applyTemplate = useCallback(
    (tpl: VideoTemplate, langOverride?: 'hi' | 'en') => {
      stopPlayback(false);
      const targetLang = langOverride ?? voiceLang;
      setSelectedTemplateId(tpl.id);
      setMusicMood(tpl.defaultMood);
      setVoice(tpl.defaultVoice);
      setScripts(
        Object.fromEntries(
          tpl.scenes.map((s) => [s.id, targetLang === 'hi' ? s.scriptHi : s.scriptEn])
        )
      );
      setEditingSceneId(tpl.scenes[0].id);
      setActiveSceneIndex(0);
      setPlaybackProgress(0);
      setElapsedSec(0);
      setGenError(null);
      audioBuffersRef.current = {};
      setReadyAudioIds(new Set());
    },
    [stopPlayback, voiceLang]
  );

  const handleVoiceLangChange = (nextLang: 'hi' | 'en') => {
    stopPlayback(false);
    setVoiceLang(nextLang);
    setScripts(
      Object.fromEntries(
        scenes.map((s) => [s.id, nextLang === 'hi' ? s.scriptHi : s.scriptEn])
      )
    );
    audioBuffersRef.current = {};
    setReadyAudioIds(new Set());
    setGenError(null);
  };

  const handleCreateCustomReel = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic || creatingCustom) return;
    setCreatingCustom(true);
    setCustomError(null);
    try {
      const res = await fetch('/api/generate-reel-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, language: voiceLang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const localTpl = buildLocalReelTemplate(topic);
        setTemplates((prev) => [localTpl, ...prev]);
        applyTemplate(localTpl, voiceLang);
        setCustomTopic('');
        setCustomError(
          isHi
            ? 'AI सर्वर की API key अभी सक्रिय नहीं है — इसलिए फ़्री स्मार्ट टेम्पलेट से आपका वीडियो तुरंत बना दिया गया है!'
            : 'AI key unavailable right now — created your video using our free smart template!'
        );
        onToast(
          isHi
            ? 'फ़्री स्मार्ट टेम्पलेट से वीडियो तैयार है! अब प्रीव्यू दबाएं।'
            : 'Video ready with smart template! Press Preview to watch.'
        );
        return;
      }
      const newTpl = data as VideoTemplate;
      setTemplates((prev) => [newTpl, ...prev]);
      applyTemplate(newTpl, voiceLang);
      setCustomTopic('');
      onToast(
        isHi
          ? 'नया इंस्टाग्राम वीडियो तैयार है! अब प्रीव्यू या डाउनलोड दबाएं।'
          : 'New Instagram Reel ready! Press Preview or Export Video.'
      );
    } catch {
      const localTpl = buildLocalReelTemplate(topic);
      setTemplates((prev) => [localTpl, ...prev]);
      applyTemplate(localTpl, voiceLang);
      setCustomTopic('');
      setCustomError(
        isHi
          ? 'ऑफ़लाइन/सर्वर समस्या — फ़्री स्मार्ट टेम्पलेट से आपका वीडियो तैयार कर दिया गया है!'
          : 'Server unavailable — created your video with our free smart template!'
      );
    } finally {
      setCreatingCustom(false);
    }
  };

  const generateVoiceForScene = useCallback(
    async (sceneId: string) => {
      const text = (scripts[sceneId] || '').trim();
      if (!text) return false;
      setGeneratingSceneId(sceneId);
      setGenError(null);
      try {
        const res = await fetch('/api/generate-voiceover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            language: voiceLang,
            voice,
          }),
        });
        if (!res.ok) {
          const errJson = (await res.json().catch(() => ({}))) as {
            error?: string;
            code?: string;
            retryHint?: string;
          };
          if (res.status === 429 || errJson.code === 'TTS_QUOTA_EXCEEDED') {
            setGenError(
              isHi
                ? `Gemini TTS की आज की फ्री लिमिट पूरी हो गई है${errJson.retryHint ? ` (${errJson.retryHint} बाद रीसेट)` : ''}। आप नीचे दिए बटन से फ़्री ब्राउज़र हिंदी वॉइस में तुरंत प्रीव्यू चला सकते हैं।`
                : errJson.error ||
                    'Free-tier TTS daily limit reached. Use Free Browser Voice below to preview immediately.'
            );
          } else {
            setGenError(
              errJson.error ||
                (isHi
                  ? 'वॉइसओवर तैयार करने में समस्या आई। कृपया फिर प्रयास करें।'
                  : 'Unable to generate voiceover. Please try again.')
            );
          }
          return false;
        }
        const arrayBuf = await res.arrayBuffer();
        const ctx = ensureAudioContext();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        audioBuffersRef.current[sceneId] = decoded;
        setReadyAudioIds((prev) => new Set(prev).add(sceneId));
        return true;
      } catch {
        setGenError(
          isHi
            ? 'नेटवर्क या सर्वर त्रुटि। कृपया थोड़ी देर बाद फिर कोशिश करें।'
            : 'Network or server error while generating voiceover.'
        );
        return false;
      } finally {
        setGeneratingSceneId(null);
      }
    },
    [ensureAudioContext, isHi, scripts, voice, voiceLang]
  );

  // Batch all missing scenes into ONE single TTS API call (6x fewer quota requests).
  const generateMissingVoices = useCallback(async () => {
    const missing = scenes.filter((s) => !audioBuffersRef.current[s.id]);
    if (missing.length === 0) return true;
    if (missing.length === 1) {
      setGeneratingAll(true);
      const ok = await generateVoiceForScene(missing[0].id);
      setGeneratingAll(false);
      return ok;
    }

    const texts = missing.map((s) => (scripts[s.id] || '').trim());
    const combinedText = texts.join('\n\n');
    setGeneratingAll(true);
    setGenError(null);
    try {
      const res = await fetch('/api/generate-voiceover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: combinedText,
          language: voiceLang,
          voice,
        }),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
          retryHint?: string;
        };
        if (res.status === 429 || errJson.code === 'TTS_QUOTA_EXCEEDED') {
          setGenError(
            isHi
              ? `Gemini TTS की आज की फ्री लिमिट पूरी हो गई है${errJson.retryHint ? ` (${errJson.retryHint} बाद रीसेट)` : ''}। आप नीचे दिए बटन से फ़्री ब्राउज़र वॉइस में प्रीव्यू चला सकते हैं।`
              : errJson.error ||
                  'Free-tier TTS daily limit reached. Use Free Browser Voice below to preview immediately.'
          );
        } else {
          setGenError(
            errJson.error ||
              (isHi
                ? 'वॉइसओवर तैयार करने में समस्या आई। कृपया फिर प्रयास करें।'
                : 'Unable to generate voiceover. Please try again.')
          );
        }
        return false;
      }

      const arrayBuf = await res.arrayBuffer();
      const ctx = ensureAudioContext();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const slices = splitAudioBufferByScripts(ctx, decoded, texts);

      setReadyAudioIds((prev) => {
        const next = new Set(prev);
        missing.forEach((scene, idx) => {
          audioBuffersRef.current[scene.id] = slices[idx] ?? decoded;
          next.add(scene.id);
        });
        return next;
      });
      return true;
    } catch {
      setGenError(
        isHi
          ? 'नेटवर्क या सर्वर त्रुटि। कृपया थोड़ी देर बाद फिर कोशिश करें।'
          : 'Network or server error while generating voiceover.'
      );
      return false;
    } finally {
      setGeneratingAll(false);
    }
  }, [ensureAudioContext, generateVoiceForScene, isHi, scenes, scripts, voice, voiceLang]);

  const handleGenerateAllVoices = async () => {
    if (generatingAll) return;
    const allOk = await generateMissingVoices();
    if (allOk) {
      onToast(
        isHi
          ? 'पूरा वॉइसओवर तैयार है! अब वीडियो चलाएं या डाउनलोड करें।'
          : 'All scene voiceovers ready! Play or export your video.'
      );
    }
  };

  // Sync music volume smoothly while playing
  useEffect(() => {
    if (musicCtrlRef.current) {
      musicCtrlRef.current.setVolume(musicMuted ? 0 : musicVolume);
    }
  }, [musicVolume, musicMuted]);

  const drawFrame = useCallback(
    (sceneIdx: number, sceneElapsed: number, sceneDur: number, globalTime: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = format === '9:16' ? 720 : 1280;
      const H = format === '9:16' ? 1280 : 720;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      const sceneList = scenesRef.current;
      const scene = sceneList[sceneIdx] ?? sceneList[0];
      if (!scene) return;
      const [accA, accB] = activeTemplate.accent;
      const titleText = voiceLang === 'hi' ? scene.titleHi : scene.titleEn;
      const bulletsList = voiceLang === 'hi' ? scene.bulletsHi : scene.bulletsEn;
      const portrait = format === '9:16';
      const pad = portrait ? 54 : 68;
      const t = Math.min(1, Math.max(0, sceneElapsed / Math.max(0.1, sceneDur)));
      const enterAlpha = Math.min(1, sceneElapsed / 0.45);
      const exitAlpha = Math.min(1, (sceneDur - sceneElapsed) / 0.35);
      const contentAlpha = Math.max(0, Math.min(enterAlpha, exitAlpha));
      const slideY = (1 - enterAlpha) * 28;

      // 1. Base obsidian gradient backdrop
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#09090b');
      bg.addColorStop(0.55, '#130c1c');
      bg.addColorStop(1, '#0b090f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Ambient radial glow blobs tinted to template accent
      const glowX1 = W * (0.25 + 0.08 * Math.sin(globalTime * 0.5 + sceneIdx));
      const glowY1 = H * (0.22 + 0.05 * Math.cos(globalTime * 0.4));
      const r1 = ctx.createRadialGradient(glowX1, glowY1, 10, glowX1, glowY1, W * 0.72);
      r1.addColorStop(0, hexToRgba(accA, 0.25));
      r1.addColorStop(1, hexToRgba(accA, 0));
      ctx.fillStyle = r1;
      ctx.fillRect(0, 0, W, H);

      const glowX2 = W * (0.78 - 0.07 * Math.sin(globalTime * 0.35 + sceneIdx));
      const glowY2 = H * (0.76 + 0.05 * Math.cos(globalTime * 0.45));
      const r2 = ctx.createRadialGradient(glowX2, glowY2, 10, glowX2, glowY2, W * 0.68);
      r2.addColorStop(0, hexToRgba(accB, 0.26));
      r2.addColorStop(1, hexToRgba(accB, 0));
      ctx.fillStyle = r2;
      ctx.fillRect(0, 0, W, H);

      // Ken Burns photo on hero/hook opening scenes
      const heroImg = imagesRef.current.hero;
      if ((scene.visual === 'hero' || scene.visual === 'hook') && heroImg) {
        ctx.save();
        ctx.globalAlpha = scene.visual === 'hero' ? 0.32 : 0.22;
        const scale = 1.05 + t * 0.07;
        const imgAspect = heroImg.width / heroImg.height;
        const boxAspect = W / H;
        let dw = W * scale;
        let dh = H * scale;
        if (imgAspect > boxAspect) dw = dh * imgAspect;
        else dh = dw / imgAspect;
        ctx.drawImage(heroImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Contrast scrim
      const scrim = ctx.createLinearGradient(0, 0, 0, H);
      scrim.addColorStop(0, 'rgba(9,9,11,0.55)');
      scrim.addColorStop(0.5, 'rgba(9,9,11,0.35)');
      scrim.addColorStop(1, 'rgba(9,9,11,0.88)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);

      // 2. Top progress segments
      const segGap = 8;
      const segTotalW = W - pad * 2;
      const segW = (segTotalW - segGap * (sceneList.length - 1)) / sceneList.length;
      const segY = portrait ? 44 : 30;
      sceneList.forEach((_, idx) => {
        const sx = pad + idx * (segW + segGap);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        drawRoundedRect(ctx, sx, segY, segW, 5, 3);
        ctx.fill();
        if (idx < sceneIdx || (idx === sceneIdx && t > 0)) {
          const fillW = idx < sceneIdx ? segW : segW * t;
          const pg = ctx.createLinearGradient(sx, segY, sx + segW, segY);
          pg.addColorStop(0, accA);
          pg.addColorStop(1, accB);
          ctx.fillStyle = pg;
          drawRoundedRect(ctx, sx, segY, Math.max(4, fillW), 5, 3);
          ctx.fill();
        }
      });

      // 3. Brand Header row
      const brandY = segY + 34;
      const brandImg = imagesRef.current.brand;
      if (brandImg) {
        ctx.save();
        drawRoundedRect(ctx, pad, brandY - 6, 40, 40, 11);
        ctx.clip();
        ctx.drawImage(brandImg, pad, brandY - 6, 40, 40);
        ctx.restore();
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px "Outfit", "Noto Sans Devanagari", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('InstaBoost Pro', pad + (brandImg ? 52 : 0), brandY + 21);

      ctx.fillStyle = 'rgba(244,244,245,0.72)';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${scene.step} / ${String(sceneList.length).padStart(2, '0')}`, W - pad, brandY + 21);

      // 4. Main Scene Content
      ctx.save();
      ctx.globalAlpha = contentAlpha;
      ctx.translate(0, slideY);

      const textX = pad;
      const textMaxW = portrait ? W - pad * 2 : W * 0.48;
      const kickerY = portrait ? 185 : 155;

      const kg = ctx.createLinearGradient(textX, kickerY, textX + 260, kickerY);
      kg.addColorStop(0, accA);
      kg.addColorStop(1, accB);
      ctx.fillStyle = kg;
      ctx.textAlign = 'left';
      ctx.font = `600 ${portrait ? 22 : 20}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
      ctx.fillText(scene.kicker, textX, kickerY);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${portrait ? 48 : 44}px "Outfit", "Noto Sans Devanagari", sans-serif`;
      const titleLines = wrapTextLines(ctx, titleText, textMaxW);
      let cursorY = kickerY + (portrait ? 60 : 54);
      titleLines.slice(0, 2).forEach((ln) => {
        ctx.fillText(ln, textX, cursorY);
        cursorY += portrait ? 58 : 52;
      });

      cursorY += 16;
      ctx.font = `500 ${portrait ? 25 : 22}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
      bulletsList.forEach((b, idx) => {
        const bAlpha = Math.max(0, Math.min(1, (sceneElapsed - idx * 0.35) / 0.45));
        ctx.save();
        ctx.globalAlpha = contentAlpha * (0.28 + 0.72 * bAlpha);
        const dotG = ctx.createLinearGradient(textX, cursorY - 10, textX + 18, cursorY + 8);
        dotG.addColorStop(0, accA);
        dotG.addColorStop(1, accB);
        ctx.fillStyle = dotG;
        ctx.beginPath();
        ctx.arc(textX + 9, cursorY - 8, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e4e4e7';
        ctx.fillText(b, textX + 28, cursorY);
        ctx.restore();
        cursorY += portrait ? 46 : 42;
      });

      // 5. Visual Feature Card
      const cardX = portrait ? pad : W * 0.56;
      const cardY = portrait ? Math.max(cursorY + 26, 520) : 138;
      const cardW = portrait ? W - pad * 2 : W - pad - W * 0.56;
      const cardH = portrait ? 410 : 395;

      ctx.fillStyle = 'rgba(20, 20, 26, 0.86)';
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (scene.visual === 'hero') {
        const innerPad = 24;
        if (brandImg) {
          ctx.save();
          drawRoundedRect(ctx, cardX + cardW / 2 - 58, cardY + 52, 116, 116, 30);
          ctx.clip();
          ctx.drawImage(brandImg, cardX + cardW / 2 - 58, cardY + 52, 116, 116);
          ctx.restore();
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 32px "Outfit", sans-serif';
        ctx.fillText('InstaBoost Pro', cardX + cardW / 2, cardY + 216);
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '500 20px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
        ctx.fillText('100% Free · Organic · Safe', cardX + cardW / 2, cardY + 256);

        const tags = ['Profiles', 'Reels', 'AI Studio', 'Tracker'];
        const tw = (cardW - innerPad * 2 - 24) / 4;
        tags.forEach((tg, i) => {
          const bx = cardX + innerPad + i * (tw + 8);
          ctx.fillStyle = hexToRgba(accA, 0.16);
          drawRoundedRect(ctx, bx, cardY + 305, tw, 44, 12);
          ctx.fill();
          ctx.fillStyle = '#fbcfe8';
          ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(tg, bx + tw / 2, cardY + 333);
        });
      } else if (scene.visual === 'hook' || scene.visual === 'tip' || scene.visual === 'cta') {
        // Bold editorial Instagram Reel card
        const pulseScale = 1 + 0.03 * Math.sin(globalTime * 3.2);
        const cg = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
        cg.addColorStop(0, hexToRgba(accA, 0.24));
        cg.addColorStop(1, hexToRgba(accB, 0.16));
        ctx.fillStyle = cg;
        drawRoundedRect(ctx, cardX + 20, cardY + 20, cardW - 40, cardH - 40, 22);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbcfe8';
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          scene.cardLabel ||
            (scene.visual === 'hook'
              ? 'ATTENTION HOOK'
              : scene.visual === 'cta'
                ? 'SAVE & SHARE'
                : 'CREATOR TIP'),
          cardX + cardW / 2,
          cardY + 112
        );

        ctx.save();
        ctx.translate(cardX + cardW / 2, cardY + 205);
        ctx.scale(pulseScale, pulseScale);
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${portrait ? 46 : 42}px "Outfit", "Noto Sans Devanagari", sans-serif`;
        const hiLines = wrapTextLines(
          ctx,
          scene.cardHighlight || titleText,
          cardW - 92
        ).slice(0, 2);
        hiLines.forEach((ln, idx) => {
          ctx.fillText(ln, 0, idx * 52 - (hiLines.length === 2 ? 18 : 0));
        });
        ctx.restore();

        const btnW = Math.min(280, cardW - 100);
        const bgBtn = ctx.createLinearGradient(
          cardX + cardW / 2 - btnW / 2,
          0,
          cardX + cardW / 2 + btnW / 2,
          0
        );
        bgBtn.addColorStop(0, accA);
        bgBtn.addColorStop(1, accB);
        ctx.fillStyle = bgBtn;
        drawRoundedRect(ctx, cardX + cardW / 2 - btnW / 2, cardY + 292, btnW, 54, 16);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          scene.visual === 'cta'
            ? 'Save · Share · Follow'
            : `${scene.step} · InstaBoost Pro`,
          cardX + cardW / 2,
          cardY + 326
        );
      } else if (scene.visual === 'myth') {
        // Myth vs Fact split card
        ctx.textAlign = 'left';
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(scene.cardLabel || 'MYTH VS FACT', cardX + 32, cardY + 54);

        const boxes = [
          {
            badge: '✕  MYTH',
            bg: 'rgba(244, 63, 94, 0.14)',
            fg: '#fda4af',
            text: bulletsList[0] || titleText,
          },
          {
            badge: '✓  FACT',
            bg: 'rgba(16, 185, 129, 0.15)',
            fg: '#6ee7b7',
            text: bulletsList[1] || bulletsList[0] || '',
          },
        ];
        boxes.forEach((bx, i) => {
          const ry = cardY + 80 + i * 145;
          ctx.fillStyle = bx.bg;
          drawRoundedRect(ctx, cardX + 26, ry, cardW - 52, 122, 18);
          ctx.fill();
          ctx.fillStyle = bx.fg;
          ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(bx.badge, cardX + 48, ry + 38);
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
          const lines = wrapTextLines(ctx, bx.text, cardW - 96).slice(0, 2);
          lines.forEach((ln, li) => {
            ctx.fillText(ln, cardX + 48, ry + 74 + li * 30);
          });
        });
      } else if (scene.visual === 'checklist' || scene.visual === 'safety') {
        ctx.textAlign = 'left';
        const rows =
          scene.visual === 'safety'
            ? [
                { label: 'Google Sign-In', sub: 'Verified OAuth security' },
                { label: 'No Instagram Password', sub: 'Only public username used' },
                { label: 'Spam Report & Block', sub: 'Community safety built-in' },
              ]
            : bulletsList.map((text, idx) => ({
                label: text,
                sub: `Step 0${idx + 1} · ${scene.cardHighlight || 'Action Plan'}`,
              }));
        rows.forEach((row, i) => {
          const ry = cardY + 52 + i * 108;
          ctx.fillStyle = 'rgba(9,9,11,0.75)';
          drawRoundedRect(ctx, cardX + 26, ry, cardW - 52, 86, 18);
          ctx.fill();
          const cg = ctx.createLinearGradient(cardX + 46, ry + 22, cardX + 86, ry + 62);
          cg.addColorStop(0, accA);
          cg.addColorStop(1, accB);
          ctx.fillStyle = cg;
          drawRoundedRect(ctx, cardX + 46, ry + 21, 44, 44, 13);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 24px sans-serif';
          ctx.fillText('✓', cardX + 59, ry + 51);
          ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
          const shortTitle = row.label.length > 30 ? `${row.label.slice(0, 29)}…` : row.label;
          ctx.fillText(shortTitle, cardX + 108, ry + 42);
          ctx.fillStyle = '#a1a1aa';
          ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(row.sub, cardX + 108, ry + 68);
        });
      } else if (scene.visual === 'profiles') {
        const cards = [
          { name: 'Aarav Visuals', handle: '@aarav.creates · Travel', likes: 48 },
          { name: 'Meera Style', handle: '@meerastudio · Fashion', likes: 62 },
          { name: 'Kabir Fitness', handle: '@kabir.fit · Wellness', likes: 39 },
        ];
        ctx.textAlign = 'left';
        cards.forEach((c, i) => {
          const ry = cardY + 38 + i * 116;
          ctx.fillStyle = 'rgba(9,9,11,0.75)';
          drawRoundedRect(ctx, cardX + 24, ry, cardW - 48, 96, 18);
          ctx.fill();
          const av = ctx.createLinearGradient(cardX + 42, ry + 20, cardX + 96, ry + 76);
          av.addColorStop(0, i === 1 ? accB : accA);
          av.addColorStop(1, '#6d28d9');
          ctx.fillStyle = av;
          drawRoundedRect(ctx, cardX + 42, ry + 20, 56, 56, 16);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 20px "Outfit", sans-serif';
          ctx.fillText(
            c.name
              .split(' ')
              .map((w) => w[0])
              .join(''),
            cardX + 57,
            ry + 55
          );
          ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(c.name, cardX + 114, ry + 45);
          ctx.fillStyle = '#a1a1aa';
          ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(c.handle, cardX + 114, ry + 72);

          const pulse = i === Math.floor(globalTime) % 3;
          ctx.fillStyle = pulse ? hexToRgba(accA, 0.28) : 'rgba(255,255,255,0.08)';
          drawRoundedRect(ctx, cardX + cardW - 122, ry + 28, 78, 40, 12);
          ctx.fill();
          ctx.fillStyle = pulse ? '#f9a8d4' : '#e4e4e7';
          ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(`♥ ${c.likes + (pulse ? 1 : 0)}`, cardX + cardW - 106, ry + 54);
        });
      } else if (scene.visual === 'reels') {
        const imgs = [
          imagesRef.current.travel,
          imagesRef.current.lifestyle,
          imagesRef.current.fashion,
        ];
        const gap = 16;
        const rw = (cardW - 48 - gap * 2) / 3;
        const rh = cardH - 64;
        imgs.forEach((im, i) => {
          const rx = cardX + 24 + i * (rw + gap);
          const lift = Math.sin(globalTime * 2 + i * 1.1) * 6;
          const ry = cardY + 32 + lift;
          ctx.save();
          drawRoundedRect(ctx, rx, ry, rw, rh, 18);
          ctx.clip();
          if (im) {
            ctx.drawImage(im, rx, ry, rw, rh);
          } else {
            const fb = ctx.createLinearGradient(rx, ry, rx, ry + rh);
            fb.addColorStop(0, accA);
            fb.addColorStop(1, '#581c87');
            ctx.fillStyle = fb;
            ctx.fillRect(rx, ry, rw, rh);
          }
          const rs = ctx.createLinearGradient(rx, ry + rh * 0.5, rx, ry + rh);
          rs.addColorStop(0, 'rgba(0,0,0,0)');
          rs.addColorStop(1, 'rgba(0,0,0,0.82)');
          ctx.fillStyle = rs;
          ctx.fillRect(rx, ry, rw, rh);
          ctx.restore();

          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.beginPath();
          ctx.arc(rx + rw / 2, ry + rh / 2, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(rx + rw / 2 - 6, ry + rh / 2 - 10);
          ctx.lineTo(rx + rw / 2 + 10, ry + rh / 2);
          ctx.lineTo(rx + rw / 2 - 6, ry + rh / 2 + 10);
          ctx.closePath();
          ctx.fill();
        });
      } else if (scene.visual === 'captions') {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('AI Caption Output · Hindi & English', cardX + 30, cardY + 54);

        ctx.fillStyle = 'rgba(9,9,11,0.78)';
        drawRoundedRect(ctx, cardX + 26, cardY + 76, cardW - 52, 165, 18);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
        const sample =
          voiceLang === 'hi'
            ? '“हर शाम एक नई कहानी लेकर आती है। अपने सफ़र को दिल से जियो और आगे बढ़ते रहो।”'
            : '“Golden hour turns ordinary moments into stories worth saving. Keep creating.”';
        const typedChars = Math.max(8, Math.floor(sample.length * Math.min(1, t * 1.45)));
        const lines = wrapTextLines(ctx, sample.slice(0, typedChars), cardW - 96);
        lines.slice(0, 4).forEach((ln, idx) => {
          ctx.fillText(ln, cardX + 46, cardY + 124 + idx * 34);
        });

        ctx.fillStyle = '#f472b6';
        ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('#OrganicGrowth  #ReelsIndia  #CreatorLife', cardX + 30, cardY + 286);
        ctx.fillStyle = '#c084fc';
        ctx.fillText('#DailyReels  #InstaTips  #AestheticFeed', cardX + 30, cardY + 320);

        ctx.fillStyle = hexToRgba(accA, 0.2);
        drawRoundedRect(ctx, cardX + 30, cardY + 340, 148, 38, 10);
        ctx.fill();
        ctx.fillStyle = '#fbcfe8';
        ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Copy all tags', cardX + 52, cardY + 365);
      } else if (scene.visual === 'tracker') {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Organic Follower Progress', cardX + 30, cardY + 52);

        const shownCount = Math.round(1240 + 480 * Math.min(1, t * 1.25));
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 44px "Outfit", sans-serif';
        ctx.fillText(shownCount.toLocaleString(), cardX + 30, cardY + 104);
        ctx.fillStyle = accA;
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`+${shownCount - 1240} organic`, cardX + 185, cardY + 100);

        const gx = cardX + 30;
        const gy = cardY + 145;
        const gw = cardW - 60;
        const gh = 195;
        const pts = [0.78, 0.72, 0.61, 0.56, 0.41, 0.28, 0.14];
        const drawProgress = Math.min(1, t * 1.3);

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 4; g++) {
          const ly = gy + (gh / 3) * g;
          ctx.beginPath();
          ctx.moveTo(gx, ly);
          ctx.lineTo(gx + gw, ly);
          ctx.stroke();
        }

        const maxIdx = (pts.length - 1) * drawProgress;
        const curveG = ctx.createLinearGradient(gx, gy, gx, gy + gh);
        curveG.addColorStop(0, hexToRgba(accA, 0.38));
        curveG.addColorStop(1, hexToRgba(accB, 0));
        ctx.beginPath();
        ctx.moveTo(gx, gy + gh);
        for (let i = 0; i <= Math.floor(maxIdx); i++) {
          const px = gx + (gw / (pts.length - 1)) * i;
          const py = gy + gh * pts[i];
          ctx.lineTo(px, py);
        }
        const lastX = gx + (gw / (pts.length - 1)) * maxIdx;
        const frac = maxIdx - Math.floor(maxIdx);
        const p0 = pts[Math.floor(maxIdx)];
        const p1 = pts[Math.min(pts.length - 1, Math.floor(maxIdx) + 1)];
        const lastY = gy + gh * (p0 + (p1 - p0) * frac);
        ctx.lineTo(lastX, lastY);
        ctx.lineTo(lastX, gy + gh);
        ctx.closePath();
        ctx.fillStyle = curveG;
        ctx.fill();

        const lineG = ctx.createLinearGradient(gx, gy, gx + gw, gy);
        lineG.addColorStop(0, accA);
        lineG.addColorStop(1, accB);
        ctx.strokeStyle = lineG;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= Math.floor(maxIdx); i++) {
          const px = gx + (gw / (pts.length - 1)) * i;
          const py = gy + gh * pts[i];
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineTo(lastX, lastY);
        ctx.stroke();

        ctx.fillStyle = '#f9a8d4';
        ctx.beginPath();
        ctx.arc(lastX, lastY, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 6. Subtitle Bar
      const subText = (scripts[scene.id] || '').trim();
      const subBoxH = portrait ? 168 : 112;
      const subBoxY = H - subBoxH - (portrait ? 96 : 54);
      ctx.fillStyle = 'rgba(9,9,11,0.78)';
      drawRoundedRect(ctx, pad, subBoxY, W - pad * 2, subBoxH, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#f4f4f5';
      ctx.textAlign = 'center';
      ctx.font = `500 ${portrait ? 23 : 20}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      const subLines = wrapTextLines(ctx, subText, W - pad * 2 - 48).slice(0, portrait ? 4 : 2);
      const lineHeight = portrait ? 33 : 30;
      const totalSubH = subLines.length * lineHeight;
      const startSubY = subBoxY + (subBoxH - totalSubH) / 2 + lineHeight * 0.78;
      subLines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, startSubY + idx * lineHeight);
      });

      // 7. Audio Visualizer Bars
      const barCount = portrait ? 28 : 42;
      const barAreaW = W - pad * 2;
      const barStep = barAreaW / barCount;
      const barBaseY = H - (portrait ? 54 : 28);
      for (let i = 0; i < barCount; i++) {
        const activeAmp = playbackStateRef.current.playing
          ? 0.35 + 0.65 * Math.abs(Math.sin(globalTime * 5.2 + i * 0.45))
          : 0.22;
        const bh = 6 + activeAmp * 20;
        const bgBar = ctx.createLinearGradient(0, barBaseY - bh, 0, barBaseY);
        bgBar.addColorStop(0, accA);
        bgBar.addColorStop(1, accB);
        ctx.fillStyle = bgBar;
        drawRoundedRect(ctx, pad + i * barStep + 2, barBaseY - bh, Math.max(3, barStep - 6), bh, 3);
        ctx.fill();
      }
    },
    [activeTemplate.accent, format, scripts, voiceLang]
  );

  useEffect(() => {
    if (isPlaying) return;
    const scene = scenes[activeSceneIndex] ?? scenes[0];
    if (!scene) return;
    void document.fonts.ready.then(() => {
      drawFrame(activeSceneIndex, getSceneDuration(scene) * 0.55, getSceneDuration(scene), 1.4);
    });
  }, [activeSceneIndex, drawFrame, format, getSceneDuration, isPlaying, scenes, scripts]);

  const playSceneVoice = useCallback(
    (sceneId: string, ctx: AudioContext, dest: AudioNode | null) => {
      if (activeVoiceSourceRef.current) {
        try {
          activeVoiceSourceRef.current.stop();
        } catch {
          // Ignore
        }
        activeVoiceSourceRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      const buf = audioBuffersRef.current[sceneId];
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const gain = ctx.createGain();
        gain.gain.value = 1.18;
        src.connect(gain);
        gain.connect(ctx.destination);
        if (dest) gain.connect(dest);

        musicCtrlRef.current?.setDucking(true);
        src.onended = () => {
          musicCtrlRef.current?.setDucking(false);
        };
        src.start();
        activeVoiceSourceRef.current = src;
        return;
      }

      // Free browser voice fallback (for live Preview only when Gemini TTS quota is reached)
      if (
        useBrowserVoiceRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        const text = (scripts[sceneId] || '').trim();
        if (!text) return;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = voiceLang === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = 0.98;
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) =>
          v.lang.toLowerCase().startsWith(voiceLang === 'hi' ? 'hi' : 'en')
        );
        if (match) utter.voice = match;
        utter.onstart = () => musicCtrlRef.current?.setDucking(true);
        utter.onend = () => musicCtrlRef.current?.setDucking(false);
        utter.onerror = () => musicCtrlRef.current?.setDucking(false);
        window.speechSynthesis.speak(utter);
        return;
      }

      musicCtrlRef.current?.setDucking(false);
    },
    [scripts, voiceLang]
  );

  const startPlayback = async (
    record: boolean,
    mode: 'auto' | 'browser' | 'music-only' = 'auto'
  ) => {
    stopPlayback(false);
    await document.fonts.ready;

    const ctx = ensureAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (mode === 'auto') {
      const missingCount = scenes.filter((s) => !audioBuffersRef.current[s.id]).length;
      if (missingCount > 0) {
        onToast(
          isHi
            ? 'पूरे वीडियो का वॉइसओवर एक ही बार में तैयार हो रहा है…'
            : 'Generating full video voiceover in one request…'
        );
        const voicesReady = await generateMissingVoices();
        if (!voicesReady) return;
        if (ctx.state === 'suspended') await ctx.resume();
      }
      useBrowserVoiceRef.current = false;
    } else if (mode === 'browser') {
      useBrowserVoiceRef.current = true;
    } else {
      useBrowserVoiceRef.current = false;
    }

    const dest = record ? ctx.createMediaStreamDestination() : null;
    destNodeRef.current = dest;

    const music = createBackgroundMusic(ctx, musicMood, musicMuted ? 0 : musicVolume);
    music.outputNode.connect(ctx.destination);
    if (dest) music.outputNode.connect(dest);
    music.start();
    musicCtrlRef.current = music;

    if (record && canvasRef.current) {
      const canvasStream = canvasRef.current.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];
      if (dest) tracks.push(...dest.stream.getAudioTracks());
      const combined = new MediaStream(tracks);

      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(
        combined,
        mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined
      );
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `InstaBoost-${activeTemplate.id}-${voiceLang === 'hi' ? 'Hindi' : 'English'}-${format === '9:16' ? 'Reel' : 'Wide'}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsRecording(false);
        onToast(
          isHi ? 'वीडियो सफलतापूर्वक डाउनलोड हो गया!' : 'Video downloaded successfully!'
        );
      };
      recorder.start(250);
      recorderRef.current = recorder;
      setIsRecording(true);
    }

    const now = performance.now() / 1000;
    const totDur = scenes.reduce((sum, s) => sum + getSceneDuration(s), 0);
    playbackStateRef.current = {
      playing: true,
      sceneIndex: 0,
      sceneStartTime: now,
      totalStartTime: now,
      totalDuration: totDur,
    };
    setActiveSceneIndex(0);
    setPlaybackProgress(0);
    setElapsedSec(0);
    setIsPlaying(true);

    playSceneVoice(scenes[0].id, ctx, dest);

    const loop = () => {
      if (!playbackStateRef.current.playing) return;
      const tNow = performance.now() / 1000;
      const st = playbackStateRef.current;
      const sceneList = scenesRef.current;
      const curScene = sceneList[st.sceneIndex];
      const curDur = getSceneDuration(curScene);
      const sceneElapsed = tNow - st.sceneStartTime;
      const globalElapsed = tNow - st.totalStartTime;

      if (sceneElapsed >= curDur) {
        if (st.sceneIndex < sceneList.length - 1) {
          st.sceneIndex += 1;
          st.sceneStartTime = tNow;
          setActiveSceneIndex(st.sceneIndex);
          playSceneVoice(sceneList[st.sceneIndex].id, ctx, destNodeRef.current);
          drawFrame(st.sceneIndex, 0, getSceneDuration(sceneList[st.sceneIndex]), globalElapsed);
        } else {
          setPlaybackProgress(1);
          setElapsedSec(st.totalDuration);
          stopPlaybackRef.current();
          return;
        }
      } else {
        drawFrame(st.sceneIndex, sceneElapsed, curDur, globalElapsed);
      }

      setElapsedSec(Math.min(st.totalDuration, globalElapsed));
      setPlaybackProgress(Math.min(1, globalElapsed / Math.max(0.1, st.totalDuration)));
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const editingScene = scenes.find((s) => s.id === editingSceneId) ?? scenes[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {isHi ? 'इंस्टाग्राम वीडियो स्टूडियो' : 'Instagram Reel Video Studio'}
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            {isHi
              ? 'तैयार हिंदी रील्स चुनें या अपने किसी भी विषय पर नया वीडियो बनाएं — आवाज़ और म्यूज़िक अपने-आप जुड़ते हैं।'
              : 'Pick a ready-made Instagram Reel template or generate a fresh custom video with auto voiceover and background music.'}
          </p>
        </div>

        {/* Aspect Ratio Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-zinc-900 border border-zinc-800 self-start sm:self-auto shrink-0">
          {(['9:16', '16:9'] as VideoFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              disabled={isPlaying}
              onClick={() => setFormat(fmt)}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50 transition-colors ${
                format === fmt ? 'ig-gradient text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {fmt === '9:16' ? '9:16 Reel' : '16:9 Wide'}
            </button>
          ))}
        </div>
      </div>

      {/* Template Library & Custom Reel Generator */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Film className="w-4 h-4 text-pink-400" />
          <span>
            {isHi
              ? `तैयार इंस्टाग्राम वीडियो (${templates.length})`
              : `Ready-Made Instagram Videos (${templates.length})`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {templates.map((tpl) => {
            const active = tpl.id === activeTemplate.id;
            return (
              <button
                key={tpl.id}
                type="button"
                disabled={isPlaying || generatingAll}
                onClick={() => applyTemplate(tpl)}
                className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer space-y-2 disabled:opacity-60 ${
                  active
                    ? 'bg-zinc-900 border-pink-500/70'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold tracking-wide uppercase"
                    style={{ color: tpl.accent[0] }}
                  >
                    {isHi ? tpl.badgeHi : tpl.badgeEn}
                  </span>
                  {active && <Check className="w-4 h-4 text-pink-400 shrink-0" />}
                </div>
                <p className="text-sm font-semibold text-white leading-snug">
                  {isHi ? tpl.nameHi : tpl.nameEn}
                </p>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {isHi ? tpl.descHi : tpl.descEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Custom AI Reel Generator */}
        <form
          onSubmit={(e) => void handleCreateCustomReel(e)}
          className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            maxLength={140}
            placeholder={
              isHi
                ? 'नया वीडियो विषय लिखें (जैसे: फिटनेस टिप्स, ट्रैवल रील, कुकिंग चैनल)...'
                : 'Enter a new Reel topic (e.g. Fitness motivation, Travel tips, Cooking promo)...'
            }
            className="flex-1 min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
          />
          <button
            type="submit"
            disabled={creatingCustom || !customTopic.trim() || generatingAll || isPlaying}
            className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white whitespace-nowrap disabled:opacity-50 cursor-pointer shrink-0"
          >
            {creatingCustom ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {creatingCustom
                ? isHi
                  ? 'वीडियो बन रहा है…'
                  : 'Creating…'
                : isHi
                  ? 'नया वीडियो बनाएं'
                  : 'Create New Video'}
            </span>
          </button>
        </form>
        {customError && (
          <p className="text-xs text-amber-300 leading-relaxed" role="status">
            {customError}
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Video Preview Canvas */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800 p-3 flex flex-col items-center">
            <div
              className={`w-full overflow-hidden rounded-2xl bg-zinc-950 ${
                format === '9:16' ? 'aspect-[9/16] max-h-[540px]' : 'aspect-[16/9]'
              }`}
            >
              <canvas ref={canvasRef} className="w-full h-full object-contain block" />
            </div>

            {/* Progress Bar */}
            <div className="w-full px-1 pt-3 space-y-2">
              <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full ig-gradient transition-[width] duration-100"
                  style={{ width: `${playbackProgress * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                <span>{formatTime(elapsedSec)}</span>
                <span>
                  {isHi
                    ? `सीन ${activeSceneIndex + 1}/${scenes.length}`
                    : `Scene ${activeSceneIndex + 1}/${scenes.length}`}
                </span>
                <span>{formatTime(totalDuration)}</span>
              </div>
            </div>

            {/* Transport Controls */}
            <div className="w-full pt-3 flex items-center gap-2">
              {!isPlaying ? (
                <button
                  type="button"
                  disabled={generatingAll}
                  onClick={() => void startPlayback(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {generatingAll ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  <span>
                    {generatingAll
                      ? `${readyAudioIds.size}/${scenes.length}…`
                      : isHi
                        ? 'प्रीव्यू चलाएं'
                        : 'Preview'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => stopPlayback(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-white cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                  <span>{isHi ? 'रोकें' : 'Stop'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={isPlaying || generatingAll}
                onClick={() => void startPlayback(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl ig-gradient text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {generatingAll ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {isRecording
                    ? isHi
                      ? 'रिकॉर्ड हो रहा है…'
                      : 'Recording…'
                    : generatingAll
                      ? isHi
                        ? 'वॉइस बन रही है…'
                        : 'Preparing voice…'
                      : isHi
                        ? 'वीडियो डाउनलोड'
                        : 'Export Video'}
                </span>
              </button>
            </div>

            {genError && (
              <div className="w-full pt-2 space-y-2" role="alert">
                <p className="text-xs text-amber-300 text-center leading-relaxed">{genError}</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => void startPlayback(false, 'browser')}
                    className="flex-1 min-h-[38px] px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    {isHi ? 'फ़्री ब्राउज़र वॉइस से प्रीव्यू' : 'Preview w/ Browser Voice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void startPlayback(true, 'music-only')}
                    className="flex-1 min-h-[38px] px-3 rounded-xl bg-zinc-950 border border-zinc-700 hover:border-zinc-500 text-xs font-semibold text-zinc-200 cursor-pointer"
                  >
                    {isHi ? 'सिर्फ़ म्यूज़िक के साथ डाउनलोड' : 'Export Music Only'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-zinc-500 leading-relaxed text-center">
            {isHi
              ? 'प्रीव्यू या डाउनलोड दबाते ही वॉइसओवर अपने-आप तैयार होकर बैकग्राउंड म्यूज़िक के साथ जुड़ जाएगा।'
              : 'Pressing Preview or Export Video automatically generates the voiceover and mixes it with the background music.'}
          </p>
        </div>

        {/* Right: Audio, Music & Script Controls */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Voiceover Panel */}
          <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Mic className="w-4 h-4 text-pink-400 shrink-0" />
                <h2 className="text-base font-semibold text-white">
                  {isHi ? 'हिंदी / इंग्लिश वॉइसओवर' : 'Hindi / English Voiceover'}
                </h2>
              </div>
              <span className="text-xs text-zinc-400 tabular-nums">
                {readyAudioIds.size}/{scenes.length} {isHi ? 'सीन तैयार' : 'scenes ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="inline-flex p-1 rounded-xl bg-zinc-950 border border-zinc-800">
                <button
                  type="button"
                  onClick={() => handleVoiceLangChange('hi')}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                    voiceLang === 'hi' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  हिंदी (Hindi)
                </button>
                <button
                  type="button"
                  onClick={() => handleVoiceLangChange('en')}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                    voiceLang === 'en' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>

              <select
                value={voice}
                onChange={(e) => {
                  setVoice(e.target.value as VoiceName);
                  audioBuffersRef.current = {};
                  setReadyAudioIds(new Set());
                }}
                aria-label="Voice style"
                className="min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white focus:outline-none focus:border-pink-500"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            {genError && (
              <p className="text-xs text-amber-300 leading-relaxed" role="alert">
                {genError}
              </p>
            )}

            <button
              type="button"
              disabled={generatingAll || generatingSceneId !== null}
              onClick={() => void handleGenerateAllVoices()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {generatingAll ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              <span>
                {generatingAll
                  ? isHi
                    ? `वॉइसओवर बन रहा है (${readyAudioIds.size}/${scenes.length})…`
                    : `Generating voice (${readyAudioIds.size}/${scenes.length})…`
                  : isHi
                    ? 'पूरा वॉइसओवर तैयार करें'
                    : 'Generate All Voiceovers'}
              </span>
            </button>
          </section>

          {/* Background Music Mixer */}
          <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Music className="w-4 h-4 text-purple-400 shrink-0" />
                <h2 className="text-base font-semibold text-white">
                  {isHi ? 'बैकग्राउंड म्यूज़िक' : 'Background Music'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMusicMuted((m) => !m)}
                aria-label="Toggle music mute"
                className="min-w-[38px] min-h-[38px] rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
              >
                {musicMuted ? (
                  <VolumeX className="w-4 h-4 text-zinc-500" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMusicMood(m.id)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    musicMood === m.id
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {isHi ? m.labelHi : m.labelEn}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 w-16 shrink-0">
                {isHi ? 'वॉल्यूम' : 'Volume'}
              </span>
              <input
                type="range"
                min={0}
                max={0.7}
                step={0.02}
                value={musicMuted ? 0 : musicVolume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setMusicVolume(val);
                  if (val > 0 && musicMuted) setMusicMuted(false);
                }}
                className="flex-1 accent-pink-500 cursor-pointer"
              />
              <span className="text-xs text-zinc-300 tabular-nums w-10 text-right">
                {Math.round((musicMuted ? 0 : musicVolume) * 100)}%
              </span>
            </div>
          </section>

          {/* Scene Timeline & Script Editor */}
          <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-4">
            <h2 className="text-base font-semibold text-white">
              {isHi ? 'सीन और स्क्रिप्ट संपादित करें' : 'Scenes & Script Editor'}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {scenes.map((scene, idx) => {
                const selected = editingSceneId === scene.id;
                const hasAudio = readyAudioIds.has(scene.id);
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      setEditingSceneId(scene.id);
                      if (!isPlaying) setActiveSceneIndex(idx);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                      selected
                        ? 'bg-pink-500/12 border-pink-500/50 text-white'
                        : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                      <span className="tabular-nums">{scene.step}</span>
                      {hasAudio && <Check className="w-3.5 h-3.5 text-pink-400" />}
                    </div>
                    <p className="text-xs font-medium truncate">
                      {voiceLang === 'hi' ? scene.titleHi : scene.titleEn}
                    </p>
                  </button>
                );
              })}
            </div>

            {editingScene && (
              <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="scene-script" className="text-xs font-medium text-zinc-300">
                    {editingScene.step} ·{' '}
                    {voiceLang === 'hi' ? editingScene.titleHi : editingScene.titleEn}
                  </label>
                  <button
                    type="button"
                    disabled={generatingSceneId !== null || generatingAll}
                    onClick={() => void generateVoiceForScene(editingScene.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-zinc-800 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50 cursor-pointer"
                  >
                    {generatingSceneId === editingScene.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="w-3.5 h-3.5" />
                    )}
                    <span>{isHi ? 'इस सीन की आवाज़ बनाएं' : 'Generate scene voice'}</span>
                  </button>
                </div>
                <textarea
                  id="scene-script"
                  rows={3}
                  maxLength={600}
                  value={scripts[editingScene.id] || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setScripts((prev) => ({ ...prev, [editingScene.id]: val }));
                    if (audioBuffersRef.current[editingScene.id]) {
                      delete audioBuffersRef.current[editingScene.id];
                      setReadyAudioIds((prev) => {
                        const next = new Set(prev);
                        next.delete(editingScene.id);
                        return next;
                      });
                    }
                  }}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white leading-relaxed focus:outline-none focus:border-pink-500"
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
