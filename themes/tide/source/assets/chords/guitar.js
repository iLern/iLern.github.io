// A pluck is a short pick transient plus independently decaying string partials.
// Render at the device sample rate, then reuse the buffer on every replay.
export function stringSamples(midi, rate) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  const samples = new Float32Array(Math.ceil(rate * 3.4));
  const brightness = Math.sqrt(180 / frequency);
  for (let h = 1; h <= 18; h++) {
    const hz = frequency * h * Math.sqrt(1 + 0.000045 * h * h);
    if (hz >= rate * 0.46) break;
    const strength = Math.sin(h * 0.59) / h ** 1.47;
    const decay = Math.exp(-(1.62 + 0.60 * (h-1)) / (rate * Math.min(1.2, brightness)));
    const angle = 2 * Math.PI * hz / rate;
    const a = 2 * Math.cos(angle) * decay, b = decay * decay;
    let y1 = 0, y2 = -strength * Math.sin(angle) / decay;
    const end = Math.min(samples.length, Math.ceil(-10 / Math.log(decay)));
    for (let i = 0; i < end; i++) {
      const value = a*y1 - b*y2;
      samples[i] += value;
      y2 = y1;
      y1 = value;
    }
  }
  let seed = midi, previous = 0;
  const fade = rate * 0.045;
  for (let i = 0; i < samples.length; i++) {
    if (i < fade) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      previous = 0.64 * previous + 0.36 * (seed/2147483648-1);
      samples[i] += previous * 0.16 * (1-i/fade) ** 4;
    }
    samples[i] *= Math.min(1,i/(rate*0.0025),(samples.length-1-i)/fade);
  }
  return samples;
}

export function strokes(chord, mode = 'strum', tone = null) {
  const chosen = chord.strings.flatMap((s, string) =>
    s && (!tone || tone === s.tone) ? [{ midi:s.midi, string }] : []);
  // Play a single example of the selected pitch, even when doubled in a shape.
  return (tone ? chosen.slice(0,1) : chosen).map((s,i) =>
    ({ ...s, offset: i * (mode === 'arp' ? 0.34 : 0.036) }));
}

let context, current, version = 0;
const buffers = new Map();
export function stop() {
  version++;
  if (!current) return;
  const { output, sources, frame, finish } = current;
  current = null;
  const now = context.currentTime;
  output.gain.setTargetAtTime(0,now,0.014);
  for (const source of sources) source.stop(now+0.085);
  cancelAnimationFrame(frame);
  finish?.();
}

export async function play(chord, { mode, tone, step, finish } = {}) {
  stop();
  const token = version;
  const Audio = window.AudioContext || window.webkitAudioContext;
  context ||= new Audio();
  if(context.state !== 'running') await context.resume();
  if (token !== version) return;
  if(context.state !== 'running') throw new Error('Audio unavailable');
  const notes = strokes(chord,mode,tone);
  const sources = notes.map(({midi}) => {
    if(!buffers.has(midi)) {
      const samples = stringSamples(midi,context.sampleRate);
      const buffer = context.createBuffer(1,samples.length,context.sampleRate);
      buffer.copyToChannel(samples,0);
      buffers.set(midi,buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffers.get(midi);
    return source;
  });
  const output = context.createGain();
  output.gain.value = 0.30/Math.sqrt(sources.length);
  output.connect(context.destination);
  const start = context.currentTime + 0.012;
  const last = notes.at(-1).offset;
  const state = current = {output,sources,finish};
  let remaining = sources.length;
  sources.forEach((source,i) => {
    source.onended = () => {
      source.disconnect();
      if (--remaining) return;
      output.disconnect();
      if (state === current) {
        current = null;
        cancelAnimationFrame(state.frame);
        finish?.();
      }
    };
    source.connect(output);
    source.start(start + notes[i].offset);
  });
  function tick() {
    if (state !== current) return;
    const elapsed = context.currentTime - start;
    const active = notes.findLast(n => elapsed >= n.offset);
    step?.(Math.min(1,Math.max(0,elapsed/(last+2.3))),active?.string);
    if (elapsed < last + 2.3) state.frame = requestAnimationFrame(tick);
    else if (state.finish) { state.finish(); state.finish = null; }
  }
  tick();
}
