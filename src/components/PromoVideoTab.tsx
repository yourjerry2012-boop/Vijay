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
  getMoodBpm,
  type MusicController,
  type MusicMood,
} from '../utils/bgMusic';
import {
  REEL_THEMES,
  renderViralReelFrame,
  type ReelThemeId,
} from '../utils/reelRenderer';
import reelAppealImg from '../assets/images/reel_appeal_photo_1798359690100.jpg';
import reelEmailImg from '../assets/images/reel_email_photo_1798359690578.jpg';
import reelRestoredImg from '../assets/images/reel_restored_photo_1798359692477.jpg';
import reelSuspendedImg from '../assets/images/reel_suspended_photo_1798359690105.jpg';
import reelWarningImg from '../assets/images/reel_warning_photo_1798359691732.jpg';

interface PromoVideoTabProps {
  language: Language;
  onToast: (msg: string) => void;
}

type VideoFormat = '9:16' | '16:9';
type VoiceName = 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr' | 'Kore';
type VoiceLang = 'hinglish' | 'hi' | 'en';
type VoiceVibe = 'aesthetic' | 'storyteller' | 'hype' | 'calm';

const VOICE_OPTIONS: { id: VoiceName; label: string }[] = [
  { id: 'Charon', label: 'Charon · Deep Male' },
  { id: 'Fenrir', label: 'Fenrir · Bold Baritone' },
  { id: 'Puck', label: 'Puck · Energetic Male' },
  { id: 'Zephyr', label: 'Zephyr · Warm Studio' },
  { id: 'Kore', label: 'Kore · Soft Female' },
];

const VOICE_VIBES: {
  id: VoiceVibe;
  labelHi: string;
  labelEn: string;
  prompt: (lang: VoiceLang) => string;
}[] = [
  {
    id: 'aesthetic',
    labelHi: 'डीप एस्थेटिक',
    labelEn: 'Deep Aesthetic',
    prompt: (lang) =>
      lang === 'hinglish'
        ? 'Deep, rich, warm Indian male baritone voice speaking natural modern Hinglish like a late-night podcast creator; resonant chest tone, smooth unhurried pacing, and clear pauses between paragraphs'
        : lang === 'hi'
          ? 'Deep, rich, warm Indian male baritone voice like a late-night podcast creator; natural conversational Hindi with resonant chest tone, smooth pacing, and clear pauses between paragraphs'
          : 'Deep, rich, warm male baritone studio-podcast voice with resonant chest tone, smooth cinematic pacing, and clear pauses between paragraphs',
  },
  {
    id: 'storyteller',
    labelHi: 'डीप स्टोरीटेलर',
    labelEn: 'Deep Storyteller',
    prompt: (lang) =>
      lang === 'hinglish'
        ? 'Deep, grounded Indian male storyteller speaking realistic Hinglish with calm authority, reassuring warmth, and natural pauses like guiding a close friend step by step'
        : 'Deep, grounded male storyteller with calm authority, resonant warmth, and natural emotional pauses',
  },
  {
    id: 'hype',
    labelHi: 'क्रिएटर एनर्जी',
    labelEn: 'Energetic Male',
    prompt: (lang) =>
      lang === 'hinglish'
        ? 'Confident, deep-voiced Indian male Instagram creator speaking crisp modern Hinglish with engaging hook energy and clear diction'
        : 'Confident, deep-voiced male Instagram creator narrator with crisp diction and lively engaging pacing',
  },
  {
    id: 'calm',
    labelHi: 'शांत गाइड',
    labelEn: 'Calm Guide',
    prompt: () =>
      'Deep, gentle, trustworthy male tutorial guide with slow steady pacing, clear pronunciation, and comforting baritone tone',
  },
];

const MOOD_OPTIONS: { id: MusicMood; labelHi: string; labelEn: string }[] = [
  { id: 'lofi', labelHi: 'लो-फाई चिल', labelEn: 'Lo-Fi Chill' },
  { id: 'upbeat', labelHi: 'अपबीट क्रिएटर', labelEn: 'Upbeat Creator' },
  { id: 'ambient', labelHi: 'सॉफ्ट एम्बिएंट', labelEn: 'Soft Ambient' },
];

