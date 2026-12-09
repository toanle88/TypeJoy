import { species } from "./aquariumData";

export type Point = { x: number; y: number };
export type FishMotion = Point & { vx: number; vy: number; yaw: number; pitch: number };

export function steerFish(fish: FishMotion, target: Point, seconds: number, feeding: boolean, aspect: number, noseOffset = 0, cruise = 1) {
  const dt = Math.min(seconds, 0.05);
  const dx = target.x - fish.x;
  const dy = target.y - fish.y;
  const turning = Math.abs(dx) > 1.3;
  // The nose always moves into the tank during a reversal.
  const targetYaw = turning ? (dx > 0 ? 0 : Math.PI) : fish.yaw;
  const yawStep = 4.2 * dt;
  fish.yaw += Math.max(-yawStep, Math.min(yawStep, targetYaw - fish.yaw));

  const speed = feeding ? 83 : 27 * cruise;
  const swimDx = dx - noseOffset * Math.cos(targetYaw);
  const horizontal = Math.max(-speed, Math.min(speed, swimDx * 4));
  const vertical = Math.max(-speed * .65, Math.min(speed * .65, dy * 4));
  const alignment = Math.max(.23, Math.cos(fish.yaw - targetYaw));
  const ease = 1 - Math.exp(-dt * (feeding ? 7 : 4));
  fish.vx += (horizontal * alignment - fish.vx) * ease;
  fish.vy += (vertical - fish.vy) * ease;
  fish.x = Math.max(5, Math.min(95, fish.x + fish.vx * dt));
  fish.y = Math.max(12, Math.min(93, fish.y + fish.vy * dt));
  const pitch = Math.atan2(fish.vy, Math.max(12, Math.abs(fish.vx) * aspect));
  fish.pitch += (Math.max(-.31, Math.min(.31, pitch)) * Math.cos(fish.yaw) - fish.pitch) * ease;
}

type Vertex = [number, number, number];
type Face = { vertices: Vertex[]; color: string; edge?: string };

const rings = [-30,-29,-26,-22,-18,-14,-10,-6,-2,2,6,10,14,18,22,26,29,30];
const shapes: Record<string, {height:number; length:number; tail:number; spread:number; dorsal:number}> = {
  clown: {height:15,length:1,tail:25,spread:13,dorsal:21},
  tang: {height:17,length:.97,tail:25,spread:11,dorsal:21},
  guppy: {height:11,length:.95,tail:34,spread:16,dorsal:14},
  angel: {height:21,length:.91,tail:23,spread:13,dorsal:29},
  betta: {height:13,length:.93,tail:28,spread:20,dorsal:23},
  cory: {height:14,length:.92,tail:18,spread:9,dorsal:15},
  mint: {height:12,length:1.06,tail:25,spread:10,dorsal:18},
  royal: {height:16,length:1.02,tail:25,spread:14,dorsal:24},
};

function rgb(hex: string) {
  return [1,3,5].map(offset => Number.parseInt(hex.slice(offset,offset+2),16));
}

function makeModel(entry: (typeof species)[number]) {
  const shape = shapes[entry.id];
  const classic = entry.id === "clown";
  const main = classic ? [255,134,57] : rgb(entry.color);
  const accent = classic ? [255,245,219] : rgb(entry.accent);
  const segments = classic ? 28 : 20;
  const vertices: Vertex[][] = rings.map(x => Array.from({length:segments}, (_, index) => {
    const angle = index * 2 * Math.PI / segments;
    const radius = Math.sqrt(Math.max(0, 1 - (x / 30) ** 2));
    return [x * shape.length, Math.cos(angle) * shape.height * radius, Math.sin(angle) * 11 * radius];
  }));
  const body: Face[] = [];
  for (let i = 0; i < rings.length - 1; i++) {
    const x = rings[i];
    for (let j = 0; j < segments; j++) {
      const angle = (j + .5) * 2 * Math.PI / segments;
      const band = classic ? (x >= -22 && x < -14) || (x >= 6 && x < 14)
        : entry.id === "angel" && ((x >= -18 && x < -14) || (x >= 2 && x < 6));
      const streak = entry.id !== "angel" && !classic && x >= -18 && x < 10
        && Math.abs(Math.cos(angle)) < .32;
      const base = band || streak ? accent : main;
      const light = .78 - .19 * Math.cos(angle) - .09 * Math.abs(x / 30);
      const k = (j+1) % segments;
      body.push({
        vertices: [vertices[i][j],vertices[i][k],vertices[i+1][k],vertices[i+1][j]],
        color: 'rgb(' + base.map(value => Math.round(value * light + 42 * (1-light))).join(',') + ')',
      });
    }
  }
  return { shape, body, vertices: vertices.flat(), fin: classic ? "#ffc27c" : entry.accent,
    tail: classic ? "#ff9a4f" : entry.accent, dorsal: classic ? "#f7a54c" : entry.color,
    edge: classic ? "#a9542b" : "#324864", tailEdge: classic ? "#9c4525" : "#324864" };
}

