/**
 * Plans the wall -> carousel movement so that no two windows overlap on screen at any moment.
 *
 * Each window travels from its wall box A to its carousel box B. Its plan has a start, a duration
 * and a lead: with a positive lead the vertical move runs ahead of the horizontal one (the window
 * drops into its row, then slides along it); with a negative lead the horizontal move runs ahead.
 * Different leads bend the path around windows that are still waiting or already landed.
 *
 * Windows are planned one at a time, farthest destination first. Each candidate plan is simulated
 * over the whole timeline against every window already planned, every window still waiting at its
 * wall position, the hero copy while it is visible, and the carousel heading once it appears.
 * The cheapest candidate wins; among equals, the earliest start. Every window is held to a
 * preferred start on a stagger, so the movement begins as the copy fades and never stalls.
 */
export type Box = { x: number; y: number; w: number; h: number };
export type Plan = { start: number; dur: number; lead: number };

const SAMPLES = 96;
const MARGIN = 8; // windows closer than this count as touching (the tilt adds at most 5 px, see wall.ts)

// GSAP's power2.inOut is a cubic in-out curve; the model must use the same one.
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const seg = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : ease((t - a) / (b - a)));

/** Tween windows for one plan, in timeline units. Used by the simulation and by the timeline. */
export function phases(plan: Plan) {
  const { start: s, dur: d, lead: l } = plan;
  return {
    x: [s + Math.max(0, l) * d, s + d - Math.max(0, -l) * d] as const,
    y: [s + Math.max(0, -l) * d, s + d - Math.max(0, l) * d] as const,
    size: [s + 0.04 * d, s + 0.96 * d] as const,
  };
}

export function boxAt(a: Box, b: Box, plan: Plan, t: number): Box {
  const ph = phases(plan);
  const fx = seg(t, ph.x[0], ph.x[1]);
  const fy = seg(t, ph.y[0], ph.y[1]);
  const fs = seg(t, ph.size[0], ph.size[1]);
  return { x: a.x + (b.x - a.x) * fx, y: a.y + (b.y - a.y) * fy, w: a.w + (b.w - a.w) * fs, h: a.h + (b.h - a.h) * fs };
}

