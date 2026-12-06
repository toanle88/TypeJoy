import { contestTarget, startledTarget, type PlaySignals } from "./aquariumPlay";
import { useEffect, useRef, useState, type RefObject } from "react";
import { fishHabit, type FishShelter } from "./aquariumHabitat";
import type { Feeding } from "./aquariumFeeding";
import { fishHunger, fishName, fishShape, juvenileScale, type PetFish } from "./aquariumData";
import { drawFish, steerFish, type FishMotion, type Point } from "./fishMotion";

export type SwimEnvironment = { light: number; shelters: FishShelter[] };

export function AquariumFish({ fish, now, selected, onSelect, index, feeding, environment, signals }: {
  fish: PetFish; now: number; selected: boolean; onSelect: () => void;
  index: number; feeding: RefObject<Feeding>; environment: SwimEnvironment; signals: RefObject<PlaySignals>;
}) {
  const id = fish.species;
  const hunger = fishHunger(fish, now);
  const growth = juvenileScale(fish, now);
  const name = growth < 1 ? "Cá hề con" : fishName(id);
  const [start] = useState(() => {
    const habit = fishHabit(id);
    const nursery = growth < 1 && (environment.shelters.find(shelter => !shelter.cave) ?? environment.shelters[0]);
    if (nursery) return {x:nursery.x + (fish.key % 2 ? -2 : 2), y:nursery.y - (nursery.cave ? 6 : 12)};
    return {x: Math.max(8, Math.min(92, (habit.home ?? 12 + fish.key * 23 % 76) + Math.random() * 12 - 6)),
      y: habit.depth + (Math.random() - .5) * habit.range};
  });
  const [motion] = useState<FishMotion>(() => ({ ...start, vx: 0, vy: 0, yaw: 0, pitch: 0 }));
  const canvas = useRef<HTMLCanvasElement>(null);
  const swimmer = useRef<HTMLButtonElement>(null);
  const current = useRef({ hunger, growth, environment });
  useEffect(() => { current.current = { hunger, growth, environment }; }, [hunger, growth, environment]);

  useEffect(() => {
    const element = swimmer.current;
    const tank = element?.parentElement;
    const context = canvas.current?.getContext("2d");
    if (!element || !tank || !context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const habit = fishHabit(id);
    let target = start;
    let sheltering: FishShelter | undefined;
    let depth = .5;
    let started: number | undefined;
    let nextTarget = 0;
    let previous: number | undefined;
    let frame = 0;
    let aspect = 1;
    let noseOffset = 0;
    let tankWidth = 1;
    let fishWidth = 0;
    let tailPhase = index * .7;
    const fishKey = fish.key;
    const position = {species:id, motion, width: element.offsetWidth, readyAt: 0};
    const swimmers = feeding.current.swimmers;
    swimmers.set(fishKey, position);
    const measure = () => {
      tankWidth = Math.max(1, tank.clientWidth);
      aspect = tankWidth / Math.max(1, tank.clientHeight);
      fishWidth = element.offsetWidth;
      position.width = fishWidth * (.73 + depth * .32) * current.current.growth;
      noseOffset = position.width * 25 / tankWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tank);
    context.scale(2,2);

    function animate(time: number) {
      started ??= time;
      const dt = (time - (previous ?? time)) / 1000;
      previous = time;
      const bait = feeding.current.targets.get(fishKey);
      const {hunger, growth, environment} = current.current;
      const night = 1 - environment.light;
      const startled=!bait && startledTarget(fishKey,position,signals.current.tap,environment.shelters,time);
      const rival=!bait && !startled && contestTarget(fishKey,feeding.current,signals.current.contest,time);
      const rapid=!!(bait||startled||rival);
      if (!rapid && (time >= nextTarget || sheltering && !environment.shelters.some(place =>
        place.cave === sheltering?.cave && place.x === sheltering.x && place.y === sheltering.y))) {
        const young = growth < 1;
        const lookForShelter = Math.random() < (young ? .86 : habit.home !== undefined ? .5 + .38 * night : .12 + .59 * night);
        const preferred = young ? environment.shelters.filter(place => !place.cave) : environment.shelters;
        const shelters = preferred.length ? preferred : environment.shelters;
        const home = habit.home ?? motion.x;
        const nearby = lookForShelter ? [...shelters].sort((a,b) =>
          Math.abs(home - a.x) - Math.abs(home - b.x)).slice(0, 2) : [];
        sheltering = nearby.length > 1 && Math.random() < .3 + night * .2 ? nearby[1] : nearby[0];
        target = sheltering ? {
          x:sheltering.x + (sheltering.cave ? 0 : (Math.random() - .5) * 9),
          y:sheltering.y - (sheltering.cave ? 3.2 : young ? 9 : 11),
        } : {
          x: 9 + Math.random() * 82,
          y: habit.depth + (Math.random() - .5) * habit.range * 2,
        };
        nextTarget = time + (sheltering ? 5600 : 2700) + Math.random() * 2200;
      }
      if (!reduced.matches || rapid) {
        const peers = Array.from(swimmers);
        const school = !sheltering && habit.school && peers.filter(([, entry]) => entry.species === id).sort(([a], [b]) => a - b);
        const member = school ? school.findIndex(([key]) => key === fishKey) : 0;
        const rank = member % 4;
        const leader = school && rank > 0 ? school[member - rank][1].motion : undefined;
        const destination = bait || startled || rival || (leader ? {
          x: leader.x - Math.cos(leader.yaw) * (4 + rank * 2),
          y: leader.y + (rank % 2 ? -1 : 1) * (2 + rank),
        } : {...target});
        if (!rapid && !sheltering?.cave) {
          for (const [key, peer] of peers) {
            if (key === fishKey) continue;
            const dx = motion.x - peer.motion.x;
            const dy = motion.y - peer.motion.y;
            const distance = Math.hypot(dx * Math.min(aspect, 1.8), dy);
            if (distance > 0 && distance < 5) {
              destination.x += dx / distance * (5 - distance) * 2;
              destination.y += dy / distance * (5 - distance) * 2;
            }
          }
        }
        const energyFactor = rapid ? bait ? 1 : .70 : (hunger === "veryHungry" ? .5 : 1) * (1 - night * .43);
        steerFish(motion, destination, dt * energyFactor, rapid, aspect, bait ? noseOffset : 0, habit.speed);
        if (!reduced.matches) {
          tailPhase += Math.min(dt,.05) * (rapid ? 18 : 7 + habit.speed * 4) * energyFactor;
          const wantedDepth = rapid ? .8 : sheltering ? .14 : .52 + Math.sin((time - started) / 3300 + fishKey * 1.4) * .37;
          depth += (wantedDepth - depth) * Math.min(1, dt * 1.75);
        }
        const tucked = !rapid && sheltering?.cave
          ? Math.max(0, 1 - Math.hypot(motion.x - target.x, motion.y - target.y) / sheltering.radius) : 0;
        element!.style.left = motion.x + "%";
        element!.style.top = motion.y + "%";
        element!.style.zIndex = depth < .48 || tucked > .2 ? "2" : "5";
        const scale = (.73 + depth * .32) * growth;
        element!.style.setProperty("--aq-fish-scale", scale.toFixed(3));
        element!.style.setProperty("--aq-fish-opacity", ((.75 + depth * .25) * (1 - tucked * .98)).toFixed(3));
        element!.style.pointerEvents = tucked > .65 ? "none" : "";
        position.width = fishWidth * scale;
        noseOffset = position.width * 25 / tankWidth;
      }
      drawFish(context!, motion, reduced.matches ? 0 : time + index * 143, tailPhase, id, !!rival);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      swimmers.delete(fishKey);
      context.setTransform(1,0,0,1,0,0);
    };
  }, [feeding, fish.key, id, index, motion, signals, start]);

  const label = hunger === "veryHungry" ? "rất đói" : hunger === "hungry" ? "đang đói" : "đang no";
  return <button type="button" className="aq-swimmer" ref={swimmer} aria-label={name + " · " + label}
    aria-pressed={selected} onClick={onSelect} style={{ left: start.x + "%", top: start.y + "%" }}>
    <canvas aria-hidden="true" ref={canvas} width={220} height={140}
      style={{ display: "block", width: "100%", scale: growth < 1 ? `calc(var(--aq-fish-scale, ${growth}))` : undefined, transform: `scaleY(${fishShape(fish, now)})` }} />
    {hunger !== "fed" && <span className="aq-hunger" aria-hidden="true">{label}</span>}
  </button>;
}