function getSceneScript(scene: VideoScene, lang: VoiceLang): string {
  if (lang === 'hinglish') return scene.scriptHinglish || scene.scriptEn;
  if (lang === 'hi') return scene.scriptHi;
  return scene.scriptEn;
}

function getSceneTitle(scene: VideoScene, lang: VoiceLang): string {
  if (lang === 'hinglish') return scene.titleHinglish || scene.titleEn;
  if (lang === 'hi') return scene.titleHi;
  return scene.titleEn;
}

const DEFAULT_TEMPLATE =
  VIDEO_TEMPLATES.find((t) => t.id === 'account-suspended') ?? VIDEO_TEMPLATES[0];

export const PromoVideoTab: React.FC<PromoVideoTabProps> = ({ language, onToast }) => {
  const isHi = language === 'hi';

  const [templates, setTemplates] = useState<VideoTemplate[]>(VIDEO_TEMPLATES);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(DEFAULT_TEMPLATE.id);
  const activeTemplate =
    templates.find((t) => t.id === selectedTemplateId) ?? templates[0];
  const scenes = activeTemplate.scenes;

  const [format, setFormat] = useState<VideoFormat>('9:16');
  const [themeId, setThemeId] = useState<ReelThemeId>('neon');
  const [voice, setVoice] = useState<VoiceName>(DEFAULT_TEMPLATE.defaultVoice);
  const [voiceVibe, setVoiceVibe] = useState<VoiceVibe>('aesthetic');
  const [voiceLang, setVoiceLang] = useState<VoiceLang>('hinglish');
  const [musicMood, setMusicMood] = useState<MusicMood>(DEFAULT_TEMPLATE.defaultMood);
  const [musicVolume, setMusicVolume] = useState(0.24);
  const [musicMuted, setMusicMuted] = useState(false);
  const [imagesLoadedTick, setImagesLoadedTick] = useState(0);

  const [scripts, setScripts] = useState<Record<string, string>>(() =>
    Object.fromEntries(DEFAULT_TEMPLATE.scenes.map((s) => [s.id, getSceneScript(s, 'hinglish')]))
  );
  const [editingSceneId, setEditingSceneId] = useState<string>(DEFAULT_TEMPLATE.scenes[0].id);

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
  const activeUtterRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const destNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const stopPlaybackRef = useRef<() => void>(() => {});
  const scenesRef = useRef<VideoScene[]>(scenes);
  const scriptsRef = useRef<Record<string, string>>(scripts);

  useEffect(() => {
    scenesRef.current = scenes;
  }, [scenes]);

  useEffect(() => {
    scriptsRef.current = scripts;
  }, [scripts]);

  const playbackStateRef = useRef({
    playing: false,
    sceneIndex: 0,
    sceneStartTime: 0,
    totalStartTime: 0,
    totalDuration: DEFAULT_TEMPLATE.scenes.reduce((acc, s) => acc + s.fallbackDuration, 0),
    voiceActive: false,
    voiceEndedAt: null as number | null,
    voiceStartedAt: 0,
  });

  // Preload images for crisp canvas drawing
  useEffect(() => {
    const map: Record<string, string> = {
      hero: HERO_IMAGE,
      brand: BRAND_ICON_IMAGE,
      travel: COVER_OPTIONS[0].image || '',
      lifestyle: COVER_OPTIONS[1].image || '',
      fashion: COVER_OPTIONS[2].image || '',
      igSuspended: reelSuspendedImg,
      igEmail: reelEmailImg,
      igAppeal: reelAppealImg,
      igWarning: reelWarningImg,
      igRestored: reelRestoredImg,
    };
    Object.entries(map).forEach(([key, src]) => {
      if (!src) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        imagesRef.current[key] = img;
        setImagesLoadedTick((n) => n + 1);
      };
    });
    // Warm up device voice list so male Hindi voices are ready before Preview starts
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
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
    if (buf) return Math.max(4.5, buf.duration + 0.65);
    const displayText = (scriptsRef.current[scene.id] || '').trim();
    const spokenFallback =
      voiceLang === 'hinglish'
        ? scene.scriptHi || displayText
        : displayText || scene.scriptHi || scene.scriptEn;
    const words = spokenFallback.split(/\s+/).filter(Boolean).length;
    // Match realistic Hindi/Hinglish speaking pace (~1.85 words/sec + breath pause)
    const estimatedSec = words > 0 ? words / 1.85 + 2.0 : scene.fallbackDuration;
    return Math.max(scene.fallbackDuration, Math.min(26, estimatedSec));
  }, [voiceLang]);

  const totalDuration = scenes.reduce((sum, s) => sum + getSceneDuration(s), 0);

  const stopPlayback = useCallback((finishRecording = false) => {
    playbackStateRef.current.playing = false;
    playbackStateRef.current.voiceActive = false;
    playbackStateRef.current.voiceEndedAt = null;
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (activeVoiceSourceRef.current) {
      try {
        activeVoiceSourceRef.current.onended = null;
        activeVoiceSourceRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      activeVoiceSourceRef.current = null;
    }
    activeUtterRef.current = null;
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
    (tpl: VideoTemplate, langOverride?: VoiceLang) => {
      stopPlayback(false);
      const targetLang = langOverride ?? voiceLang;
      setSelectedTemplateId(tpl.id);
      setMusicMood(tpl.defaultMood);
      setScripts(
        Object.fromEntries(tpl.scenes.map((s) => [s.id, getSceneScript(s, targetLang)]))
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

  const handleVoiceLangChange = (nextLang: VoiceLang) => {
    stopPlayback(false);
    setVoiceLang(nextLang);
    setScripts(
      Object.fromEntries(scenes.map((s) => [s.id, getSceneScript(s, nextLang)]))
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

  const getSpokenScript = useCallback(
    (sceneId: string) => {
      const displayText = (scripts[sceneId] || '').trim();
      const scene = scenesRef.current.find((s) => s.id === sceneId);
      if (
        scene &&
        voiceLang === 'hinglish' &&
        displayText === (scene.scriptHinglish || scene.scriptEn).trim() &&
        scene.scriptHi.trim()
      ) {
        // Speak natural Devanagari Hindi so Indian TTS pronunciation sounds human & aesthetic,
        // while keeping Roman Hinglish floating captions on screen!
        return scene.scriptHi.trim();
      }
      return displayText;
    },
    [scripts, voiceLang]
  );

  const generateVoiceForScene = useCallback(
    async (sceneId: string) => {
      const text = getSpokenScript(sceneId);
      if (!text) return false;
      setGeneratingSceneId(sceneId);
      setGenError(null);
      try {
        const vibePrompt = (VOICE_VIBES.find((v) => v.id === voiceVibe) ?? VOICE_VIBES[0]).prompt(
          voiceLang === 'hinglish' ? 'hi' : voiceLang
        );
        const res = await fetch('/api/generate-voiceover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            language: voiceLang === 'hinglish' ? 'hi' : voiceLang,
            voice,
            style: vibePrompt,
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
    [ensureAudioContext, getSpokenScript, isHi, voice, voiceLang, voiceVibe]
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

    const texts = missing.map((s) => getSpokenScript(s.id));
    const combinedText = texts.join('\n\n');
    setGeneratingAll(true);
    setGenError(null);
    try {
      const vibePrompt = (VOICE_VIBES.find((v) => v.id === voiceVibe) ?? VOICE_VIBES[0]).prompt(
        voiceLang === 'hinglish' ? 'hi' : voiceLang
      );
      const res = await fetch('/api/generate-voiceover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: combinedText,
          language: voiceLang === 'hinglish' ? 'hi' : voiceLang,
          voice,
          style: vibePrompt,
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
  }, [ensureAudioContext, generateVoiceForScene, getSpokenScript, isHi, scenes, voice, voiceLang, voiceVibe]);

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

      renderViralReelFrame({
        ctx,
        W,
        H,
        template: activeTemplate,
        scene,
        sceneIdx,
        sceneCount: sceneList.length,
        sceneElapsed,
        sceneDur,
        globalTime,
        voiceLang,
        scriptText: (scripts[scene.id] || '').trim(),
        images: imagesRef.current,
        isPlaying: playbackStateRef.current.playing,
        bpm: getMoodBpm(musicMood),
        themeId,
      });
    },
    [activeTemplate, format, musicMood, scripts, themeId, voiceLang]
  );

  // Live looping ambient preview when idle so the phone mockups feel alive immediately!
  useEffect(() => {
    if (isPlaying) return;
    const scene = scenes[activeSceneIndex] ?? scenes[0];
    if (!scene) return;
    let cancelled = false;
    let idleRaf = 0;
    const startT = performance.now() / 1000;
    const dur = Math.max(5.5, getSceneDuration(scene));

    void document.fonts.ready.then(() => {
      if (cancelled) return;
      const renderIdle = () => {
        if (cancelled || playbackStateRef.current.playing) return;
        const elapsed = performance.now() / 1000 - startT;
        const cycle = (elapsed + 0.6) % dur;
        drawFrame(activeSceneIndex, cycle, dur, elapsed + 1.2);
        idleRaf = requestAnimationFrame(renderIdle);
      };
      idleRaf = requestAnimationFrame(renderIdle);
    });

    return () => {
      cancelled = true;
      if (idleRaf) cancelAnimationFrame(idleRaf);
    };
  }, [
    activeSceneIndex,
    drawFrame,
    format,
    getSceneDuration,
    imagesLoadedTick,
    isPlaying,
    musicMood,
    scenes,
    scripts,
    themeId,
  ]);

  const playSceneVoice = useCallback(
    (sceneId: string, ctx: AudioContext, dest: AudioNode | null) => {
      const st = playbackStateRef.current;
      st.voiceActive = false;
      st.voiceEndedAt = null;
      st.voiceStartedAt = performance.now() / 1000;

      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }
      if (activeVoiceSourceRef.current) {
        try {
          activeVoiceSourceRef.current.onended = null;
          activeVoiceSourceRef.current.stop();
        } catch {
          // Ignore
        }
        activeVoiceSourceRef.current = null;
      }
      activeUtterRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      const buf = audioBuffersRef.current[sceneId];
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const gain = ctx.createGain();
        gain.gain.value = 1.2;
        src.connect(gain);
        gain.connect(ctx.destination);
        if (dest) gain.connect(dest);

        st.voiceActive = true;
        musicCtrlRef.current?.setDucking(true);
        src.onended = () => {
          if (activeVoiceSourceRef.current === src) {
            st.voiceActive = false;
            st.voiceEndedAt = performance.now() / 1000;
            activeVoiceSourceRef.current = null;
          }
          musicCtrlRef.current?.setDucking(false);
        };
        src.start();
        activeVoiceSourceRef.current = src;
        return;
      }

      // Free browser voice fallback — deep male voice & waits until full sentence finishes!
      if (
        useBrowserVoiceRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        const text = getSpokenScript(sceneId);
        if (!text) {
          st.voiceEndedAt = performance.now() / 1000;
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = voiceLang === 'en' ? 'en-IN' : 'hi-IN';

        const voices = window.speechSynthesis.getVoices();
        const isFemale = (v: SpeechSynthesisVoice) =>
          /swara|lekha|neerja|heera|kalpana|veena|aditi|raveena|ananya|zira|samantha|victoria|female|woman|girl|karen|moira|tessa/i.test(
            v.name
          );
        const isMale = (v: SpeechSynthesisVoice) =>
          /madhur|prabhat|hemant|rishi|ravi|mohit|arjun|dev|aaron|daniel|alex|david|mark|matthew|guy|google uk english male|male|man|boy/i.test(
            v.name
          );
        const langMatch = (v: SpeechSynthesisVoice) =>
          voiceLang === 'en'
            ? /en-in|en_in/i.test(v.lang)
            : /^hi/i.test(v.lang) || /hi-in|hi_in/i.test(v.lang);

        const preferred =
          voices.find((v) => langMatch(v) && isMale(v) && !isFemale(v)) ||
          voices.find((v) => langMatch(v) && !isFemale(v)) ||
          voices.find((v) => v.lang.toLowerCase().includes('in') && isMale(v) && !isFemale(v)) ||
          voices.find((v) => v.lang.toLowerCase().includes('in') && !isFemale(v)) ||
          voices.find((v) => langMatch(v)) ||
          voices.find((v) => isMale(v) && !isFemale(v));

        if (preferred) utter.voice = preferred;
        const pickedFemale = preferred ? isFemale(preferred) : false;
        // Deep masculine pitch tuning (extra lower pitch if OS only exposes a neutral/female Hindi voice)
        utter.pitch = pickedFemale
          ? 0.58
          : voiceVibe === 'hype'
            ? 0.8
            : voiceVibe === 'aesthetic' || voiceVibe === 'storyteller'
              ? 0.72
              : 0.75;
        utter.rate = voiceVibe === 'hype' ? 0.98 : 0.91;

        st.voiceActive = true;
        activeUtterRef.current = utter;

        utter.onstart = () => {
          if (activeUtterRef.current === utter) {
            st.voiceActive = true;
            st.voiceStartedAt = performance.now() / 1000;
            musicCtrlRef.current?.setDucking(true);
          }
        };
        utter.onend = () => {
          if (activeUtterRef.current === utter) {
            st.voiceActive = false;
            st.voiceEndedAt = performance.now() / 1000;
            activeUtterRef.current = null;
          }
          musicCtrlRef.current?.setDucking(false);
        };
        utter.onerror = () => {
          if (activeUtterRef.current === utter) {
            st.voiceActive = false;
            st.voiceEndedAt = performance.now() / 1000;
            activeUtterRef.current = null;
          }
          musicCtrlRef.current?.setDucking(false);
        };

        // Small 80ms gap after cancel() prevents Android/Chrome from clipping or skipping the new utterance
        speakTimerRef.current = window.setTimeout(() => {
          speakTimerRef.current = null;
          if (playbackStateRef.current.playing && activeUtterRef.current === utter) {
            window.speechSynthesis.speak(utter);
          }
        }, 80);
        return;
      }

      musicCtrlRef.current?.setDucking(false);
    },
    [getSpokenScript, voiceLang, voiceVibe]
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
            ? 'पूरे वीडियो का वॉइसओवर तैयार हो रहा है…'
            : 'Preparing full video voiceover…'
        );
        const voicesReady = await generateMissingVoices();
        if (!voicesReady) {
          if (!record) {
            useBrowserVoiceRef.current = true;
            onToast(
              isHi
                ? 'AI वॉइस उपलब्ध नहीं — डीप डिवाइस वॉइस + म्यूज़िक के साथ प्रीव्यू चल रहा है!'
                : 'AI voice unavailable — playing live Preview with deep device voice + music!'
            );
          } else {
            return;
          }
        } else {
          useBrowserVoiceRef.current = false;
        }
        if (ctx.state === 'suspended') await ctx.resume();
      } else {
        useBrowserVoiceRef.current = false;
      }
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
    music.playWhoosh();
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
        a.download = `InstaBoost-${activeTemplate.id}-${voiceLang === 'hinglish' ? 'Hinglish' : voiceLang === 'hi' ? 'Hindi' : 'English'}-${format === '9:16' ? 'Reel' : 'Wide'}.webm`;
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
      voiceActive: false,
      voiceEndedAt: null,
      voiceStartedAt: now,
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

      const hasVoiceForScene =
        useBrowserVoiceRef.current || Boolean(audioBuffersRef.current[curScene.id]);
      const pauseAfterVoice = 0.55;
      let shouldAdvance = false;

      if (hasVoiceForScene) {
        // Fallback detector in case a mobile browser forgets to fire speechSynthesis.onend
        if (
          useBrowserVoiceRef.current &&
          speakTimerRef.current === null &&
          sceneElapsed > 2.2 &&
          st.voiceEndedAt === null &&
          typeof window !== 'undefined' &&
          'speechSynthesis' in window &&
          !window.speechSynthesis.speaking &&
          !window.speechSynthesis.pending
        ) {
          st.voiceActive = false;
          st.voiceEndedAt = tNow;
        }

        if (st.voiceEndedAt !== null) {
          shouldAdvance = tNow - st.voiceEndedAt >= pauseAfterVoice;
        } else {
          // Generous safety cap so playback never hangs forever if OS drops audio callback
          shouldAdvance = sceneElapsed >= Math.max(curDur + 12, 28);
        }
      } else {
        shouldAdvance = sceneElapsed >= curDur;
      }

      if (shouldAdvance) {
        if (st.sceneIndex < sceneList.length - 1) {
          st.sceneIndex += 1;
          st.sceneStartTime = tNow;
          st.voiceActive = false;
          st.voiceEndedAt = null;
          setActiveSceneIndex(st.sceneIndex);
          musicCtrlRef.current?.playWhoosh();
          playSceneVoice(sceneList[st.sceneIndex].id, ctx, destNodeRef.current);
          drawFrame(st.sceneIndex, 0, getSceneDuration(sceneList[st.sceneIndex]), globalElapsed);
        } else {
          setPlaybackProgress(1);
          setElapsedSec(st.totalDuration);
          stopPlaybackRef.current();
          return;
        }
      } else {
        // Clamp visual progress smoothly at 98% while waiting for the final spoken word
        const visualDur = sceneElapsed >= curDur ? sceneElapsed / 0.98 : curDur;
        drawFrame(st.sceneIndex, sceneElapsed, visualDur, globalElapsed);
      }

      setElapsedSec(globalElapsed);
      setPlaybackProgress(Math.min(0.99, globalElapsed / Math.max(0.1, st.totalDuration)));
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
          {/* Visual Theme Switcher */}
          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-2 flex items-center gap-1.5">
            {REEL_THEMES.map((th) => {
              const selected = themeId === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setThemeId(th.id)}
                  className={`flex-1 min-h-[38px] px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/70'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${th.accentA}, ${th.accentB})`,
                    }}
                  />
                  <span className="truncate">{isHi ? th.labelHi : th.labelEn}</span>
                </button>
              );
            })}
          </div>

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
                  onClick={() => handleVoiceLangChange('hinglish')}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                    voiceLang === 'hinglish'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  onClick={() => handleVoiceLangChange('hi')}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                    voiceLang === 'hi' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  हिंदी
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

            {/* Aesthetic Voice Vibe Picker */}
            <div className="flex flex-wrap gap-2">
              {VOICE_VIBES.map((vb) => (
                <button
                  key={vb.id}
                  type="button"
                  onClick={() => {
                    setVoiceVibe(vb.id);
                    audioBuffersRef.current = {};
                    setReadyAudioIds(new Set());
                  }}
                  className={`px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    voiceVibe === vb.id
                      ? 'bg-pink-500/20 text-pink-200 border border-pink-500/50'
                      : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  {isHi ? vb.labelHi : vb.labelEn}
                </button>
              ))}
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
                      {getSceneTitle(scene, voiceLang)}
                    </p>
                  </button>
                );
              })}
            </div>

            {editingScene && (
              <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="scene-script" className="text-xs font-medium text-zinc-300">
                    {editingScene.step} · {getSceneTitle(editingScene, voiceLang)}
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
