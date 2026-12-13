import { algaeSites, groundPosition, sandSurface, sandDivisions, sandFinds, sedimentSlots, starterAlgae } from "./aquariumHabitat";
import { aquariumLight, daylightMinutes, validSchedule, type LightSchedule } from "./aquariumLight";
import type { Point } from "./fishMotion";

export const species = [
  { id: "clown", name: "Cá hề cam", color: "#ff9251", accent: "#fff2cc", cost: 10 },
  { id: "tang", name: "Cá đuôi vàng", color: "#4686ed", accent: "#ffe161", cost: 20 },
  { id: "guppy", name: "Cá bảy màu", color: "#7ed0ff", accent: "#ff9e57", cost: 25 },
  { id: "angel", name: "Cá thiên thần", color: "#f9db57", accent: "#254969", cost: 30 },
  { id: "betta", name: "Cá xiêm hồng", color: "#f07598", accent: "#ba4085", cost: 40 },
  { id: "cory", name: "Cá chuột", color: "#a98a68", accent: "#e6cf9f", cost: 45 },
  { id: "mint", name: "Cá ngọc lam", color: "#59d9b6", accent: "#276d91", cost: 50 },
  { id: "royal", name: "Cá tím hoàng gia", color: "#9b80ef", accent: "#ffc660", cost: 60 },
];
export const scenes = [
  { id: "lagoon", name: "Đầm nước xanh", icon: "🌊", cost: 0, colors: ["#8ce6df", "#29afbe", "#086180"] },
  { id: "sunset", name: "Vịnh hoàng hôn", icon: "🌅", cost: 50, colors: ["#ffcaad", "#bf89ae", "#544f90"] },
  { id: "night", name: "Biển trăng tím", icon: "🌙", cost: 80, colors: ["#998fda", "#495da1", "#25365f"] },
];
export type Ornament = {id:string; name:string; icon:string; cost:number; x:number; y:number; found?:boolean; kind?:"ribbon"|"fern"|"lotus"|"pump"|"cave"|"moss"|"stems"|"broad"|"grass"|"red"|"float"};
export const ornaments: Ornament[] = [
  {id:"kelp",name:"Rong dải lụa",icon:"🌿",kind:"ribbon",cost:10,x:10,y:13},
  {id:"fern",name:"Dương xỉ thủy sinh",icon:"🌱",kind:"fern",cost:18,x:43,y:15},
  {id:"lotus",name:"Súng hồng",icon:"🪷",kind:"lotus",cost:24,x:89,y:12},
  {id:"java-moss",name:"Rêu Java",icon:"🌿",kind:"moss",cost:8,x:24,y:9},
  {id:"anubias",name:"Ráy thủy sinh",icon:"🌱",kind:"broad",cost:14,x:36,y:10},
  {id:"rotala",name:"Vảy ốc xanh",icon:"🌿",kind:"stems",cost:16,x:72,y:15},
  {id:"hairgrass",name:"Ngưu mao chiên",icon:"🌾",kind:"grass",cost:12,x:53,y:9},
  {id:"ludwigia",name:"Hồng liễu",icon:"🌿",kind:"red",cost:22,x:83,y:14},
  {id:"clover",name:"Cỏ bốn lá thủy sinh",icon:"🍀",kind:"float",cost:18,x:60,y:10},
  {id:"airstone",name:"Đá sủi bọt",icon:"🫧",kind:"pump",cost:20,x:32,y:6},
  {id:"bubblepot",name:"Bình sủi bọt",icon:"🏺",kind:"pump",cost:32,x:73,y:13},
  {id:"coral",name:"San hô hồng",icon:"🪸",cost:12,x:27,y:13},
  {id:"shell",name:"Vỏ ốc xoắn",icon:"🐚",cost:8,x:51,y:7},
  {id:"stone",name:"Cụm đá cuội",icon:"🪨",cost:10,x:18,y:8},
  {id:"urn",name:"Bình gốm cổ",icon:"🏺",cost:16,x:38,y:9},
  {id:"treasure",name:"Kho báu ngọc",icon:"💎",cost:30,x:80,y:8},
  {id:"castle",name:"Lâu đài tí hon",icon:"🏰",cost:40,x:57,y:14},
  {id:"found-shell",name:"Vỏ sò hồng",icon:"",cost:0,x:30,y:9,found:true},
  {id:"found-amber",name:"Sỏi hổ phách",icon:"",cost:0,x:56,y:9,found:true},
  {id:"found-stone",name:"Sỏi xanh",icon:"",cost:0,x:79,y:9,found:true},
];
export const invertebrateSpecies = [
  {id:"nerite", name:"Ốc vằn", cost:12, algae:.14, sediment:0, clarity:0, description:"Bò trên kính và ăn bớt rêu."},
  {id:"mystery", name:"Ốc táo vàng", cost:18, algae:.09, sediment:0, clarity:0, description:"Bò dọc nền cát và ăn bớt rêu trong bể."},
  {id:"sand-clam", name:"Sò vân cát", cost:24, algae:0, sediment:0, clarity:5, description:"Nằm trên nền cát và từ từ lọc các hạt nhỏ trong nước."},
  {id:"cherry-shrimp", name:"Tép anh đào", cost:20, algae:0, sediment:2.2, clarity:0, description:"Kiếm ăn dưới đáy và dọn bớt cặn."},
] as const;
export type InvertebrateId = typeof invertebrateSpecies[number]["id"];
export function tankInvertebrates(tank: Tank): readonly InvertebrateId[] {
  return tank.invertebrates ?? ["nerite"];
}

