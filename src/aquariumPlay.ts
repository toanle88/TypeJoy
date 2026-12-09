import type { Feeding, Swimmer } from "./aquariumFeeding";
import type { FishShelter } from "./aquariumHabitat";
import type { Point } from "./fishMotion";

export type TankTap = {point:Point; time:number; repeated:boolean; fish:Set<number>};
export type PlaySignals = {tap?:TankTap};

const distance = (a:Point,b:Point,aspect=1) => Math.hypot((a.x-b.x)*aspect,a.y-b.y);
const bound = (value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));

export function tapGlass(point:Point, time:number, prior:TankTap|undefined, feeding:Feeding, aspect:number):TankTap {
  const repeated=!!prior && time-prior.time<1650 && distance(prior.point,point,aspect)<17;
  return {point,time,repeated,fish:new Set(Array.from(feeding.swimmers)
    .filter(([key,swimmer])=>distance(point,swimmer.motion,aspect) < (!repeated ? 23 : prior?.fish.has(key) ? 42 : 29))
    .map(([key])=>key))};
}

export function startledTarget(key:number, swimmer:Swimmer, tap:TankTap|undefined, covers:FishShelter[], time:number) {
  if(!tap || !tap.fish.has(key)) return;
  const elapsed=time-tap.time;
  const fish=swimmer.motion;
  if(tap.repeated && elapsed>690 && elapsed<3400 && covers.length) {
    const refuge=covers.reduce((closest,cover)=>distance(cover,fish)<distance(closest,fish)?cover:closest);
    return {x:refuge.x,y:refuge.y-(refuge.cave?5:12)};
  }
  if(elapsed<0 || elapsed>=970) return;
  const dx=fish.x-tap.point.x, dy=fish.y-tap.point.y;
  const radius=Math.hypot(dx,dy);
  return {x:bound(fish.x+(radius>.3?dx/radius:Math.cos(key))*16,6,94),
    y:bound(fish.y+(radius>.3?dy/radius:-1)*15,13,79)};
}


