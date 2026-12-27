export type MusicMood = 'lofi' | 'upbeat' | 'ambient';

export interface MusicController {
  start: () => void;
  stop: () => void;
  setVolume: (vol: number) => void;
  setDucking: (ducked: boolean) => void;
  playWhoosh: () => void;
  outputNode: GainNode;
}

const MOOD_PRESETS: Record<
  MusicMood,
  {
    bpm: number;
    chords: number[][];
    bass: number[];
    filterFreq: number;
    kickGain: number;
    clapGain: number;
    hatGain: number;
    arpActive: boolean;
  }
> = {
  lofi: {
    bpm: 86,
    // Am9 - Fmaj9 - Cmaj9 - G6
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [261.63, 329.63, 392.0, 493.88],
      [196.0, 246.94, 293.66, 329.63],
    ],
    bass: [110.0, 87.31, 130.81, 98.0],
    filterFreq: 1180,
    kickGain: 0.28,
    clapGain: 0.085,
    hatGain: 0.048,
    arpActive: true,
  },
  upbeat: {
    bpm: 118,
    // Em - C - G - D (energetic viral Instagram Reel progression)
    chords: [
      [164.81, 246.94, 293.66, 392.0],
      [130.81, 196.0, 246.94, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 293.66, 369.99],
    ],
    bass: [82.41, 65.41, 98.0, 73.42],
    filterFreq: 2150,
    kickGain: 0.36,
    clapGain: 0.13,
    hatGain: 0.072,
    arpActive: true,
  },
  ambient: {
    bpm: 72,
    // Fmaj7 - Em7 - Dm7 - Cmaj7
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ],
    bass: [87.31, 82.41, 73.42, 65.41],
    filterFreq: 960,
    kickGain: 0.09,
    clapGain: 0.0,
    hatGain: 0.022,
    arpActive: true,
  },
};

export function getMoodBpm(mood: MusicMood): number {
  return MOOD_PRESETS[mood].bpm;
}

export function createBackgroundMusic(
  ctx: AudioContext,
  mood: MusicMood,
  initialVolume = 0.28
): MusicController {
  const preset = MOOD_PRESETS[mood];
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = preset.filterFreq;
  filter.Q.value = 0.9;
  filter.connect(masterGain);

  let targetVolume = initialVolume;
  let isDucked = false;
  let running = false;
  let timerId: number | null = null;
  let step = 0;

  const applyGain = (time = ctx.currentTime, ramp = 0.18) => {
    const effective = isDucked ? targetVolume * 0.26 : targetVolume;
    masterGain.gain.cancelScheduledValues(time);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, effective), time, ramp);
  };

  const playPadChord = (freqs: number[], when: number, duration: number) => {
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = mood === 'upbeat' && idx % 2 === 0 ? 'sawtooth' : idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, when);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, when);
      const peak = osc.type === 'sawtooth' ? 0.04 : 0.08;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + 0.14);
      g.gain.setValueAtTime(peak * 0.78, when + Math.max(0.2, duration - 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(g);
      g.connect(filter);
      osc.start(when);
      osc.stop(when + duration + 0.05);
    });
  };

  const playBass = (freq: number, when: number, duration: number, accent = false) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = mood === 'upbeat' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(accent ? freq * 1.5 : freq, when);
    const peak = mood === 'upbeat' ? 0.29 : 0.23;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(g);
    g.connect(filter);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  };

  const playKick = (when: number) => {
    if (preset.kickGain <= 0) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, when);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.13);
    g.gain.setValueAtTime(preset.kickGain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(when);
    osc.stop(when + 0.26);
  };

  const playClap = (when: number) => {
    if (preset.clapGain <= 0) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.2);
      // Slight double-burst for a snappy clap feel
      const snap = i < bufferSize * 0.14 && i % 340 > 170 ? 0.6 : 1;
      data[i] = (Math.random() * 2 - 1) * env * snap;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1750;
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(preset.clapGain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);

    noise.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    noise.start(when);
    noise.stop(when + 0.12);
  };

  const playHat = (when: number, open = false) => {
    if (preset.hatGain <= 0) return;
    const dur = open ? 0.09 : 0.04;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(open ? preset.hatGain * 0.85 : preset.hatGain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    noise.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    noise.start(when);
    noise.stop(when + dur + 0.01);
  };

  const playPluck = (freq: number, when: number) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = mood === 'upbeat' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * 2, when);
    const peak = mood === 'upbeat' ? 0.078 : 0.055;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.36);
    osc.connect(g);
    g.connect(filter);
    osc.start(when);
    osc.stop(when + 0.4);
  };

  const playWhoosh = () => {
    const now = ctx.currentTime;
    // Soft bandpass noise whoosh for viral scene transitions
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(520, now + dur);
    bp.Q.value = 1.6;

    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.0001, now);
    wg.gain.linearRampToValueAtTime(0.32, now + dur * 0.45);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(bp);
    bp.connect(wg);
    wg.connect(masterGain);
    noise.start(now);
    noise.stop(now + dur + 0.02);

    // Subtle rising shimmer chime (880Hz -> 1320Hz)
    const osc = ctx.createOscillator();
    const cg = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.09, now + 0.03);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(cg);
    cg.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  };

  const tick = () => {
    if (!running) return;
    const beatSec = 60 / preset.bpm;
    const halfBeatSec = beatSec / 2;
    const now = ctx.currentTime + 0.03;
    const barIdx = Math.floor(step / 8) % preset.chords.length;
    const subStep = step % 8;

    if (subStep === 0) {
      playPadChord(preset.chords[barIdx], now, beatSec * 4.05);
      playBass(preset.bass[barIdx], now, beatSec * 1.9);
    }
    if (subStep === 3 && mood === 'upbeat') {
      playBass(preset.bass[barIdx], now, beatSec * 0.45, true);
    }
    if (subStep === 4) {
      playBass(preset.bass[barIdx], now, beatSec * 1.75);
    }
    if (subStep === 0 || subStep === 4 || (mood === 'upbeat' && subStep === 6)) {
      playKick(now);
    }
    if (subStep === 2 || subStep === 6) {
      playClap(now);
    }
    if (subStep % 2 === 1) {
      playHat(now, mood === 'upbeat' && subStep === 7);
    }
    if (preset.arpActive && (subStep === 1 || subStep === 3 || subStep === 5 || subStep === 7)) {
      const chord = preset.chords[barIdx];
      playPluck(chord[subStep % chord.length], now);
    }

    step += 1;
    timerId = window.setTimeout(tick, halfBeatSec * 1000);
  };

  return {
    outputNode: masterGain,
    playWhoosh,
    start: () => {
      if (running) return;
      running = true;
      step = 0;
      applyGain(ctx.currentTime, 0.28);
      tick();
    },
    stop: () => {
      running = false;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
    },
    setVolume: (vol: number) => {
      targetVolume = Math.max(0, Math.min(1, vol));
      if (running) applyGain(ctx.currentTime, 0.1);
    },
    setDucking: (ducked: boolean) => {
      isDucked = ducked;
      if (running) applyGain(ctx.currentTime, 0.16);
    },
  };
}