export const aquariumCave: Ornament = {id:"cave", name:"Hang đá", icon:"🪨", kind:"cave", cost:0, x:64, y:10};
export const DAY = 86400000;
export const hungerLimit = 3 * DAY;
const mealWindow = DAY / 48;
export const pelletsPerServing = 8;
export const feedingDuration = 4600;
export const maxServings = 3;
export const fishLifespan = 30 * DAY;
export const hatchDelay = 120000;
export const juvenileDays = 3;
export const clutchSize = 2;
export const tankCapacity = 1000;
export const batchSizes = [1, 5, 25, 100];

export type PetFish = {
  key: number;
  species: string;
  bornAt: number;
  fedAt: number;
  fullness: number;
  bornInTank?: boolean;
};
export type FishBody = PetFish & { diedAt: number; cause: "hunger" | "age" };

type Serving = { id: string; expiresAt: number; remaining: number[]; landings?: number[] };
export type Bite = { servingId: string; pellet: number; fishKey: number };

type TankSupplies = {
  decorations?: string[];
  food: number;
  clam: boolean;
  feeds: number;
  scenes: string[];
  scene: string;
};
type LegacyTank = TankSupplies & { version?: undefined; fish: string[]; fedAt?: number[] };
export type Tank = TankSupplies & {
  version: 2;
  fish: PetFish[];
  bodies: FishBody[];
  nextFishKey: number;
  checkedAt: number;
  cloudiness: number;
  waste: number;
  sediment?: number[];
  algae?: number[];
  oxygen: number;
  filterOn: boolean;
  lightOn: boolean;
  invertebrates?: InvertebrateId[];
  lightSchedule?: LightSchedule;
  layout?: Record<string, Point>;
  sand?: number[];
  clutch?: { hatchesAt: number };
  plants: Record<string, number>;
  servings?: Serving[];
};
export type SavedTank = Tank | LegacyTank;
export const starterTank: SavedTank = {
  fish: ["clown"], food: 5, clam: false, feeds: 0, scenes: ["lagoon"], scene: "lagoon",
  decorations: ["kelp"],
};

