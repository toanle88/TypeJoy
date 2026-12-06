import type { Feeding, Swimmer } from "./aquariumFeeding";
import type { FishShelter } from "./aquariumHabitat";
import type { Point } from "./fishMotion";

export type TankTap = {point:Point; time:number; repeated:boolean; fish:Set<number>};
export type Contest = {defender:number; visitor:number; home:FishShelter; start:number};
export type PlaySignals = {tap?:TankTap; contest?:Contest};
export const contestTime = 4200;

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

export function findContest(shelters:FishShelter[], feeding:Feeding, time:number):Contest|undefined {
  const entries=Array.from(feeding.swimmers);
  for(const home of shelters) {
    const mouth={x:home.x,y:home.y-(home.cave?7:14)};
    const ownZone=entries.filter(([key,{motion}])=>!feeding.targets.has(key) && distance(mouth,motion,1.15)<=16)
      .sort((a,b)=>distance(mouth,a[1].motion)-distance(mouth,b[1].motion)).slice(0,8);
    for(const [defender,{species,motion}] of ownZone) {
      const opponent=ownZone.find(([key,other])=>{
        if(key===defender || distance(other.motion,motion)<3 || distance(other.motion,motion)>18) return false;
        if(species!=="betta" && species!=="royal" && species!==other.species) return false;
        const middle={x:(motion.x+other.motion.x)/2,y:(motion.y+other.motion.y)/2};
        return !shelters.some(cover=>{
          if(cover===home) return false;
          const entrance={x:cover.x,y:cover.y-(cover.cave?7:12)};
          return distance(entrance,other.motion)<8 || distance(entrance,middle)<7;
        });
      });
      if(opponent) return {defender,visitor:opponent[0],home,start:time};
    }
  }
}

export function contestTarget(key:number, feeding:Feeding, contest:Contest|undefined, time:number) {
  if(!contest || (key!==contest.defender&&key!==contest.visitor)) return;
  const elapsed=time-contest.start;
  if(elapsed<0 || elapsed>=contestTime) return;
  const other=feeding.swimmers.get(key===contest.defender?contest.visitor:contest.defender)?.motion;
  const fish=feeding.swimmers.get(key)?.motion;
  if(!other || !fish) return;
  const guard=key===contest.defender;
  const sign=Math.sign(fish.x-other.x)||1;
  if(elapsed<1050) return {x:bound((fish.x+other.x)/2+sign*2.6,6,94),y:(fish.y+other.y)/2};
  if(elapsed<2500 && guard) return {x:bound(other.x+sign*2.5,6,94),y:other.y};
  if(guard) return {x:contest.home.x,y:contest.home.y-(contest.home.cave?6:13)};
  const away=Math.sign(fish.x-contest.home.x)||sign;
  return {x:bound(fish.x+away*12,6,94),y:bound(fish.y-12,15,76)};
}
