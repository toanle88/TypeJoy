import { feedingDuration, pelletsPerServing, type Bite } from "./aquariumData";
import { currentStrength, sedimentPoint, sedimentSlot } from "./aquariumHabitat";
import type { FishMotion, Point } from "./fishMotion";

type Pellet = Point & { servingId: string; index: number; releasedAt: number; expiresAt: number; drift: number; spread: number; landing: number };
export type Swimmer = { species: string; motion: FishMotion; width: number; readyAt: number; wander?: Point & { until: number; dwellUntil?: number } };
export type Feeding = {
  sand?: number[];
  pellets: Pellet[];
  swimmers: Map<number, Swimmer>;
  targets: Map<number, Point>;
};

export function scatterPellets(path: Point[], servingId: string, releasedAt: number, filterOn = false): Pellet[] {
  const distance = [0];
  for (let index = 1; index < path.length; index++) {
    const from = path[index - 1];
    const to = path[index];
    distance.push(distance[index - 1] + Math.hypot(to.x - from.x, to.y - from.y));
  }
  const length = distance[distance.length - 1];
  return Array.from({length: pelletsPerServing}, (_, index) => {
    const fraction = index / (pelletsPerServing - 1);
    let point = path[0];
    if (length >= 5) {
      const offset = fraction * length;
      const end = distance.findIndex((position, sample) => sample > 0 && position >= offset && position > distance[sample - 1]);
      const progress = (offset - distance[end - 1]) / (distance[end] - distance[end - 1]);
      const from = path[end - 1];
      const to = path[end];
      point = { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
    }
    const spread = length >= 5 ? (index % 2 ? 1.1 : -1.1) : (fraction - .5) * 23;
    const center = length >= 5 ? point.x : Math.max(18, Math.min(82, point.x));
    const x = Math.max(6, Math.min(94, center + spread));
    const y = Math.max(13, Math.min(65, point.y + (index % 3 - 1) * 3));
    const spreadDrift = (fraction - .5) * 4;
    const drift = spreadDrift - (filterOn ? currentStrength({x,y}) * 19 : 0);
    return { x, y, servingId, index, releasedAt: releasedAt + index * 44,
      expiresAt: releasedAt + feedingDuration, drift, spread:spreadDrift, landing: sedimentSlot(x + drift) };
  });
}

export function redirectPellets(pellets: Pellet[], now: number, filterOn: boolean) {
  const landings: Record<string, number[]> = {};
  const redirected = pellets.map(pellet => {
    const elapsed = Math.max(0, (now - pellet.releasedAt) / (pellet.expiresAt - pellet.releasedAt));
    if (elapsed >= .65) return pellet;
    const current = pelletPosition(pellet, now);
    const drift = pellet.spread - (filterOn ? currentStrength(current) * 19 : 0);
    // Offset the origin so a change in current preserves the visible position.
    const x = current.x - drift * elapsed;
    const landing = sedimentSlot(x + drift);
    (landings[pellet.servingId] ??= [])[pellet.index] = landing;
    return {...pellet, x, drift, landing};
  });
  return { pellets: redirected, landings };
}

export function pelletPosition(pellet: Pellet, now: number, sand?: number[]): Point {
  const elapsed = Math.max(0, Math.min(1, (now - pellet.releasedAt) / (pellet.expiresAt - pellet.releasedAt)));
  const descend = (Math.max(0, (elapsed - .65) / .35)) ** 2;
  const landing = sedimentPoint(pellet.landing,sand);
  const x = pellet.x + pellet.drift * elapsed;
  const y = pellet.y + elapsed * 12;
  return { x: x + (landing.x - x) * descend, y: y + (landing.y - y) * descend };
}

export function moveFeeding(feeding: Feeding, now: number, width: number, height: number) {
  const pellets = feeding.pellets.filter(pellet => now < pellet.expiresAt);
  const bites: Bite[] = [];
  const visible = [];
  const available = [];
  for (const pellet of pellets) {
    if (now < pellet.releasedAt) continue;
    const point = pelletPosition(pellet, now, feeding.sand);
    let nearest: {key: number; swimmer: Swimmer; distance: number} | undefined;
    if (point.y <= 80) {
      for (const [key, swimmer] of feeding.swimmers) {
        if (now < swimmer.readyAt) continue;
        const { motion } = swimmer;
        const nose = swimmer.width * .25 * Math.cos(motion.yaw);
        const dx = (point.x - motion.x) * width / 100 - nose * Math.cos(motion.pitch);
        const dy = (point.y - motion.y) * height / 100 - nose * Math.sin(motion.pitch);
        const distance = Math.hypot(dx, dy);
        if (distance <= Math.max(7, swimmer.width * .13) && (!nearest || distance < nearest.distance)) {
          nearest = {key, swimmer, distance};
        }
      }
    }
    if (nearest) {
      nearest.swimmer.readyAt = now + 160;
      bites.push({ servingId: pellet.servingId, pellet: pellet.index, fishKey: nearest.key });
    } else {
      visible.push(point);
      if (point.y <= 77) available.push(point);
    }
  }
  const eaten = new Set(bites.map(bite => bite.servingId + ":" + bite.pellet));
  feeding.pellets = pellets.filter(pellet => !eaten.has(pellet.servingId + ":" + pellet.index));
  feeding.targets.clear();

  if (feeding.swimmers.size > 24) {
    for (const point of available) {
      let chosen: number | undefined;
      let best = Infinity;
      for (const [key, {motion}] of feeding.swimmers) {
        if (feeding.targets.has(key)) continue;
        const dx = (motion.x - point.x) * width;
        const dy = (motion.y - point.y) * height;
        const distance = dx * dx + dy * dy;
        if (distance < best) { best = distance; chosen = key; }
      }
      if (chosen !== undefined) feeding.targets.set(chosen,point);
    }
    return { bites, visible };
  }
  const choices = available.flatMap(point => Array.from(feeding.swimmers, ([key, { motion }]) => ({
    key, point, distance: Math.hypot((motion.x - point.x) * width, (motion.y - point.y) * height),
  }))).sort((a, b) => a.distance - b.distance);
  const remaining = new Set(available);
  for (const {key, point} of choices) {
    if (feeding.targets.has(key) || !remaining.delete(point)) continue;
    feeding.targets.set(key, point);
  }
  return { bites, visible };
}