export const MAX_TANKS = 10;
export type TankEntry = { id: string; name: string; tank: SavedTank; createdAt: number };
export function nextTankCost(tankCount: number) {
  return tankCount < 1 ? 0 : 30 + (tankCount - 1) * 20;
}
export function makeTankEntry(name: string, tank: SavedTank, now = Date.now()): TankEntry {
  return { id: crypto.randomUUID(), name: name.trim().slice(0, 40) || "Bể cá của bé", tank, createdAt: now };
}
export function isEmptyTank(saved: SavedTank) {
  return !saved.fish.length && (saved.version !== 2 || (!saved.bodies.length && !saved.clutch));
}
export function addTankEntry(tanks: TankEntry[], stars: number, now = Date.now()):
  { tanks: TankEntry[]; stars: number; entry: TankEntry } | undefined {
  if (tanks.length >= MAX_TANKS) return;
  const cost = nextTankCost(tanks.length);
  if (stars < cost) return;
  const entry = makeTankEntry(`Bể ${tanks.length + 1}`, {
    fish: ["clown"], food: 5, clam: false, feeds: 0, scenes: ["lagoon"], scene: "lagoon",
    decorations: ["kelp"],
  }, now);
  return { tanks: [...tanks, entry], stars: stars - cost, entry };
}
export function removeTankEntry(tanks: TankEntry[], id: string) {
  if (tanks.length <= 1) return;
  const target = tanks.find(entry => entry.id === id);
  if (!target || !isEmptyTank(target.tank)) return;
  return tanks.filter(entry => entry.id !== id);
}
export function renameTankEntry(tanks: TankEntry[], id: string, name: string) {
  const trimmed = name.trim().slice(0, 40);
  if (!trimmed || !tanks.some(entry => entry.id === id)) return;
  return tanks.map(entry => entry.id === id ? { ...entry, name: trimmed } : entry);
}

export function isPlant(item: Ornament) {
  return !!item.kind && item.kind !== "pump" && item.kind !== "cave";
}
export function hasAerator(tank: Tank) {
  return ornaments.some(item => item.kind === "pump" && tank.decorations?.includes(item.id));
}
export function fishName(id: string) {
  return species.find(fish => fish.id === id)?.name ?? "Cá cảnh";
}
export function fishHunger(fish: PetFish, now: number) {
  const elapsed = now - fish.fedAt;
  if (elapsed >= 2 * DAY) return "veryHungry";
  return elapsed >= DAY ? "hungry" : "fed";
}
export function fishShape(fish: PetFish, now: number) {
  const fasting = Math.max(0, (now - fish.fedAt) / DAY);
  return Math.max(.62, 1 + Math.max(0, fish.fullness - fasting * .28) - Math.max(0, fasting - .7) * .17);
}
export function waterLabel(tank: Tank) {
  if (tank.cloudiness >= 55) return "Nước đục";
  return tank.cloudiness >= 22 ? "Nước hơi đục" : "Nước trong";
}
const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

export function aquariumDecorations(tank: Tank) {
  return [...ornaments.filter(item => tank.decorations?.includes(item.id)), aquariumCave];
}

export function decorationPosition(tank: Tank, item: Ornament) {
  const layout = tank.layout?.[item.id];
  return groundPosition(layout ?? {
    x:item.x, y:sandSurface(item.x,tank.sand)+(item.y>11?.8:4.3),
  },tank.sand);
}

export function juvenileScale(fish: PetFish, now: number) {
  return fish.bornInTank ? .46 + .54 * clamp((now - fish.bornAt) / (juvenileDays * DAY), 0, 1) : 1;
}

export function canNest(tank: Tank, now: number) {
  return {
    pair: tank.fish.filter(fish => fish.species === "clown" && juvenileScale(fish, now) === 1
      && fishHunger(fish, now) === "fed").length >= 2,
    water: tank.cloudiness < 22 && tank.oxygen >= 65,
    room: tank.fish.length + clutchSize <= tankCapacity,
  };
}

export function sedimentAmounts(tank: Tank) {
  return tank.sediment ?? Array.from({length: sedimentSlots}, (_, i) =>
    i % 2 === 0 ? tank.waste / Math.ceil(sedimentSlots / 2) : 0);
}

export function algaeAmounts(tank: Tank) {
  return tank.algae ?? starterAlgae;
}

