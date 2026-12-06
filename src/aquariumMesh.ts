type Vec = readonly [number, number, number];
type Paint = readonly [number, number, number];
type Face = { corners: Vec[]; paint: Paint; moving?: "shell"|"leg" };
type Mesh = Face[];
const tau = Math.PI * 2;
const cross = (a:Vec,b:Vec):Vec => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub = (a:Vec,b:Vec):Vec => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const unit = (v:Vec):Vec => {
  const length = Math.hypot(...v) || 1;
  return [v[0]/length,v[1]/length,v[2]/length];
};
const paint = (color:string):Paint => [
  parseInt(color.slice(0,2),16), parseInt(color.slice(2,4),16), parseInt(color.slice(4,6),16),
];

function rings(mesh:Mesh, rows:Vec[][], shades:Paint[], caps=false) {
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1], b=rows[i];
    for(let j=0;j<a.length;j++) {
      const k=(j+1)%a.length;
      mesh.push({corners:[a[j],a[k],b[k],b[j]], paint:shades[(j+Math.floor(i/2))%shades.length]});
    }
  }
  if(caps) {
    mesh.push({corners:rows[0].slice().reverse(),paint:shades[0]},{corners:rows.at(-1)!,paint:shades[0]});
  }
}

function egg(mesh:Mesh, center:Vec, size:Vec, color:string|string[], segments=10, bands=6, turn=0) {
  const shades=(Array.isArray(color)?color:[color]).map(paint);
  const rows=Array.from({length:bands+1},(_,i)=>{
    const lat=-Math.PI/2+i*Math.PI/bands;
    return Array.from({length:segments},(_,j):Vec=>{
      const angle=j*tau/segments;
      const x=Math.cos(angle)*Math.cos(lat)*size[0], z=Math.sin(angle)*Math.cos(lat)*size[2];
      return [center[0]+x*Math.cos(turn)-z*Math.sin(turn),center[1]+Math.sin(lat)*size[1],center[2]+x*Math.sin(turn)+z*Math.cos(turn)];
    });
  });
  rings(mesh,rows,shades);
}

function pipe(mesh:Mesh, a:Vec,b:Vec, radius:number, end:number, color:string, segments=8) {
  const axis=unit(sub(b,a));
  const right=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0]));
  const front=cross(axis,right);
  const rows=[a,b].map((p,i)=>Array.from({length:segments},(_,j):Vec=>{
    const angle=j*tau/segments, c=Math.cos(angle)*(i?end:radius),s=Math.sin(angle)*(i?end:radius);
    return [p[0]+right[0]*c+front[0]*s,p[1]+right[1]*c+front[1]*s,p[2]+right[2]*c+front[2]*s];
  }));
  rings(mesh,rows,[paint(color)],true);
}

function lathe(mesh:Mesh, profile:[number,number][], color:string, center:Vec=[0,0,0], segments=12) {
  rings(mesh,profile.map(([y,radius])=>Array.from({length:segments},(_,j):Vec=>{
    const t=j*tau/segments;
    return [center[0]+radius*Math.cos(t),center[1]+y,center[2]+radius*Math.sin(t)];
  })),[paint(color)],true);
}

function box(mesh:Mesh, center:Vec, size:Vec, color:string) {
  const [x,y,z]=center, [w,h,d]=size;
  const corners:Vec[]=[[x-w,y-h,z-d],[x+w,y-h,z-d],[x+w,y+h,z-d],[x-w,y+h,z-d],
    [x-w,y-h,z+d],[x+w,y-h,z+d],[x+w,y+h,z+d],[x-w,y+h,z+d]];
  for(const ids of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]]) {
    mesh.push({corners:ids.map(i=>corners[i]),paint:paint(color)});
  }
}

function leaf(mesh:Mesh,a:Vec,b:Vec, width:number, color:string, bend=.19) {
  const axis=sub(b,a), side=unit(cross(axis,[0,.35,1]));
  const rows=Array.from({length:6},(_,i)=>{
    const t=i/5, arc=Math.sin(t*Math.PI), w=arc*width;
    const middle:Vec=[a[0]+axis[0]*t,a[1]+axis[1]*t,a[2]+axis[2]*t+arc*bend];
    return [
      [middle[0]-w*side[0],middle[1]-w*side[1],middle[2]-w*side[2]-.04*arc],
      [middle[0],middle[1],middle[2]+.055*arc],
      [middle[0]+w*side[0],middle[1]+w*side[1],middle[2]+w*side[2]-.04*arc],
    ] as Vec[];
  });
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1],b=rows[i];
    mesh.push({corners:[a[0],a[1],b[1],b[0]],paint:paint(color)},
      {corners:[a[1],a[2],b[2],b[1]],paint:paint(color)});
  }
}

