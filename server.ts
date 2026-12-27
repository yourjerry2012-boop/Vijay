import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';

app.use(express.json({ limit: '64kb' }));

const cleanGeminiKey = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');

const ai = new GoogleGenAI({
  apiKey: cleanGeminiKey,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// TTS requires v1beta API version (free tier compatible gemini-3.8-flash-lite-tts).
const audioAi = new GoogleGenAI({
  apiKey: cleanGeminiKey,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MODES = new Set(['captions', 'hashtags', 'bio']);
const ALLOWED_TONES = new Set(['aesthetic', 'bold', 'minimal', 'storytelling', 'hindi-mix']);
const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const TTS_CACHE_MAX = 40;
const ttsCache = new Map<string, { data: Buffer; mime: string }>();

function getCachedTts(key: string) {
  const hit = ttsCache.get(key);
  if (!hit) return null;
  // Refresh LRU ordering
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, value: { data: Buffer; mime: string }) {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, value);
  if (ttsCache.size > TTS_CACHE_MAX) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
}

function extractRetryHint(message: string): string {
  const match = message.match(/retry in\s+([0-9]+h[0-9]*m?[0-9]*s?|[0-9]+m[0-9]*s?|[0-9]+(?:\.[0-9]+)?s)/i);
  return match ? match[1] : '';
}

function extractAudioFromInteraction(interaction: {
  output_audio?: { data?: string; mime_type?: string };
  steps?: Array<{ type?: string; content?: Array<{ type?: string; data?: string; mime_type?: string }> }>;
}) {
  let audioData = interaction.output_audio?.data;
  let audioMime = interaction.output_audio?.mime_type || 'audio/wav';
  if (!audioData) {
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'audio' && block.data) {
            audioData = block.data;
            audioMime = block.mime_type || audioMime;
          }
        }
      }
    }
  }
  return audioData ? { audioData, audioMime } : null;
}

async function synthesizeWithModel(
  model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts',
  text: string,
  language: string,
  voice: string,
  style: string
) {
  const interaction = await audioAi.interactions.create({
    model,
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language,
          voice,
        },
      ],
    },
    store: false,
  });
  return extractAudioFromInteraction(
    interaction as unknown as {
      output_audio?: { data?: string; mime_type?: string };
      steps?: Array<{ type?: string; content?: Array<{ type?: string; data?: string; mime_type?: string }> }>;
    }
  );
}

