// Synthesises the app's sounds, so no recordings need licensing:
// a seamless tanpura loop per scale, and the temple bell for reminders.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = fileURLToPath(new URL('../assets/sounds/', import.meta.url));
mkdirSync(OUT, { recursive: true });

function wav(name, samples) {
  const peak = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 0);
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0); buffer.writeUInt32LE(36 + samples.length * 2, 4); buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(RATE, 24); buffer.writeUInt32LE(RATE * 2, 28);
  buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buffer.writeInt16LE(Math.round((s / peak) * 26000), 44 + i * 2));
  writeFileSync(OUT + name, buffer);
}

// Four strings (Pa, Sa, Sa, low Sa), each left to ring over the next cycle.
// Tails wrap round to the start, so the loop has no seam.
const CYCLE = 4.8;
const RING = CYCLE * 1.6;
function tanpura(sa) {
  const loop = new Float64Array(Math.round(CYCLE * RATE));
  [[0.75, 1], [1, 0.9], [1.0015, 0.9], [0.5, 1.1]].forEach(([ratio, gain], string) => {
    const start = Math.round((string * CYCLE * RATE) / 4);
    for (let n = 0; n < RING * RATE; n++) {
      const t = n / RATE;
      const fade = Math.min(1, t / 0.02) * Math.min(1, (RING - t) / 1.5);
      let s = 0;
      for (let k = 1; k <= 18; k++) {
        const f = sa * ratio * k;
        if (f > RATE * 0.42) break;
        // Jawari: higher partials bloom one after another, giving the buzz.
        const bloom = 0.35 + 0.65 * Math.exp(-((t - 0.09 * k) ** 2) / 0.35);
        s += (Math.sin(2 * Math.PI * f * t + k) * bloom * Math.exp(-t * (0.28 + 0.05 * k))) / k ** 0.75;
      }
      loop[(start + n) % loop.length] += s * gain * fade;
    }
  });
  return loop;
}
['c', 'cs', 'd', 'ds', 'e', 'f', 'fs', 'g', 'gs', 'a', 'as', 'b'].forEach((name, i) =>
  wav(`tanpura-${name}.wav`, tanpura(130.81 * 2 ** (i / 12))));

const bell = new Float64Array(RATE * 4).map((_, n) => {
  const t = n / RATE;
  return [[1, 1, 0.9], [2.01, 0.7, 1.3], [2.76, 0.55, 1.7], [4.07, 0.35, 2.4], [5.4, 0.25, 3.4]]
    .reduce((s, [ratio, gain, decay]) => s + gain * Math.sin(2 * Math.PI * 660 * ratio * t) * Math.exp(-t * decay), 0) * Math.min(1, (4 - t) * 2);
});
wav('temple_bell.wav', bell);