function addSediment(tank: Tank, amount: number, slots?: number[]) {
  const addition = Math.max(0, Math.min(amount, 100 - tank.waste));
  const sediment = [...sedimentAmounts(tank)];
  if (slots?.length) {
    for (const slot of slots) sediment[slot] += addition / slots.length;
  } else {
    for (let i = 0; i < sediment.length; i++) sediment[i] += addition / sediment.length;
  }
  return { sediment, waste: tank.waste + addition };
}

function newFish(key: number, species: string, now: number, fedAt = now): PetFish {
  return { key, species, bornAt: now, fedAt, fullness: 0 };
}

function migrate({fish, fedAt, ...supplies}: LegacyTank, now: number): Tank {
  return {
    ...supplies, version: 2, fish: fish.map((id, index) => newFish(index, id, now, Math.min(fedAt?.[index] ?? now, now))),
    bodies: [], nextFishKey: fish.length, checkedAt: now, cloudiness: 3, waste: 0, oxygen: 95,
    filterOn: false, lightOn: true,
    plants: Object.fromEntries(ornaments.filter(item => isPlant(item) && supplies.decorations?.includes(item.id))
      .map(item => [item.id, .25])),
  };
}

function advanceWater(tank: Tank, until: number): Tank {
  const days = (until - tank.checkedAt) / DAY;
  if (days <= 0) return tank;
  const litDays = tank.lightSchedule ? daylightMinutes(tank.checkedAt, until, tank.lightSchedule) / 1440
    : tank.lightOn ? days : 0;
  const plants = Object.fromEntries(Object.entries(tank.plants).map(([id, growth]) =>
    [id, clamp(growth + litDays * .35, 0, 1)]));
  const plantCount = Object.keys(plants).length;
  // Larger tanks dilute waste and oxygen demand while keeping overcrowding visible.
  const volume = Math.max(1, (tank.fish.length + tank.bodies.length) / 16);
  const fishCount = tank.fish.length / volume;
  const bodies = tank.bodies.length / volume;
  const residents = invertebrateSpecies.filter(animal => tankInvertebrates(tank).includes(animal.id));
  const grazed = residents.reduce((sum, animal) => sum + animal.algae, 0);
  const filtered = residents.reduce((sum, animal) => sum + animal.clarity, 0);
  const eaten = residents.reduce((sum, animal) => sum + animal.sediment, 0);
  const cloudRate = fishCount * 1.7 + bodies * 14 + tank.waste * .5 - plantCount * 1.7
    - (tank.filterOn ? 25 : 0) - filtered;
  const deposits = addSediment(tank, days * (fishCount * .45 + bodies * 1.4));
  const waste = Math.max(0, deposits.waste - eaten * days);
  const sediment = eaten && deposits.waste ? deposits.sediment.map(amount => amount * waste / deposits.waste) : deposits.sediment;
  const oxygenTarget = clamp(
    82 - fishCount * 3 - bodies * 5 - tank.cloudiness * .28
    + (tank.filterOn ? 15 : 0) + (hasAerator(tank) ? 25 : 0) + (litDays / days * plantCount * 6),
    18,
  );
  return {
    ...tank, checkedAt: until, plants,
    cloudiness: clamp(tank.cloudiness + days * cloudRate),
    waste, sediment,
    algae: algaeAmounts(tank).map((growth, index) => clamp(growth + litDays * (.07 + tank.waste * .004) * (.75 + index % 3 * .23)
      + (days - litDays) * .015 - days * grazed, 0, 1)),
    oxygen: oxygenTarget + (tank.oxygen - oxygenTarget) * Math.exp(-days * 1.6),
  };
}