const stems=new Set(["fern","rotala","ludwigia","clover"]);
function plant(mesh:Mesh,id:string) {
  if(id==="java-moss") {
    for(let i=0;i<15;i++) egg(mesh,[(i*19%23-11)*.065,.13+i%3*.065,(i*5%11-5)*.075],
      [.22,.17,.19],["226843","3b8353","61a266"][i%3],7,4);
    return;
  }
  if(id==="lotus") {
    pipe(mesh,[0,0,0],[.03,.87,.02],.04,.028,"408452",7);
    for(let i=0;i<6;i++) {
      const t=i*tau/6;
      leaf(mesh,[.03,.82,.02],[Math.cos(t)*.65,.75,Math.sin(t)*.63],.23,"55ad73");
      egg(mesh,[Math.cos(t)*.20,1.02,Math.sin(t)*.20],[.15,.27,.12],i%2?"f390ac":"e777a2",8,5,t);
    }
    egg(mesh,[0,1.02,0],[.12,.10,.12],"f8d48a",8,4);
    return;
  }
  const count=id==="hairgrass"?13:id==="kelp"?7:5;
  for(let i=0;i<count;i++) {
    const theta=i*tau/count+.3, x=Math.cos(theta), z=Math.sin(theta);
    const height=(id==="hairgrass"?.59:id==="anubias"?.98:1.46)+((i*7)%5)*.09;
    const base:Vec=[x*.08,0,z*.08], end:Vec=[x*(id==="kelp"?.62:.61),height,z*.56];
    const red=id==="ludwigia";
    const shades=red?["c65b76","ed8c90","9b4766"]:["2e8558","51ac68","77b975"];
    if(stems.has(id)) {
      pipe(mesh,base,end,id==="fern"?.022:.032,.015,red?"914357":"387950",6);
      for(let j=1;j<5;j++) {
        const t=j/5, y=height*t;
        const joint:Vec=[x*.61*t,y,z*.56*t];
        for(const s of [-1,1]) leaf(mesh,joint,[joint[0]+s*(.29-.025*j),y+.18,joint[2]+s*.20],
          id==="clover"?.10:.085,shades[(i+j)%3],.12);
      }
    } else leaf(mesh,base,end,id==="hairgrass"?.045:id==="anubias"?.25:.125,shades[i%3],id==="anubias"?.20:.32);
  }
}

function snail(mesh:Mesh,gold:boolean) {
  egg(mesh,[.08,.14,0],[.95,.15,.34],gold?"d6a654":"ae8f63",14,7);
  egg(mesh,[.70,.31,0],[.31,.25,.25],gold?"e4b868":"b29b73",12,6);
  for(const sign of [-1,1]) {
    pipe(mesh,[.72,.39,sign*.14],[.86,.76,sign*.27],.04,.017,"c3a478");
    egg(mesh,[.86,.76,sign*.27],[.042,.043,.042],"2e292b",8,4);
    pipe(mesh,[.75,.28,sign*.16],[1.02,.37,sign*.22],.026,.01,"b59873");
  }
  const bands=gold?["c9842b","edb94f","e6a03c","bd782b"]:["574044","b79359","b9935e","715347","caad6d","b49159"];
  egg(mesh,[-.20,.65,0],[.67,.60,.51],bands,24,12,.13);
  // The spirals are raised geometry on the two sides of the shell.
  for(const side of [-1,1]) {
    const spiral=(t:number):Vec=>{
      const angle=t*7.9,r=.025+.43*t;
      return [-.21+Math.cos(angle)*r,.65+Math.sin(angle)*r,side*(.50-.105*t*t)];
    };
    for(let i=0;i<18;i++) pipe(mesh,spiral(i/18),spiral((i+1)/18),.034,.039,gold?"cf8c32":"8d6248",5);
  }
}

function clam(mesh:Mesh, pearl:boolean) {
  for(const side of [-1,1]) {
    const rows=Array.from({length:9},(_,i)=>{
      const t=i/8, r=.02+.88*t;
      return Array.from({length:16},(_,j):Vec=>{
        const theta=j*tau/16, detail=1+.07*Math.cos(j*Math.PI);
        return [Math.cos(theta)*r*detail,.23+side*(.08+(1-t)*.15)+t*.06,
          -.18+Math.sin(theta)*r*.72*detail];
      });
    });
    const before=mesh.length;
    rings(mesh,rows,[paint("977f72"),paint("d7b99b"),paint("be9e83")]);
    if(side>0) for(let i=before;i<mesh.length;i++) mesh[i].moving="shell";
  }
  egg(mesh,[0,.19,0],[.75,.13,.52],"cbb193",12,5);
  if(pearl) egg(mesh,[.10,.42,.36],[.16,.16,.16],["fff4dc","e7deea","f9f1d6"],13,7);
}

