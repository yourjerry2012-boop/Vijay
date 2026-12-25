/**
 * Splits a single batched narration AudioBuffer into per-scene AudioBuffers
 * by locating the quietest pause near each script's proportional boundary.
 * Using 1 TTS request per 6-scene video instead of 6 saves 83% of API quota.
 */
export function splitAudioBufferByScripts(
  ctx: AudioContext,
  fullBuffer: AudioBuffer,
  texts: string[]
): AudioBuffer[] {
  const count = texts.length;
  if (count <= 1) return [fullBuffer];

  const sampleRate = fullBuffer.sampleRate;
  const totalSamples = fullBuffer.length;
  const mono = fullBuffer.getChannelData(0);

  // Estimate relative spoken weight from non-whitespace character count
  const weights = texts.map((t) => Math.max(8, t.replace(/\s+/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const boundaries: number[] = [0];
  let accumWeight = 0;

  // Search ±1.1 seconds around each proportional estimate for the quietest 120ms valley
  const searchRadius = Math.floor(sampleRate * 1.1);
  const windowSize = Math.floor(sampleRate * 0.12);
  const stepSize = Math.floor(sampleRate * 0.02);

  for (let i = 0; i < count - 1; i++) {
    accumWeight += weights[i];
    const estSample = Math.floor((accumWeight / totalWeight) * totalSamples);
    const minSample = Math.max(boundaries[i] + Math.floor(sampleRate * 1.5), estSample - searchRadius);
    const maxSample = Math.min(
      totalSamples - Math.floor(sampleRate * 1.5 * (count - 1 - i)),
      estSample + searchRadius
    );

    if (minSample >= maxSample) {
      boundaries.push(Math.min(totalSamples - 1, Math.max(boundaries[i] + 1, estSample)));
      continue;
    }

    let bestCenter = estSample;
    let bestRms = Number.POSITIVE_INFINITY;

    for (let pos = minSample; pos <= maxSample - windowSize; pos += stepSize) {
      let sumSq = 0;
      const end = Math.min(totalSamples, pos + windowSize);
      for (let s = pos; s < end; s += 2) {
        const v = mono[s];
        sumSq += v * v;
      }
      const rms = sumSq / Math.max(1, (end - pos) / 2);
      // Slight preference for staying close to the proportional estimate when pauses tie
      const distPenalty = Math.abs(pos + windowSize / 2 - estSample) / (searchRadius * 20);
      const score = rms + distPenalty * 0.0002;
      if (score < bestRms) {
        bestRms = score;
        bestCenter = pos + Math.floor(windowSize / 2);
      }
    }

    boundaries.push(bestCenter);
  }
  boundaries.push(totalSamples);

  const slices: AudioBuffer[] = [];
  for (let i = 0; i < count; i++) {
    const start = boundaries[i];
    const end = Math.max(start + 1, boundaries[i + 1]);
    const length = end - start;
    const out = ctx.createBuffer(fullBuffer.numberOfChannels, length, sampleRate);
    for (let ch = 0; ch < fullBuffer.numberOfChannels; ch++) {
      const srcData = fullBuffer.getChannelData(ch);
      const dstData = out.getChannelData(ch);
      dstData.set(srcData.subarray(start, end));
      // Tiny 15ms fade-in/out to eliminate any click at slice boundaries
      const fadeSamples = Math.min(Math.floor(sampleRate * 0.015), Math.floor(length / 4));
      for (let f = 0; f < fadeSamples; f++) {
        const gain = f / Math.max(1, fadeSamples);
        dstData[f] *= gain;
        dstData[length - 1 - f] *= gain;
      }
    }
    slices.push(out);
  }

  return slices;
}
