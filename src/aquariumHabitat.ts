import type { Point } from "./fishMotion";

export const sedimentSlots = 21;
export const algaeSites = [
  {x:16,y:45}, {x:29,y:65}, {x:42,y:28}, {x:53,y:56},
  {x:68,y:34}, {x:80,y:58}, {x:90,y:39},
];
export const starterAlgae = [.6, 0, .42, 0, 0, .52, 0];
export const debrisVisible = .045;
export const algaeVisible = .12;

export const sandDivisions = 25;
export const sandX = (index:number) => index * 100 / (sandDivisions - 1);
export const sandFinds = [
  {index:7,id:"found-shell"}, {index:13,id:"found-amber"}, {index:19,id:"found-stone"},
];

export function sandSurface(x: number, sand?: number[]) {
  const coordinate = Math.min(100,Math.max(0,x))*(sandDivisions-1)/100;
  const index = Math.floor(coordinate);
  const t = coordinate-index;
  const eased = t*t*(3-2*t);
  const height = (sand?.[index]??0)*(1-eased)+(sand?.[index+1]??0)*eased;
  return 84 + Math.sin((x - 18) * .085) * 3.1 + Math.sin(x * .16) * 1.05 + height;
}
export function groundPosition(point: Point, sand?: number[]): Point {
  const x = Math.min(93, Math.max(7, point.x));
  return {x, y: Math.min(97, Math.max(sandSurface(x,sand) + .6, point.y))};
}

export type FishShelter = Point & { cave: boolean; radius: number };

export function sedimentPoint(slot: number, sand?: number[]): Point {
  const x = 4 + slot * (92 / (sedimentSlots - 1));
  return {x, y: Math.min(97,sandSurface(x,sand) + 4.5 + (slot % 3) * 1.8)};
}
export function sedimentSlot(x: number) {
  return Math.max(0, Math.min(sedimentSlots - 1, Math.round((x - 4) / 92 * (sedimentSlots - 1))));
}

export function currentStrength(point: Point) {
  const vertical = Math.max(0, 1 - Math.abs(point.y - (19 + (95 - point.x) * .34)) / 37);
  return vertical * (.38 + .62 * point.x / 100);
}

export function touchedSpots(points: Point[], from: Point, to: Point, width: number, height: number, radius: number) {
  const dx = (to.x - from.x) * width / 100;
  const dy = (to.y - from.y) * height / 100;
  const lengthSquared = dx * dx + dy * dy;
  return points.flatMap((point, index) => {
    const x = (point.x - from.x) * width / 100;
    const y = (point.y - from.y) * height / 100;
    const t = lengthSquared ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared)) : 0;
    return Math.hypot(x - t * dx, y - t * dy) <= radius ? [index] : [];
  });
}

const habits = {
  clown: {speed: .88, depth: 57, range: 19, home: 26},
  tang: {speed: 1.2, depth: 34, range: 12, school: true},
  guppy: {speed: 1.0, depth: 22, range: 10, school: true},
  angel: {speed: .72, depth: 47, range: 16},
  betta: {speed: .79, depth: 66, range: 15, home: 12},
  cory: {speed: .62, depth: 72, range: 6},
  mint: {speed: 1.08, depth: 49, range: 10, school: true},
  royal: {speed: .95, depth: 61, range: 16, home: 85},
} satisfies Record<string, {speed: number; depth: number; range: number; school?: boolean; home?: number}>;

export function fishHabit(species: string): {speed: number; depth: number; range: number; school?: boolean; home?: number} {
  return habits[species as keyof typeof habits] ?? habits.clown;
}
