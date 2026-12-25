export type MusicMood = 'lofi' | 'upbeat' | 'ambient';

export interface MusicController {
  start: () => void;
  stop: () => void;
  setVolume: (vol: number) => void;
  setDucking: (ducked: boolean) => void;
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
    hatGain: number;
    arpActive: boolean;
  }
> = {
  lofi: {
    bpm: 84,
    // Am9 - Fmaj9 - Cmaj9 - G6
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [261.63, 329.63, 392.0, 493.88],
      [196.0, 246.94, 293.66, 329.63],
    ],
    bass: [110.0, 87.31, 130.81, 98.0],
    filterFreq: 950,
    kickGain: 0.22,
    hatGain: 0.035,
    arpActive: false,
  },
  upbeat: {
    bpm: 112,
    // Em - C - G - D (bright Instagram creator progression)
    chords: [
      [164.81, 246.94, 293.66, 392.0],
      [130.81, 196.0, 246.94, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 293.66, 369.99],
    ],
    bass: [82.41, 65.41, 98.0, 73.42],
    filterFreq: 1650,
    kickGain: 0.28,
    hatGain: 0.055,
    arpActive: true,
  },
  ambient: {
    bpm: 68,
    // Fmaj7 - Em7 - Dm7 - Cmaj7
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ],
    bass: [87.31, 82.41, 73.42, 65.41],
    filterFreq: 720,
    kickGain: 0.0,
    hatGain: 0.0,
    arpActive: true,
  },
};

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
  filter.Q.value = 0.7;
  filter.connect(masterGain);

  let targetVolume = initialVolume;
  let isDucked = false;
  let running = false;
  let timerId: number | null = null;
  let step = 0;

  const applyGain = (time = ctx.currentTime, ramp = 0.22) => {
    const effective = isDucked ? targetVolume * 0.22 : targetVolume;
    masterGain.gain.cancelScheduledValues(time);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, effective), time, ramp);
  };

  const playPadChord = (freqs: number[], when: number, duration: number) => {
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, when);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.075, when + 0.22);
      g.gain.setValueAtTime(0.06, when + duration - 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(g);
      g.connect(filter);
      osc.start(when);
      osc.stop(when + duration + 0.05);
    });
  };

  const playBass = (freq: number, when: number, duration: number) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.22, when + 0.04);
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
    osc.frequency.setValueAtTime(125, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.14);
    g.gain.setValueAtTime(preset.kickGain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(when);
    osc.stop(when + 0.24);
  };

  const playHat = (when: number) => {
    if (preset.hatGain <= 0) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.045);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(preset.hatGain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
    noise.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    noise.start(when);
    noise.stop(when + 0.05);
  };

  const playPluck = (freq: number, when: number) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.055, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.42);
    osc.connect(g);
    g.connect(filter);
    osc.start(when);
    osc.stop(when + 0.45);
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
      playBass(preset.bass[barIdx], now, beatSec * 2.1);
    }
    if (subStep === 4) {
      playBass(preset.bass[barIdx], now, beatSec * 1.9);
    }
    if (subStep === 0 || subStep === 4 || (mood === 'upbeat' && subStep === 6)) {
      playKick(now);
    }
    if (subStep % 2 === 1) {
      playHat(now);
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
    start: () => {
      if (running) return;
      running = true;
      step = 0;
      applyGain(ctx.currentTime, 0.35);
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
      if (running) applyGain(ctx.currentTime, 0.18);
    },
  };
}