app.post('/api/generate-voiceover', async (req, res) => {
  try {
    if (!cleanGeminiKey) {
      res.status(500).json({ error: 'Server Gemini API key is not configured.' });
      return;
    }

    const body = req.body ?? {};
    // Allow full 6-scene video script in a single TTS request to conserve Free Tier quota.
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 3600) : '';
    const langMode = body.language === 'en' ? 'en' : body.language === 'hinglish' ? 'hinglish' : 'hi';
    const language = langMode === 'en' ? 'en-US' : 'hi-IN';
    const voice = typeof body.voice === 'string' && ALLOWED_VOICES.has(body.voice) ? body.voice : 'Kore';
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 240)
        : langMode === 'hinglish'
          ? 'Soft, aesthetic, warm Indian creator voice speaking natural modern Hinglish (Hindi mixed with clear English words) like a calm late-night podcast storyteller; gentle breath, smooth pacing, and brief thoughtful pauses between paragraphs'
          : langMode === 'hi'
            ? 'Soft, aesthetic, warm Indian creator voice like a calm late-night podcast storyteller; natural conversational Hindi with gentle breath, smooth pacing, and brief thoughtful pauses between paragraphs'
            : 'Soft, aesthetic, warm studio-podcast creator voice; natural conversational delivery with gentle emotion, smooth pacing, and brief thoughtful pauses between paragraphs';

    if (!text) {
      res.status(400).json({ error: 'Voiceover script text is required.' });
      return;
    }

    const cacheKey = crypto
      .createHash('sha256')
      .update(`${voice}|${language}|${style}|${text}`)
      .digest('hex');

    const cached = getCachedTts(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.mime);
      res.setHeader('Content-Length', String(cached.data.length));
      res.setHeader('X-TTS-Cache', 'HIT');
      res.send(cached.data);
      return;
    }

    let audioResult: { audioData: string; audioMime: string } | null = null;
    try {
      audioResult = await synthesizeWithModel('gemini-3.8-flash-lite-tts', text, language, voice, style);
    } catch (primaryErr: unknown) {
      const pMsg = primaryErr instanceof Error ? primaryErr.message : '';
      // If flash-lite-tts hits its own daily rate limit, try flash-tts once as an alternate model pool.
      if (pMsg.includes('RESOURCE_EXHAUSTED') || pMsg.includes('429')) {
        console.warn('Primary TTS rate-limited, trying fallback model gemini-3.8-flash-tts.');
        audioResult = await synthesizeWithModel('gemini-3.8-flash-tts', text, language, voice, style);
      } else {
        throw primaryErr;
      }
    }

    if (!audioResult) {
      res.status(502).json({ error: 'No audio returned from voiceover generator.' });
      return;
    }

    const wavBuffer = Buffer.from(audioResult.audioData, 'base64');
    setCachedTts(cacheKey, { data: wavBuffer, mime: audioResult.audioMime });

    res.setHeader('Content-Type', audioResult.audioMime);
    res.setHeader('Content-Length', String(wavBuffer.length));
    res.setHeader('X-TTS-Cache', 'MISS');
    res.send(wavBuffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Voiceover generation failed.';
    console.error('Voiceover TTS error:', message);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      const retryHint = extractRetryHint(message);
      res.status(429).json({
        code: 'TTS_QUOTA_EXCEEDED',
        retryHint,
        error: retryHint
          ? `Free-tier TTS daily limit reached. Retry in ${retryHint} or preview using free browser voice.`
          : 'Free-tier TTS daily limit reached. You can still preview using free browser voice.',
      });
      return;
    }
    if (
      message.includes('401') ||
      message.includes('UNAUTHENTICATED') ||
      message.includes('PERMISSION_DENIED') ||
      message.includes('API_KEY_INVALID')
    ) {
      res.status(401).json({
        code: 'INVALID_API_KEY',
        error: 'GEMINI_API_KEY is invalid or unauthorized. Please add a valid key from aistudio.google.com/apikey in Render Environment.',
      });
      return;
    }
    res.status(500).json({ error: `Unable to generate voiceover: ${message.slice(0, 140)}` });
  }
});

app.post('/api/generate-content', async (req, res) => {
  try {
    if (!cleanGeminiKey) {
      res.status(500).json({ error: 'Server Gemini API key is not configured.' });
      return;
    }

    const body = req.body ?? {};
    const mode = typeof body.mode === 'string' && ALLOWED_MODES.has(body.mode) ? body.mode : 'captions';
    const niche = typeof body.niche === 'string' ? body.niche.trim().slice(0, 60) : 'Lifestyle';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';
    const tone = typeof body.tone === 'string' && ALLOWED_TONES.has(body.tone) ? body.tone : 'aesthetic';
    const language = body.language === 'hi' ? 'hi' : 'en';

    if (!topic) {
      res.status(400).json({ error: 'Please describe your post, Reel, or profile topic.' });
      return;
    }

    const langInstruction =
      language === 'hi'
        ? 'Write primarily in natural, modern Hindi (Devanagari script) suitable for Indian Instagram creators. Keep hashtags cleanly formatted in lowercase Latin or Hindi as appropriate.'
        : tone === 'hindi-mix'
          ? 'Write in natural, stylish Hinglish (Hindi written in English letters mixed with English) popular among Indian creators.'
          : 'Write in natural, crisp English.';

    const taskPrompt =
      mode === 'captions'
        ? `Generate 4 distinct, authentic, high-engagement Instagram captions for a ${niche} post/Reel about: "${topic}". Tone: ${tone}. Also include 12 relevant, organic hashtags (mix of broad, mid-tier, and niche). Avoid clickbait or fake follower claims.`
        : mode === 'hashtags'
          ? `Generate 20 curated, organic Instagram hashtags tailored to a ${niche} post/Reel about: "${topic}". Group intent across niche discovery, community, and trending topics. Return short helpful tips in "items" (3 concise posting/hashtag strategy tips) and the hashtags in "hashtags".`
          : `Generate 4 memorable, concise Instagram bio ideas (each under 150 characters, cleanly formatted with line breaks optional, minimal tasteful emojis) for a ${niche} creator focused on: "${topic}". Tone: ${tone}. Also include 6 profile keyword/hashtag suggestions.`;

    const systemInstruction = `You are a senior social media copywriter helping Instagram creators grow organically through authentic content. Never promise guaranteed followers, never mention bots or spam, and keep copy crisp, human, and aesthetic. ${langInstruction}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: taskPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: { type: 'string' },
              description: 'Generated captions, bio ideas, or hashtag tips.',
            },
            hashtags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Suggested hashtags starting with #.',
            },
          },
          required: ['items', 'hashtags'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'No content returned from generator. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter((v: unknown): v is string => typeof v === 'string' && v.trim().length > 0).slice(0, 6)
      : [];
    const hashtags = Array.isArray(parsed.hashtags)
      ? parsed.hashtags
          .filter((v: unknown): v is string => typeof v === 'string' && v.trim().length > 0)
          .map((tag: string) => (tag.startsWith('#') ? tag : `#${tag.replace(/\s+/g, '')}`))
          .slice(0, 25)
      : [];

    res.json({ items, hashtags });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation failed.';
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({ error: 'Rate limit reached. Please wait a moment and try again.' });
      return;
    }
    if (
      message.includes('401') ||
      message.includes('UNAUTHENTICATED') ||
      message.includes('PERMISSION_DENIED') ||
      message.includes('API_KEY_INVALID')
    ) {
      res.status(401).json({
        error: 'GEMINI_API_KEY is invalid or unauthorized. Please update it in your server Environment settings.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to generate content right now. Please try again shortly.' });
  }
});