function clip(r: Box, W: number, H: number): Box | null {
  const x0 = Math.max(0, r.x), y0 = Math.max(0, r.y);
  const x1 = Math.min(W, r.x + r.w), y1 = Math.min(H, r.y + r.h);
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

function overlap(a: Box | null, b: Box | null, m = MARGIN): number {
  if (!a || !b) return 0;
  const w = Math.min(a.x + a.w, b.x + b.w) + m - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) + m - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

export type ScheduleInput = {
  wall: (Box | null)[];
  carousel: Box[];
  stage: { w: number; h: number };
  copy: Box;
  copyUntil: number;
  head: Box;
  headFrom: number;
  /** Earliest start of the first window, and the extra delay for each later one. */
  firstStart: number;
  stagger: number;
  /** Latest end of any window. */
  lastEnd: number;
  /** Duration range, scaled by travel distance. */
  minDur: number;
  maxDur: number;
};

export type ScheduleResult = { plans: (Plan | null)[]; cost: number[] };

export function schedule(input: ScheduleInput): ScheduleResult {
  const { wall, carousel, stage, copy, copyUntil, head, headFrom, firstStart, stagger, lastEnd, minDur, maxDur } = input;
  const W = stage.w, H = stage.h;
  const n = carousel.length;
  const ts = Array.from({ length: SAMPLES + 1 }, (_, k) => k / SAMPLES);
  const copyBox = clip(copy, W, H);
  const headBox = clip(head, W, H);

  const travel = carousel.map((b, i) => (wall[i] ? Math.hypot(b.x - wall[i]!.x, b.y - wall[i]!.y) : 0));
  const maxTravel = Math.max(1, ...travel);
  // Farthest destination first: windows bound for the far end of the strip clear the stage before
  // the windows that land in view cross the same space.
  const order = carousel
    .map((_, i) => i)
    .filter((i) => wall[i])
    .sort((i, j) => carousel[j].x - carousel[i].x || travel[j] - travel[i]);

  const plans: (Plan | null)[] = carousel.map(() => null);
  const cost: number[] = carousel.map(() => 0);
  const tracks: (Box | null)[][] = carousel.map(() => []); // sampled on-screen boxes of planned windows
  const waiting = new Set(order);

  order.forEach((i, k) => {
    waiting.delete(i);
    const a = wall[i]!, b = carousel[i];
    const base = minDur + (maxDur - minDur) * Math.pow(travel[i] / maxTravel, 0.7);
    // The stagger sets a preferred start; a window may leave earlier or later to stay clear.
    const preferred = firstStart + k * stagger;
    let best: { plan: Plan; score: number; track: (Box | null)[] } | null = null;

    // Candidates in order of their rhythm penalty, so the search stops as soon as no remaining
    // candidate can beat the best clean one. A finer second pass runs only if overlap remains.
    const waitingBoxes = order.filter((j) => waiting.has(j)).map((j) => clip(wall[j]!, W, H));
    const planned = order.filter((j) => plans[j]);
    let overlapLeft = 0;
    const passes = [
      { durs: [1, 0.82, 0.68], leads: [0, 0.3, -0.3, 0.55, -0.55], step: 0.02 },
      { durs: [1.15, 1, 0.9, 0.76, 0.6, 0.52], leads: [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6, 0.75, -0.75], step: 0.01 },
    ];
    for (const [p, pass] of passes.entries()) {
      if (p > 0 && overlapLeft === 0) break;
      const candidates: { plan: Plan; penalty: number }[] = [];
      for (const f of pass.durs) {
        const dur = base * f;
        for (let start = firstStart; start + dur <= lastEnd + 1e-9; start += pass.step) {
          for (const lead of pass.leads) {
            // Prefer the planned rhythm and a straight, unhurried path when costs tie.
            const penalty = Math.abs(start - preferred) * 500 + Math.abs(lead) * 60 + Math.abs(dur - base) * 300;
            candidates.push({ plan: { start, dur, lead }, penalty });
          }
        }
      }
      candidates.sort((x, y) => x.penalty - y.penalty);
      for (const { plan, penalty } of candidates) {
        if (best && penalty >= best.score) break;
        const track: (Box | null)[] = new Array(ts.length);
        let c = penalty;
        let s = 0;
        for (; s < ts.length && (!best || c < best.score); s++) {
          const r = (track[s] = clip(boxAt(a, b, plan, ts[s]), W, H));
          if (!r) continue;
          for (const j of planned) c += overlap(r, tracks[j][s]);
          for (const wb of waitingBoxes) c += 0.35 * overlap(r, wb);
          if (ts[s] < copyUntil) c += 2 * overlap(r, copyBox, 4);
          if (ts[s] >= headFrom) c += 2 * overlap(r, headBox, 4);
        }
        if (s < ts.length) continue; // abandoned: already worse than the best
        if (!best || c < best.score) { best = { plan, score: c, track }; overlapLeft = c - penalty; }
      }
    }
    if (!best) {
      const plan = { start: Math.max(firstStart, lastEnd - base), dur: Math.min(base, lastEnd - firstStart), lead: 0 };
      best = { plan, score: 0, track: ts.map((t) => clip(boxAt(a, b, plan, t), W, H)) };
    }
    plans[i] = best.plan;
    tracks[i] = best.track;
  });

  // Report the true pairwise on-screen overlap left for each window (0 means clean).
  order.forEach((i) => {
    let c = 0;
    for (let s = 0; s < ts.length; s++) for (const j of order) if (j !== i) c += overlap(tracks[i][s], tracks[j][s], 0);
    cost[i] = Math.round(c);
  });
  return { plans, cost };
}