export function settle(saved: SavedTank, now: number): Tank {
  let tank = saved.version === 2 ? saved : migrate(saved, now);
  const hatchesAt = tank.clutch?.hatchesAt;
  const hatching = hatchesAt !== undefined && hatchesAt <= now
    ? Array.from({length:clutchSize}, (_, i) => ({...newFish(tank.nextFishKey + i, "clown", hatchesAt), bornInTank:true}))
    : [];
  const deaths = [...tank.fish, ...hatching].flatMap(fish => {
    const hunger = fish.fedAt + hungerLimit;
    const age = fish.bornAt + fishLifespan;
    const diedAt = Math.min(hunger, age);
    if (diedAt > now) return [];
    const body: FishBody = { ...fish, diedAt, cause: age <= hunger ? "age" : "hunger" };
    return [body];
  });
  const events = [
    ...(hatching.length ? [{time:hatchesAt!, hatch:true}] : []),
    ...deaths.map(body => ({ time: body.diedAt, body })),
    ...(tank.servings ?? []).filter(serving => serving.expiresAt <= now)
      .map(serving => ({ time: serving.expiresAt, serving })),
  ].sort((a, b) => a.time - b.time);
  for (let index = 0; index < events.length; index++) {
    const event = events[index];
    tank = advanceWater(tank, event.time);
    if ("hatch" in event) {
      tank = { ...tank, clutch:undefined, fish:[...tank.fish, ...hatching], nextFishKey:tank.nextFishKey + hatching.length };
    } else if ("body" in event) {
      const batch = [event.body];
      for (let next = events[index + 1]; next && "body" in next && next.time === event.time; next = events[index + 1]) {
        batch.push(next.body);
        index++;
      }
      const dead = new Set(batch.map(body => body.key));
      const volume = Math.max(1,tank.fish.length / 16);
      tank = {
        ...tank, fish: tank.fish.filter(fish => !dead.has(fish.key)),
        bodies: [...tank.bodies, ...batch],
        cloudiness: clamp(tank.cloudiness + 5 * batch.length / volume),
      };
    } else {
      const { serving } = event;
      tank = {
        ...tank,
        servings: tank.servings?.filter(item => item.id !== serving.id),
        cloudiness: clamp(tank.cloudiness + serving.remaining.length * .9),
        ...addSediment(tank, serving.remaining.length * 1.2,
          serving.landings && serving.remaining.map(index => serving.landings![index])),
      };
    }
  }
  return advanceWater(tank, now);
}

export type SaleKind = "fish" | "decor" | "clam" | "scene" | "food" | "invertebrate";
export type Sale = { type:"sell"; kind:SaleKind; id:string };
export function salePrice(sale:Sale) {
  if(sale.kind === "food") return 2;
  if(sale.kind === "clam") return 10;
  const catalog = sale.kind === "fish" ? species : sale.kind === "scene" ? scenes : sale.kind === "invertebrate" ? invertebrateSpecies : ornaments;
  return Math.floor((catalog.find(item=>item.id === sale.id)?.cost || 0)/2);
}
export type Action = Sale | {type:"decor"; id:string} | { type: "fish"; id: string; count?: number }
  | { type: "scene"; id: string }
  | { type: "invertebrate"; id: InvertebrateId }
  | { type: "food" | "clam" | "pearl" | "changeWater" | "light" | "nest" | "removeAllBodies" }
  | { type: "removeBody"; key: number }
  | { type: "sand"; spots: number[]; build: boolean }
  | { type: "moveDecor"; id: string; position: Point }
  | { type: "schedule"; hours: LightSchedule }
  | { type: "vacuum" | "wipe"; spots: number[] }
  | { type: "filter"; landings?: Record<string, number[]> }
  | { type: "scatter"; id: string; landings?: number[] }
  | { type: "eat"; bites: Bite[] };
