// Clips are fetched about a screen before they come into view, and play only while they are in it.
// One switch pauses all of them.
let paused = matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen = new Set<HTMLVideoElement>();

const play = (v: HTMLVideoElement) => void v.play().catch(() => {});
const watch = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) { seen.add(v); if (!paused) play(v); }
    else { seen.delete(v); v.pause(); }
  }
});
const ahead = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    const v = e.target as HTMLVideoElement;
    if (v.dataset.poster) v.poster = v.dataset.poster;
    if (!paused) v.preload = 'auto';
    ahead.unobserve(v);
  }
}, { rootMargin: '1000px 0px' });

export const isPaused = () => paused;
export const addClip = (v: HTMLVideoElement) => { ahead.observe(v); watch.observe(v); };

const switches = document.querySelectorAll<HTMLButtonElement>('[data-pause]');
const label = () => switches.forEach((b) => { b.textContent = paused ? 'Play clips' : 'Pause clips'; });
switches.forEach((b) => b.addEventListener('click', () => {
  paused = !paused;
  label();
  seen.forEach((v) => (paused ? v.pause() : play(v)));
}));
label();
document.querySelectorAll<HTMLVideoElement>('video[data-clip]').forEach(addClip);
