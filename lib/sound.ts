// Background track plus a tiny synthesised paper sound for the seal.

let audio: HTMLAudioElement | null = null;
let enabled = true;

function track() {
  if (!audio) {
    audio = new Audio("/audio/music.mp3");
    audio.loop = true;
    audio.volume = 0.6;
  }
  return audio;
}

/** Try to play. Resolves false if the browser blocked it (no user gesture yet). */
export function setMusic(on: boolean): Promise<boolean> {
  enabled = on;
  const a = track();
  if (!on) {
    a.pause();
    return Promise.resolve(true);
  }
  return a.play().then(
    () => true,
    () => false,
  );
}

let ctx: AudioContext | null = null;

/** Short papery rip for the seal; silent when muted. */
export function playPeel() {
  if (!enabled) return;
  ctx ??= new AudioContext();
  const dur = 0.45;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.9;
  const t = ctx.currentTime;
  f.frequency.setValueAtTime(3200, t);
  f.frequency.exponentialRampToValueAtTime(900, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.2, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}