function shrimp(mesh:Mesh) {
  for(let i=0;i<7;i++) {
    const x=.73-i*.26, y=.41-i*.013+(i/6)**2*.12;
    egg(mesh,[x,y,0],[.29-i*.018,.24-i*.016,.23-i*.017],["da544b","ee8274"],10,6);
    if(i<5) for(const s of [-1,1]) {
      const before=mesh.length;
      pipe(mesh,[x,y-.11,s*.14],[x-.16,.02,s*.36],.021,.01,"d48d75",5);
      for(let j=before;j<mesh.length;j++) mesh[j].moving="leg";
    }
  }
  leaf(mesh,[-.71,.39,0],[-1.08,.62,0],.24,"d85f59");
  for(const s of [-1,1]) {
    pipe(mesh,[.85,.45,s*.12],[1.15,.76,s*.39],.021,.007,"f3a08b",5);
    egg(mesh,[.85,.52,s*.18],[.049,.049,.047],"423332",7,4);
  }
}

const greens=new Set(["kelp","fern","lotus","java-moss","anubias","rotala","hairgrass","ludwigia","clover"]);
const models=new Map<string,Mesh>();
export function aquariumMesh(id:string):Mesh {
  const previous=models.get(id);
  if(previous) return previous;
  const mesh:Mesh=[];
  if(greens.has(id)) plant(mesh,id);
  else if (id==="nerite"||id==="mystery") snail(mesh,id==="mystery");
  else if (id==="sand-clam"||id==="pearl-clam") clam(mesh,id==="pearl-clam");
  else if(id==="cherry-shrimp") shrimp(mesh);
  else if(id==="eggs") {
    egg(mesh,[-.22,.22,.10],[.19,.28,.19],"f6ba65",12,7);
    egg(mesh,[.22,.22,0],[.19,.28,.19],"f8d181",12,7);
    egg(mesh,[-.23,.28,.25],[.063,.071,.05],"b97d42",7,4);
    egg(mesh,[.22,.30,.16],[.062,.071,.05],"c9924e",7,4);
  } else if(id==="cave") {
    for(let i=0;i<7;i++) {
      const t=i*Math.PI/6;
      const x=Math.cos(t)*.82,y=.18+Math.sin(t)*.58;
      egg(mesh,[x,y,.22],[.39,.34,.46],["628990","74968f","547585"][i%3],8,5,t*.5);
    }
    egg(mesh,[0,.29,-.32],[.69,.35,.28],"274954",9,5);
  } else if(id==="castle") {
    box(mesh,[0,.26,0],[.61,.26,.42],"ada0c6");
    box(mesh,[0,.23,.43],[.15,.23,.035],"494165");
    for(const x of [-.57,.57]) {
      lathe(mesh,[[0,.26],[.61,.26],[.67,.30]],x>0?"aaa0c9":"a69bc4",[x,0,0],10);
      lathe(mesh,[[.65,.34],[1.04,.03]],"bb6282",[x,0,0],10);
    }
    for(const x of [-.24,0,.24]) box(mesh,[x,.54,0],[.075,.09,.37],"b4acce");
  } else if(id==="filter") {
    box(mesh,[0,.49,0],[.41,.50,.28],"537884");
    box(mesh,[0,.86,0],[.46,.11,.31],"789ca0");
    for(let i=0;i<5;i++) box(mesh,[0,.24+i*.11,.285],[.26,.024,.025],"254a54");
    pipe(mesh,[-.31,.72,0],[-.68,.72,.03],.12,.11,"446570");
    pipe(mesh,[.16,.93,-.12],[.16,1.49,-.12],.078,.078,"4b7880");
    egg(mesh,[.29,.85,.30],[.043,.047,.034],"8be0bc",7,4);
  } else if(id==="bubblepot"||id==="urn") {
    lathe(mesh,[[0,.38],[.16,.59],[.42,.61],[.7,.38],[.83,.31],[.90,.38]],id==="urn"?"a56855":"b2836a");
    lathe(mesh,[[.87,.36],[.89,.29],[.82,.28]],"755243");
    if(id==="urn") for(const side of [-1,1]) {
      pipe(mesh,[side*.37,.72,0],[side*.62,.62,0],.069,.069,"b67f5a");
      pipe(mesh,[side*.62,.62,0],[side*.51,.36,0],.069,.055,"b67f5a");
    }
  } else if(id==="airstone"||id==="stone") {
    egg(mesh,[0,.23,0],[.71,.32,.51],["7a9396","96a9a5","657f84"],9,5,.2);
    if(id==="stone") {
      egg(mesh,[-.51,.18,.11],[.34,.22,.31],"97aaa6",7,4,.4);
      egg(mesh,[.44,.16,.23],[.32,.18,.25],"618082",8,4);
    }
  } else if(id==="coral") {
    pipe(mesh,[0,0,0],[.08,.74,0],.17,.11,"d57675");
    for(const [a,b] of [[[-.01,.37,0],[-.56,.97,.15]],[[.03,.59,.02],[.45,1.21,.03]],[[.08,.66,0],[.02,1.33,-.21]],[[.15,.68,.04],[.30,.92,.45]],[[-.27,.70,.01],[-.51,.88,-.37]]] as [Vec,Vec][]) {
      pipe(mesh,a,b,.11,.068,"e48c81");
      egg(mesh,b,[.070,.085,.070],"ea9e91",7,4);
    }
  } else if(id==="found-shell") {
    clam(mesh,false);
    for(const face of mesh) face.paint=paint(face.moving?"e28fa1":"b6637c");
  } else if(id==="found-stone"||id==="found-amber") {
    egg(mesh,[0,.27,0],[.63,.29,.48],id==="found-stone"?["408e8d","61b6b1","8acebb"]:["c57d3a","e3a65d","f3ce89"],9,6,.3);
  } else if(id==="shell") {
    for(let i=0;i<10;i++) egg(mesh,[.37-i*.079,.22+i*.037,-i*.03],
      [.28-i*.018,.28-i*.016,.28-i*.018],["ded1ce","bbb2c0","eee0da"],9,5,.25);
  } else if(id==="treasure") {
    lathe(mesh,[[.04,.012],[.51,.65],[.71,.51],[.75,.35]],"56c7d8",[0,0,0],7);
  }
  models.set(id,mesh);
  return mesh;
}