app.post('/api/generate-reel-script', async (req, res) => {
  try {
    if (!cleanGeminiKey) {
      res.status(500).json({ error: 'Server Gemini API key is not configured.' });
      return;
    }

    const body = req.body ?? {};
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 160) : '';
    const language = body.language === 'en' ? 'en' : body.language === 'hinglish' ? 'hinglish' : 'hi';

    if (!topic) {
      res.status(400).json({ error: 'Please enter a topic for your Instagram Reel video.' });
      return;
    }

    const systemInstruction =
      'You write punchy, high-retention 6-scene Instagram Reel video scripts for Indian creators. Keep titles short (max 5 words), bullets super concise (3 bullets per scene, max 6 words each), and voiceover scripts natural, warm, and conversational (1-2 crisp sentences per scene, ideal for 6-8 seconds of aesthetic TTS narration). Never promise guaranteed followers or mention bots.';

    const prompt = `Create a fresh 6-scene Instagram Reel video script about: "${topic}".
Return Hindi (natural Devanagari), English, AND natural Hinglish (Roman script Hindi + English mix) for every scene's title, bullets, and narration script.
Primary audience language: ${language === 'hinglish' ? 'Hinglish (Roman letters, natural Indian creator tone)' : language === 'hi' ? 'Hindi (Devanagari)' : 'English'}.
Use scene 1 as an attention-grabbing hook, scenes 2-5 as actionable points, and scene 6 as a clear Save/Share/Follow CTA.
Choose visual from: "hook", "tip", "checklist", "myth", "captions", "tracker", "cta".`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            nameHi: { type: 'string' },
            nameEn: { type: 'string' },
            descHi: { type: 'string' },
            descEn: { type: 'string' },
            scenes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  kicker: { type: 'string' },
                  titleHi: { type: 'string' },
                  titleEn: { type: 'string' },
                  titleHinglish: { type: 'string' },
                  bulletsHi: { type: 'array', items: { type: 'string' } },
                  bulletsEn: { type: 'array', items: { type: 'string' } },
                  bulletsHinglish: { type: 'array', items: { type: 'string' } },
                  scriptHi: { type: 'string' },
                  scriptEn: { type: 'string' },
                  scriptHinglish: { type: 'string' },
                  visual: { type: 'string' },
                  cardLabel: { type: 'string' },
                  cardHighlight: { type: 'string' },
                },
                required: [
                  'kicker',
                  'titleHi',
                  'titleEn',
                  'titleHinglish',
                  'bulletsHi',
                  'bulletsEn',
                  'bulletsHinglish',
                  'scriptHi',
                  'scriptEn',
                  'scriptHinglish',
                  'visual',
                ],
              },
            },
          },
          required: ['nameHi', 'nameEn', 'descHi', 'descEn', 'scenes'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'No video script returned. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    const allowedVisuals = new Set(['hook', 'tip', 'checklist', 'myth', 'captions', 'tracker', 'cta']);
    const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes.slice(0, 6) : [];
    if (rawScenes.length < 3) {
      res.status(502).json({ error: 'Incomplete video script generated. Please try again.' });
      return;
    }

    const stamp = Date.now().toString(36);
    const scenes = rawScenes.map((sc: Record<string, unknown>, idx: number) => ({
      id: `custom-${stamp}-${idx + 1}`,
      step: String(idx + 1).padStart(2, '0'),
      kicker: typeof sc.kicker === 'string' ? sc.kicker.slice(0, 40) : `Scene ${idx + 1}`,
      titleHi: typeof sc.titleHi === 'string' ? sc.titleHi.slice(0, 80) : topic,
      titleEn: typeof sc.titleEn === 'string' ? sc.titleEn.slice(0, 80) : topic,
      titleHinglish: typeof sc.titleHinglish === 'string' ? sc.titleHinglish.slice(0, 80) : undefined,
      bulletsHi: Array.isArray(sc.bulletsHi)
        ? sc.bulletsHi.filter((b): b is string => typeof b === 'string' && b.trim().length > 0).slice(0, 3)
        : [],
      bulletsEn: Array.isArray(sc.bulletsEn)
        ? sc.bulletsEn.filter((b): b is string => typeof b === 'string' && b.trim().length > 0).slice(0, 3)
        : [],
      bulletsHinglish: Array.isArray(sc.bulletsHinglish)
        ? sc.bulletsHinglish.filter((b): b is string => typeof b === 'string' && b.trim().length > 0).slice(0, 3)
        : undefined,
      scriptHi: typeof sc.scriptHi === 'string' ? sc.scriptHi.slice(0, 420) : '',
      scriptEn: typeof sc.scriptEn === 'string' ? sc.scriptEn.slice(0, 420) : '',
      scriptHinglish: typeof sc.scriptHinglish === 'string' ? sc.scriptHinglish.slice(0, 420) : undefined,
      fallbackDuration: 7.5,
      visual:
        typeof sc.visual === 'string' && allowedVisuals.has(sc.visual)
          ? sc.visual
          : idx === 0
            ? 'hook'
            : idx === rawScenes.length - 1
              ? 'cta'
              : 'tip',
      cardLabel: typeof sc.cardLabel === 'string' ? sc.cardLabel.slice(0, 28) : undefined,
      cardHighlight: typeof sc.cardHighlight === 'string' ? sc.cardHighlight.slice(0, 28) : undefined,
    }));

    res.json({
      id: `custom-${stamp}`,
      badgeHi: 'कस्टम रील',
      badgeEn: 'Custom Reel',
      nameHi: typeof parsed.nameHi === 'string' ? parsed.nameHi.slice(0, 60) : topic,
      nameEn: typeof parsed.nameEn === 'string' ? parsed.nameEn.slice(0, 60) : topic,
      descHi: typeof parsed.descHi === 'string' ? parsed.descHi.slice(0, 140) : topic,
      descEn: typeof parsed.descEn === 'string' ? parsed.descEn.slice(0, 140) : topic,
      defaultMood: 'upbeat',
      defaultVoice: language === 'hi' ? 'Kore' : 'Zephyr',
      accent: ['#ec4899', '#9333ea'],
      isCustom: true,
      scenes,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Script generation failed.';
    console.error('Reel script error:', message);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({ error: 'Rate limit reached. Please wait a moment and try again.' });
      return;
    }
    if (
      message.includes('401') ||
      message.includes('UNAUTHENTICATED') ||
      message.includes('PERMISSION_DENIED') ||
      message.includes('API_KEY_INVALID')
    ) {
      res.status(401).json({
        error: 'GEMINI_API_KEY is invalid or unauthorized. Please update it in your server Environment settings.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to create custom video script right now.' });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(
        express.static(distPath, {
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('.webmanifest')) {
              res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`InstaBoost Pro server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
