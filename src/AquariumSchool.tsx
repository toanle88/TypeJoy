import { contestTarget, startledTarget, type PlaySignals } from "./aquariumPlay";
import type { FishShelter } from "./aquariumHabitat";
import { useEffect, useRef, type RefObject } from "react";
import { fishHunger, fishShape, juvenileScale, species, type PetFish } from "./aquariumData";
import { fishHabit } from "./aquariumHabitat";
import type { Feeding, Swimmer } from "./aquariumFeeding";
import { drawFish, steerFish, type FishMotion } from "./fishMotion";

export const detailedFishLimit = 24;

function makeSwimmer(fish: PetFish): Swimmer {
  const habit = fishHabit(fish.species);
  const x = 6 + (fish.key * 31.271 % 88);
  const y = Math.max(14, Math.min(78, habit.depth + (fish.key * 17 % 26) - 13));
  const motion: FishMotion = { x, y, yaw:fish.key % 2 ? 0 : Math.PI, vx:0, vy:0, pitch:0 };
  return { species:fish.species, motion, width:0, readyAt:0 };
}

export function AquariumSchool({fish, now, selected, light, feeding, signals, shelters}: {
  fish: PetFish[]; now: number; selected: number|null; light: number; feeding: RefObject<Feeding>; signals:RefObject<PlaySignals>; shelters:FishShelter[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef({fish,now,selected,light,shelters});

  useEffect(() => {
    const swimmers = feeding.current.swimmers;
    const keys = new Set(fish.map(pet => pet.key));
    for (const key of swimmers.keys()) if (!keys.has(key)) swimmers.delete(key);
    for (const pet of fish) if (!swimmers.has(pet.key)) swimmers.set(pet.key, makeSwimmer(pet));
    scene.current = {fish,now,selected,light,shelters};
  }, [feeding, fish, now, selected, light, shelters]);

  useEffect(() => {
    const layer = canvas.current;
    const context = layer?.getContext("2d");
    if (!layer || !context) return;
    const swimmers = feeding.current.swimmers;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Rasterize the same species art once so a full tank only paints cached sprites.
    const sprites = new Map(species.map(pet => {
      const sprite = document.createElement("canvas");
      sprite.width = 110;
      sprite.height = 70;
      const spriteContext = sprite.getContext("2d");
      if (spriteContext) drawFish(spriteContext, {x:0,y:0,vx:0,vy:0,yaw:0,pitch:0}, 0, .12, pet.id);
      return [pet.id,sprite];
    }));
    let width = 1, height = 1, resolution = 1, frame = 0, previous = 0;
    const measure = () => {
      width = Math.max(1, layer.clientWidth);
      height = Math.max(1, layer.clientHeight);
      resolution = Math.min(2, devicePixelRatio || 1);
      layer.width = Math.round(width * resolution);
      layer.height = Math.round(height * resolution);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    measure();

    function animate(time: number) {
      frame = requestAnimationFrame(animate);
      if (previous && time - previous < 31) return;
      const elapsed = previous ? Math.min(.05, (time - previous) / 1000) : 0;
      previous = time;
      const {fish,now,selected,light,shelters} = scene.current;
      const size = Math.max(28, Math.min(53, .32 * Math.sqrt(width * height / Math.min(Math.max(1, fish.length), 120))));
      context!.setTransform(resolution,0,0,resolution,0,0);
      context!.clearRect(0,0,width,height);
      for (const pet of fish) {
        const swimmer = swimmers.get(pet.key);
        if (!swimmer) continue;
        const { motion } = swimmer;
        const phase = pet.key * 9.631;
        const school = fishHabit(pet.species);
        const growth = juvenileScale(pet, now);
        const length = size * (.76 + pet.key % 6 * .065) * growth;
        swimmer.width = length;
        const bait = feeding.current.targets.get(pet.key);
        const startled=!bait && startledTarget(pet.key,swimmer,signals.current.tap,shelters,time);
        const rival=!bait && !startled && contestTarget(pet.key,feeding.current,signals.current.contest,time);
        const rapid=!!(bait||startled||rival);
        if (!reduced.matches || rapid) {
          const target = bait || startled || rival || {
            x:50 + Math.sin(time / (5700 + pet.key % 7 * 420) + phase) * 43,
            y:Math.max(14,Math.min(80,school.depth + Math.sin(time / 4200 + phase * .173) * (school.range + 9))),
          };
          const hunger = fishHunger(pet, now);
          const energy = rapid ? bait ? 1 : .70 : (.65 + light * .35) * (hunger === "veryHungry" ? .5 : 1);
          steerFish(motion,target,elapsed*energy,rapid,width/height,bait ? length * 25 / width : 0,school.speed);
        }
        const sprite = sprites.get(pet.species) ?? sprites.get("clown")!;
        const x = motion.x * width / 100, y = motion.y * height / 100;
        const lengthOnScreen = length * Math.max(.32, Math.abs(Math.cos(motion.yaw)));
        const bodyHeight = length * 70 / 110 * fishShape(pet, now) * (rival ? 1.22 : 1);
        const direction = Math.cos(motion.yaw) < 0 ? -1 : 1;
        const tilt = motion.pitch * direction;
        const sin = Math.sin(tilt), cos = Math.cos(tilt);
        context!.setTransform(cos*resolution*direction,sin*resolution*direction,-sin*resolution,cos*resolution,x*resolution,y*resolution);
        context!.globalAlpha = .72 + pet.key % 7 * .043;
        context!.drawImage(sprite,-lengthOnScreen/2,-bodyHeight/2,lengthOnScreen,bodyHeight);
        if (pet.key === selected) {
          context!.globalAlpha = 1;
          context!.strokeStyle = "#fff7cb";
          context!.beginPath();
          context!.arc(0,0,Math.max(9,length*.48),0,Math.PI*2);
          context!.stroke();
        }
      }
      context!.globalAlpha = 1;
      context!.setTransform(resolution,0,0,resolution,0,0);
    }
    frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); swimmers.clear(); };
  }, [feeding, signals]);

  return <canvas ref={canvas} className="aq-school" aria-hidden="true"/>;
}