export function act(saved: SavedTank, stars: number, action: Action, now = Date.now()): { tank: Tank; stars: number } | undefined {
  const tank = settle(saved,now);
  switch (action.type) {
    case "fish": {
      const fish = species.find(f => f.id === action.id);
      const count = action.count ?? 1;
      const slots = tankCapacity - tank.fish.length - (tank.clutch ? clutchSize : 0);
      if (!fish || !Number.isInteger(count) || count < 1 || count > 100 || count > slots || stars < fish.cost * count) return;
      const additions = Array.from({length:count}, (_, index) => newFish(tank.nextFishKey + index, fish.id, now));
      return { stars: stars - fish.cost * count, tank: {
        ...tank, fish: [...tank.fish, ...additions], nextFishKey: tank.nextFishKey + count,
      } };
    }
    case "invertebrate": {
      const animal = invertebrateSpecies.find(item => item.id === action.id);
      const owned = tankInvertebrates(tank);
      if (!animal || owned.includes(animal.id) || stars < animal.cost) return;
      return { stars:stars-animal.cost, tank:{...tank,invertebrates:[...owned,animal.id]} };
    }
    case "scene": {
      const scene = scenes.find(s => s.id === action.id);
      if (!scene) return;
      const owned = tank.scenes.includes(scene.id);
      if (!owned && stars < scene.cost) return;
      return { stars: stars - (owned ? 0 : scene.cost), tank: { ...tank, scene: scene.id, scenes: owned ? tank.scenes : [...tank.scenes, scene.id] } };
    }
    case "decor": {
      const item = ornaments.find(item=>item.id === action.id);
      const owned = tank.decorations || [];
      if(!item || item.found || owned.includes(item.id) || stars < item.cost) return;
      return { stars: stars - item.cost, tank: {
        ...tank, decorations: [...owned, item.id],
        plants: isPlant(item) ? { ...tank.plants, [item.id]: .15 } : tank.plants,
      } };
    }
    case "sell": {
      const value = salePrice(action);
      if(!value) return;
      let next: Tank;
      switch(action.kind) {
        case "fish": {
          const index = tank.fish.findIndex(fish => fish.species === action.id);
          if(index < 0) return;
          next = { ...tank, fish: tank.fish.filter((_, i) => i !== index) };
          break;
        }
        case "decor":
          if(!tank.decorations?.includes(action.id)) return;
          next = { ...tank, decorations: tank.decorations.filter(id => id !== action.id),
            plants: Object.fromEntries(Object.entries(tank.plants).filter(([id]) => id !== action.id)),
          };
          break;
        case "invertebrate":
          if (!tankInvertebrates(tank).some(id => id === action.id)) return;
          next = {...tank,invertebrates:tankInvertebrates(tank).filter(id => id !== action.id)};
          break;
        case "clam":
          if(!tank.clam) return;
          next = {...tank,clam:false,feeds:0};
          break;
        case "scene":
          if(!tank.scenes.includes(action.id)) return;
          next = {...tank,scenes:tank.scenes.filter(id=>id !== action.id),scene:tank.scene === action.id ? "lagoon" : tank.scene};
          break;
        case "food":
          if(tank.food < 10) return;
          next = {...tank,food:tank.food-10};
          break;
      }
      return {tank:next,stars:stars+value};
    }
    case "food": return stars >= 5 ? { stars: stars - 5, tank: { ...tank, food: tank.food + 10 } } : undefined;
    case "clam": return !tank.clam && stars >= 20 ? { stars: stars - 20, tank: { ...tank, clam: true, feeds: 0 } } : undefined;
    case "scatter": {
      const servings = tank.servings ?? [];
      if (!tank.fish.length || !tank.food || servings.length >= maxServings || servings.some(item => item.id === action.id)) return;
      return { stars, tank: {
        ...tank, food: tank.food - 1,
        servings: [...servings, {
          id: action.id,
          landings: action.landings?.length === pelletsPerServing && action.landings.every(slot =>
            Number.isInteger(slot) && slot >= 0 && slot < sedimentSlots) ? action.landings : undefined,
          expiresAt: now + feedingDuration, remaining: Array.from({length: pelletsPerServing}, (_, index) => index),
        }],
        feeds: tank.clam ? Math.min(3, tank.feeds + 1) : 0,
      } };
    }
    case "eat": {
      const servings = new Map(tank.servings?.map(serving => [serving.id, {...serving, remaining: [...serving.remaining]}]));
      const fish = new Map(tank.fish.map(pet => [pet.key, pet]));
      let waste = 0;
      const places: number[] = [];
      for (const bite of action.bites) {
        const serving = servings.get(bite.servingId);
        const pet = fish.get(bite.fishKey);
        if (!pet || !serving?.remaining.includes(bite.pellet)) continue;
        serving.remaining = serving.remaining.filter(pellet => pellet !== bite.pellet);
        const recentlyFed = now - pet.fedAt <= mealWindow && pet.fullness >= .1;
        const fullness = Math.max(0, fishShape(pet, now) - 1);
        fish.set(pet.key, {
          ...pet, fedAt: now, fullness: clamp(fullness + .035, 0, .48),
        });
        waste += recentlyFed ? .75 : .2;
        places.push((pet.key * 7 + bite.pellet * 3) % sedimentSlots);
      }
      if (!waste) return;
      return { stars, tank: {
        ...tank, fish: [...fish.values()], servings: [...servings.values()].filter(serving => serving.remaining.length),
        cloudiness: clamp(tank.cloudiness + waste), ...addSediment(tank, waste, places),
      } };
    }
    case "vacuum": {
      const spots = new Set(action.spots);
      const sediment = sedimentAmounts(tank).map((amount, index) => spots.has(index) ? 0 : amount);
      const waste = sediment.reduce((sum, amount) => sum + amount, 0);
      const fractionRemoved = tank.waste > 0 ? clamp((tank.waste - waste) / tank.waste, 0, 1) : 0;
      return { stars, tank: { ...tank, sediment, waste, cloudiness: tank.cloudiness * (1 - fractionRemoved * .28) } };
    }
    case "wipe": {
      const spots = new Set(action.spots.filter(index => index >= 0 && index < algaeSites.length));
      const algae = algaeAmounts(tank).map((amount, index) => spots.has(index) ? 0 : amount);
      return { stars, tank: { ...tank, algae } };
    }
    case "changeWater":
      return { stars, tank: { ...tank, cloudiness: tank.cloudiness * .7, oxygen: tank.oxygen * .7 + 30 } };
    case "filter":
      return { stars, tank: {
        ...tank, filterOn: !tank.filterOn,
        servings: tank.servings?.map(serving => {
          const changes = action.landings?.[serving.id];
          if (!changes || !serving.landings) return serving;
          return {...serving, landings:serving.landings.map((slot,index) => changes[index] ?? slot)};
        }),
      } };
    case "sand": {
      const touched = new Set(action.spots);
      const sand = Array.from({length:sandDivisions},(_,index)=>{
        const previous = tank.sand?.[index] ?? 0;
        if(!touched.has(index)) return previous;
        return clamp(previous + (action.build ? -1.7 : 1.7),-5,6);
      });
      const owned = tank.decorations ?? [];
      const finds = sandFinds.filter(item=>!action.build && touched.has(item.index) && sand[item.index]>=3.35
        && !owned.includes(item.id)).map(item=>item.id);
      return {stars,tank:{...tank,sand,decorations:[...owned,...finds]}};
    }
    case "moveDecor": {
      if (!aquariumDecorations(tank).some(item => item.id === action.id)
        || !Number.isFinite(action.position.x) || !Number.isFinite(action.position.y)) return;
      return { stars, tank: {...tank, layout:{...tank.layout, [action.id]:groundPosition(action.position,tank.sand)}} };
    }
    case "schedule":
      return validSchedule(action.hours) ? { stars, tank: {...tank, lightSchedule:action.hours} } : undefined;
    case "light": {
      const wasLit = aquariumLight(now, tank.lightOn, tank.lightSchedule) > 0;
      return { stars, tank: {...tank, lightOn:!wasLit, lightSchedule:undefined} };
    }
    case "nest": {
      const {pair,water,room} = canNest(tank, now);
      if (tank.clutch || !pair || !water || !room) return;
      return { stars, tank: {...tank, clutch:{hatchesAt:now + hatchDelay}} };
    }
    case "removeAllBodies":
      return tank.bodies.length ? {stars, tank:{...tank,bodies:[]}} : undefined;
    case "removeBody":
      if (!tank.bodies.some(body => body.key === action.key)) return;
      return { stars, tank: { ...tank, bodies: tank.bodies.filter(body => body.key !== action.key) } };
    case "pearl": return tank.clam && tank.feeds === 3 ? { stars, tank: { ...tank, food: tank.food + 2, feeds: 0 } } : undefined;
  }
}