const models = new Map(species.map(entry => [entry.id,makeModel(entry)]));
const defaultModel = models.get("clown")!;

export function drawFish(ctx: CanvasRenderingContext2D, fish: FishMotion, time: number, tailPhase: number, id: string, flared = false) {
  const model = models.get(id) || defaultModel;
  const { shape, body } = model;
  const spread = shape.spread * (flared ? 1.37 : 1);
  const dorsal = shape.dorsal * (flared ? 1.13 : 1);
  const sin = Math.sin(fish.yaw), cos = Math.cos(fish.yaw);
  const tilt = Math.sin(fish.pitch), level = Math.cos(fish.pitch);
  function project([x,y,z]: Vertex): Vertex {
    const horizontal = x*cos + z*sin;
    return [55 + horizontal*level - y*tilt, 35 + horizontal*tilt + y*level, z*cos - x*sin];
  }
  const tailBend = .85 * Math.sin(tailPhase);
  const tailLift = 3.6 * Math.sin(tailPhase + .35);
  function tailVertex(distance: number, height: number): Vertex {
    return [-24 * shape.length - distance * Math.cos(tailBend), height + tailLift * distance / 24, distance * Math.sin(tailBend)];
  }
  const fins: Face[] = [
    {
      vertices: [tailVertex(0,0),tailVertex(13,-5),tailVertex(shape.tail,-spread),tailVertex(shape.tail * (id === "betta" ? 1.02 : .88),0),tailVertex(shape.tail,spread),tailVertex(13,5)],
      color: model.tail,
      edge: model.tailEdge,
    },
    { vertices: [[-14,-10,0],[-7,-dorsal,0],[8,-dorsal+4,0],[12,-11,0]], color: model.dorsal },
    ...[-1,1].map(side => {
      const stroke = .68 * Math.sin(tailPhase - .9 + (side < 0 ? .55 : 0)) + .64;
      function finVertex(length: number, spread: number, depth: number): Vertex {
        return [8 - length * Math.cos(stroke), 4 + spread + length * Math.sin(stroke), side * (10 + depth)];
      }
      return {
        vertices: [finVertex(0,0,0),finVertex(12,-4,4),finVertex(20,0,7),finVertex(15,5,5)],
        color: model.fin,
        edge: model.edge,
      };
    }),
  ];
  const projection = new Map(model.vertices.map(vertex => [vertex,project(vertex)]));
  const layers = [...body, ...fins].flatMap(({vertices,color,edge}, index) => {
    const points = vertices.map(vertex => projection.get(vertex) || project(vertex));
    const [a,b,c,d] = points;
    // Cull the hidden half of the body while keeping both sides of the fins.
    const area = d ? (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
      + (c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]) : 0;
    if (index < body.length && area <= 0) return [];
    return [{ points, color, edge, depth: points.reduce((sum,p) => sum + p[2],0) / points.length }];
  });
  ctx.clearRect(0,0,110,70);
  layers.sort((a,b) => a.depth - b.depth);
  for (const {points,color,edge} of layers) {
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = edge || color;
    ctx.lineWidth = edge ? .9 : .38;
    ctx.stroke();
    ctx.fill();
  }

  // Eyes disappear around the far side over a range of angles.
  const side = cos < 0 ? -1 : 1;
  const visible = Math.max(0, Math.min(1, (Math.abs(cos)-.37)*3));
  if (!visible) return;
  const [eyeX,eyeY] = project([21 * shape.length,-4,side*8]);
  const blink = 1 - .85 * Math.max(0, 1 - Math.abs(time % 4700 - 4610) / 85);
  ctx.save();
  ctx.globalAlpha = visible;
  ctx.translate(eyeX,eyeY);
  ctx.scale(Math.max(.32,Math.abs(cos)),blink);
  for (const [x,y,r,color] of [[0,0,4.1,'#fff8e9'],[side*.85,0,2.7,'#23334a'],[side*.85,-1,.85,'#fff']] as const) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}