export function drawAquariumMesh(context:CanvasRenderingContext2D, mesh:Mesh, yaw:number, tilt:number, sway:number, gesture=0) {
  const width=context.canvas.width, height=context.canvas.height;
  context.clearRect(0,0,width,height);
  const cy=Math.cos(yaw), sy=Math.sin(yaw), ct=Math.cos(tilt), st=Math.sin(tilt);
  const scale=width*.38;
  const projected: {x:number;y:number;z:number}[][]=[];
  const shades:string[]=[];
  const cache=new Map<Vec,[number,number,number]>();
  for(const {corners,paint,moving} of mesh) {
    const turned=corners.map(v=>{
      const saved=cache.get(v);
      if(saved) return saved;
      const [x,y,z]=v;
      const lift=moving==="shell" ? Math.max(0,z+.72)*gesture*.32 : moving==="leg" ? Math.max(0,.31-y)*gesture*.13 : 0;
      const bent=x+sway*y*y*.30+(moving==="leg"?gesture*Math.max(0,.32-y)*.35:0);
      const high=y+lift;
      const x2=bent*cy+z*sy, z2=z*cy-bent*sy;
      const moved:[number,number,number]=[x2,high*ct-z2*st,high*st+z2*ct];
      cache.set(v,moved);
      return moved;
    });
    const normal=unit(cross(sub(turned[1],turned[0]),sub(turned[2],turned[0])));
    const direct=Math.abs(normal[0]*-.38+normal[1]*.62+normal[2]*.49);
    const light=.59+.41*direct;
    shades.push(`rgb(${paint.map(channel=>Math.min(255,Math.round(channel*light+17))).join(",")})`);
    projected.push(turned.map(([x,y,z])=>{
      const perspective=4.7/(4.7-z);
      return {x:width*.5+x*scale*perspective,y:height*.85-y*scale*perspective,z};
    }));
  }
  const order=projected.map((points,i)=>({i,depth:points.reduce((total,p)=>total+p.z,0)/points.length})).sort((a,b)=>a.depth-b.depth);
  context.lineWidth=.55;
  for(const {i} of order) {
    const points=projected[i];
    context.beginPath();
    context.moveTo(points[0].x,points[0].y);
    for(let j=1;j<points.length;j++) context.lineTo(points[j].x,points[j].y);
    context.closePath();
    context.fillStyle=shades[i];
    context.strokeStyle=shades[i];
    context.stroke();
    context.fill();
  }
}
