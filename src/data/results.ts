import { readdirSync } from 'node:fs';
import data from './results.json';

export type Game = {
  id: string; // the name of its config in the project, games/ID.cfg
  name: string;
  program: string;
  graphics: string;
  through: string;
  fps: string; // empty when it wasn't measured
  resolution: string;
  tested: string; // YYYY-MM-DD
  status: 'plays' | 'not-yet';
  fixes?: string;
  note: string;
};
export type Benchmark = { id: string; name: string; setup: string; result: string; note: string; tested: string };

// Keeps "32-bit" and "DXVK 3.2.1" on one line.
const tidy = (s: string) => s.replace(/-bit/g, '\u2011bit').replace(/DXVK /g, 'DXVK\u00a0');
const clips = new Set(readdirSync('public/clips').filter((f) => f.endsWith('.jpg')).map((f) => f.slice(0, -4)));

const store = (g: Game) =>
  g.program === 'Linux' ? 'Linux' : /^(Steam|Epic|GOG|Rockstar|Ubisoft)/.exec(g.through)?.[0] ?? 'Other';

export const games = (data.games as Game[]).map((g) => {
  const n = (g.fps.match(/[\d.]+/g) ?? []).map(Number);
  return {
    ...g,
    program: tidy(g.program),
    through: tidy(g.through),
    store: store(g),
    low: n.length ? n[0] : undefined,
    high: n.length ? n[n.length - 1] : undefined,
    clip: clips.has(g.id),
  };
}).sort((a, b) => // games that play first, then the newest test; within a day as in the file
  Number(b.status === 'plays') - Number(a.status === 'plays') || b.tested.localeCompare(a.tested));
export const benchmarks = (data.benchmarks as Benchmark[]).map((b) => ({ ...b, setup: tidy(b.setup) }));
export const playing = games.filter((g) => g.status === 'plays');
export const measured = playing.filter((g) => g.low !== undefined);
export const game = (id: string) => {
  const g = games.find((x) => x.id === id);
  if (!g) throw new Error(`no game "${id}" in results.json`);
  return g;
};
export const day = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
