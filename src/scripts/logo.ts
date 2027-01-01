// The logo's snap, and its click. Sound only ever follows a press.
const IMPACT = 0.38 * 1150; // ms from the start to the moment the halves meet
const APART = 0.25 * 1150; // where .apart holds them
let audio: AudioContext | undefined;

function click() {
  if (!audio || audio.state !== 'running') return;
  const ctx = audio;
  const now = ctx.currentTime;
  const tone = (type: OscillatorType, from: number, to: number, at: number, len: number, peak: number) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + len);
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, at + len + 0.004);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + len + 0.01);
  };
  tone('triangle', 1650, 320, now, 0.028, 0.32);
  tone('sine', 920, 140, now + 0.026, 0.045, 0.28);
  const size = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.25));
  const noise = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
  noise.buffer = buffer;
  band.type = 'bandpass';
  band.frequency.value = 3400;
  band.Q.value = 1.4;
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
  noise.connect(band).connect(gain).connect(ctx.destination);
  noise.start(now);
}

export function snap(logo: Element, fromApart = false) {
  logo.classList.remove('snap', 'apart', 'from-apart');
  logo.getBoundingClientRect(); // starts the animation again
  logo.classList.add('snap');
  logo.classList.toggle('from-apart', fromApart);
}

// Press and hold pulls the halves apart, letting go snaps them together.
export function pressable(button: HTMLElement) {
  const logo = button.querySelector('.logo')!;
  let held = false;
  const wake = () => {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  };
  const close = () => {
    if (!held) return;
    held = false;
    snap(logo, true);
    setTimeout(click, IMPACT - APART);
  };
  button.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    wake();
    held = true;
    logo.classList.remove('snap', 'from-apart');
    logo.classList.add('apart');
  });
  addEventListener('pointerup', close);
  addEventListener('pointercancel', close);
  button.addEventListener('click', (e) => {
    if (e.detail) return; // a mouse or finger: done above
    wake();
    snap(logo);
    setTimeout(click, IMPACT);
  });
}
