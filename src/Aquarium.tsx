import { tapGlass, type PlaySignals, type TankTap } from "./aquariumPlay";
import { AquariumSchool, detailedFishLimit } from "./AquariumSchool";
import { AquariumAnimal, TankModel } from "./AquariumLife";
import { aquariumPointer, savedViewAngle, saveViewAngle, tankPerspective } from "./aquariumView";
import { AquariumFood } from "./AquariumFood";
import { algaeSites, algaeVisible, currentStrength, debrisVisible, groundPosition, sandSurface, sandDivisions, sandFinds, sandX, sedimentPoint, touchedSpots } from "./aquariumHabitat";
import { redirectPellets, scatterPellets, type Feeding } from "./aquariumFeeding";
import { aquariumLight, clockLabel, defaultLightSchedule, validSchedule } from "./aquariumLight";
import { AquariumFish, type SwimEnvironment } from "./AquariumFish";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Brush, Droplets, Fish, Hand, Lightbulb, Maximize2, Moon, Move, Pencil, Plus, Shell, Shovel, Sun, Sparkles, Trash2, Waves, Wheat, Filter, X } from "lucide-react";
import {
  act, scenes, species, ornaments, settle, DAY, hungerLimit, fishLifespan, fishHunger,
  fishName, fishShape, hasAerator, isPlant, waterLabel, salePrice,
  algaeAmounts, aquariumCave, aquariumDecorations, canNest, clutchSize, decorationPosition, juvenileScale,
  sedimentAmounts, maxServings, pelletsPerServing, tankCapacity, tankInvertebrates, invertebrateSpecies, batchSizes,
  MAX_TANKS, nextTankCost, addTankEntry, removeTankEntry, renameTankEntry, isEmptyTank,
  type Sale, type SaleKind, type Ornament, type Action, type Bite, type TankEntry,
} from "./aquariumData";
import { updateProfile, type Profile } from "./model";
import { Modal, StarIcon } from "./ui";
import "./aquarium.css";

type Point = { x: number; y: number };
const aquariumTools = [
  { id:"feed", label:"Rắc hạt", hint:"Chạm hoặc kéo ngang trên mặt nước để rắc hạt.", Icon:Wheat },
  { id:"vacuum", label:"Hút cặn", hint:"Kéo ống hút qua những chấm nâu trên nền cát.", Icon:Sparkles },
  { id:"wipe", label:"Lau kính", hint:"Kéo miếng lau qua những mảng rêu xanh trên kính.", Icon:Brush },
  { id:"tap", label:"Gõ kính", hint:"Gõ nhẹ vào kính để xem cá ở gần phản ứng.", Icon:Hand },
  { id:"sand", label:"Đào cát", hint:"Kéo xẻng trên nền cát. Đào ở chỗ lấp lánh để tìm đồ trang trí.", Icon:Shovel },
  { id:"layout", label:"Sắp xếp bể", hint:"Kéo cây, đá hoặc hang đến chỗ mới trên nền cát. Bé cũng có thể dùng phím mũi tên.", Icon:Move },
] as const;
type Tool = typeof aquariumTools[number]["id"];

function FishArt({ id, still = false }: { id: string; still?: boolean }) {
  const fish = species.find(f => f.id === id) || species[0];
  const shade = useId();
  return <svg viewBox="0 0 110 70" aria-hidden="true">
    <defs><radialGradient id={shade} cx="38%" cy="24%" r="88%">
      <stop stopColor="#fff" stopOpacity=".44"/><stop offset=".5" stopColor={fish.color} stopOpacity="0"/><stop offset="1" stopColor="#142844" stopOpacity=".52"/>
    </radialGradient></defs>
    <g className="aq-body">
    <g><path className="aq-tail" fill={fish.accent} stroke="#294c6055" d={id === "betta" ? "M42 32Q4 -3 6 24Q-1 40 7 55Q18 64 43 40Z" : id === "guppy" ? "M42 30Q10 2 4 18Q14 35 5 54Q16 66 43 42Z" : "M39 34Q19 28 8 17Q3 35 9 53Q24 46 39 38Z"}/>
    <path fill={fish.accent} d="M40 26Q42 6 64 6L71 25M45 46Q52 66 65 61L70 44"/></g>
    <ellipse cx="60" cy="35" rx="34" ry={id === "angel" ? 24 : id === "cory" ? 20 : 18} fill={fish.color}/>
    <g>{id === "clown" || id === "angel" ? <g fill={fish.accent}><path d="M43 19Q51 34 41 50L47 52Q59 34 50 18Z"/><path d="M65 17Q72 24 68 33L73 31Q77 24 72 18Z"/></g> :
    <path d="M31 34Q48 24 66 33Q50 31 39 40Z" fill={fish.accent}/>}</g>
    <ellipse cx="60" cy="35" rx="34" ry={id === "angel" ? 24 : id === "cory" ? 20 : 18} fill={'url(#'+shade+')'}/>
    <g><path className="aq-fin" fill={fish.accent} d="M65 36Q49 37 49 48Q61 49 65 36Z"/></g>
    <g className="aq-eye">{still ? <path d="M77 28l7 7m0-7-7 7" stroke="#344755" strokeWidth="2" strokeLinecap="round"/> : <><circle cx="80" cy="31" r="5.4" fill="#fff"/><circle cx="81" cy="31" r="3.4" fill="#243948"/><circle cx="82" cy="30" r="1" fill="#fff"/></>}</g>
    <g>{id === "cory" ? <path d="M86 42Q92 46 97 44M85 45Q90 50 96 49" fill="none" stroke="#58404e" strokeWidth="1.4"/> : <path d="M84 41Q89 44 92 39" fill="none" stroke="#58404e" strokeWidth="1.8"/>}</g>
    </g>
  </svg>;
}
function Decoration({item, live=false, angle=0, current=0}: {item:Ornament; live?:boolean; angle?:number; current?:number}) {
  return <span className={`aq-prop ${isPlant(item) ? "aq-prop-plant" : ""}`}>
    <TankModel id={item.id} angle={angle} current={current} motion={live && isPlant(item) ? "plant" : "still"}/>
    {item.kind==="pump" && (live?[0,1,2,3,4,5,6]:[0,1,2]).map(n=><i key={n}
      className={live?"aq-air rising":"aq-air"}
      style={{left:(40+n%3*6)+"%",bottom:(live?47:53+n*13)+"%",animationDelay:(-n*.53)+"s"}}/>)}
  </span>;
}

function PlacedDecoration({item, position, fontSize, filterOn, arranging, angle, sand, onMove}: {
  item: Ornament; position: Point; fontSize?: string; filterOn: boolean; arranging: boolean; angle: number; sand?:number[]; onMove: (position: Point) => void;
}) {
  const [preview, setPreview] = useState<Point|null>(null);
  const drag = useRef<{pointerId:number; start:Point; origin:Point}|null>(null);
  const place = preview ?? position;
  const lean = filterOn ? currentStrength({x:place.x, y:53}) : 0;
  const style = {left:place.x+"%", top:place.y+"%", fontSize};
  const art = <>
    <span className="aq-ornament-shadow" aria-hidden="true"/>
    <span className="aq-ornament-art">
      <Decoration item={item} angle={angle} current={lean} live/>
    </span>
  </>;
  if (!arranging) return <span className="aq-ornament" role="img" aria-label={item.name} style={style}>{art}</span>;

  function move(event: PointerEvent<HTMLButtonElement>) {
    const down = drag.current;
    if (!down || down.pointerId !== event.pointerId) return;
    const point=aquariumPointer(event.currentTarget,event.clientX,event.clientY,angle);
    return groundPosition({x:down.origin.x+point.x-down.start.x,y:down.origin.y+point.y-down.start.y},sand);
  }
  return <button type="button" className="aq-ornament aq-move-decor" style={style} aria-label={`Di chuyển ${item.name}`}
    onPointerDown={event=>{
      if (!event.isPrimary || event.button !== 0) return;
      const start=aquariumPointer(event.currentTarget,event.clientX,event.clientY,angle);
      drag.current = {pointerId:event.pointerId,start,origin:position};
      setPreview(position);
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event=>{const moved=move(event); if(moved) setPreview(moved);}}
    onPointerUp={event=>{
      const moved=move(event);
      drag.current=null;
      setPreview(null);
      if (moved && Math.hypot(moved.x - position.x,moved.y - position.y) > .25) onMove(moved);
    }}
    onLostPointerCapture={()=>{drag.current=null;setPreview(null);}}
    onKeyDown={event=>{
      const step = {ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[event.key];
      if (!step) return;
      event.preventDefault();
      onMove(groundPosition({x:position.x+step[0],y:position.y+step[1]},sand));
    }}>{art}</button>;
}

function Reef({angle,sand}:{angle:number; sand?:number[]}) {
  const contour = Array.from({length:101}, (_, i) => `${i * 9} ${sandSurface(i,sand) * 3}`).join(" L");
  return <>
  <svg className="aq-reef" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#286e83" opacity=".33" d="M0 236Q84 181 190 218T370 206T590 224T780 193T900 200V300H0Z"/>
    <path fill="#14566d" opacity=".19" d="M0 230Q103 208 172 239T376 224T577 239T778 214T900 219V300H0Z"/>
    <path fill="#edcc9c" d={`M${contour} V300 H0Z`}/>
    <path fill="#dcb38a" opacity=".74" d="M0 281Q160 256 325 282T648 274T900 276V300H0Z"/>
    {Array.from({length:39},(_,i)=>{
      const x = 12 + i * 107 % 875;
      return <ellipse key={i} cx={x} cy={sandSurface(x / 9,sand) * 3 + 3 + i * 11 % 30}
        rx={1 + (i % 7) * .6} ry={.4 + (i % 4) * .65} fill={i % 3 ? "#bd9474" : "#fff0c7"} opacity=".66"/>;
    })}
  </svg>
  {[5,16,80,93].map((x,i)=><span key={x} className="aq-back-plant" aria-hidden="true"
    style={{left:x+"%",top:(sandSurface(x,sand)+.7)+"%",width:(i%2?15:19)+"%"}}>
    <TankModel id={i%2?"kelp":"rotala"} angle={angle}/>
  </span>)}
  </>;
}
export function Aquarium({p}:{p:Profile}) {
  const tanks=p.tanks;
  const active=tanks.find(entry=>entry.id===p.activeTankId) ?? tanks[0];
  const [now,setNow]=useState(Date.now);
  const [msg,setMsg]=useState("");
  const [renaming,setRenaming]=useState(false);
  const [nameDraft,setNameDraft]=useState(active.name);
  const [confirmDelete,setConfirmDelete]=useState(false);
  const profileId=p.id;
  useEffect(()=>{
    const tick=()=>setNow(Date.now());
    const timer=window.setInterval(tick,15000);
    window.addEventListener("focus",tick);
    return ()=>{clearInterval(timer); window.removeEventListener("focus",tick);};
  },[]);
  // Settle every tank once on open so background tanks catch up (hunger, deaths,
  // hatching) and their counts in the switcher are honest. tanks is the
  // opening list; this intentionally runs only when the profile changes.
  useEffect(()=>{
    const at=Date.now();
    let changed=false;
    const settled=tanks.map(entry=>{
      const settledTank=settle(entry.tank,at);
      const beforeBodies=entry.tank.version===2?entry.tank.bodies.length:-1;
      const beforeServings=entry.tank.version===2?(entry.tank.servings?.length ?? 0):-1;
      const beforeClutch=entry.tank.version===2?entry.tank.clutch:undefined;
      if(entry.tank.version!==2 || settledTank.bodies.length!==beforeBodies
        || settledTank.servings?.length!==beforeServings || settledTank.clutch!==beforeClutch) changed=true;
      return {...entry,tank:settledTank};
    });
    if(!changed) return;
    updateProfile(profileId, profile=>({...profile,
      tanks:profile.tanks.map(entry=>settled.find(item=>item.id===entry.id) ?? entry)}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[profileId]);
  const summaries=tanks.map(entry=>{
    const settledTank=settle(entry.tank,now);
    return {entry, fish:settledTank.fish.length,
      hungry:settledTank.fish.filter(fish=>fishHunger(fish,now)!=="fed").length,
      bodies:settledTank.bodies.length, empty:isEmptyTank(settledTank)};
  });
  const cost=nextTankCost(tanks.length);
  const atCap=tanks.length>=MAX_TANKS;
  const activeSummary=summaries.find(item=>item.entry.id===active.id);
  const deletable=tanks.length>1 && !!activeSummary?.empty;
  function selectTank(entry:TankEntry) {
    if(entry.id===active.id) return;
    setRenaming(false);
    setNameDraft(entry.name);
    setMsg("");
    setConfirmDelete(false);
    updateProfile(p.id, profile=>({...profile,activeTankId:entry.id}));
  }
  function createTank() {
    let createdName="";
    let ok=false;
    updateProfile(p.id, profile=>{
      const added=addTankEntry(profile.tanks,profile.stars);
      if(!added) return profile;
      ok=true;
      createdName=added.entry.name;
      return {...profile,stars:added.stars,tanks:added.tanks,activeTankId:added.entry.id};
    });
    setRenaming(false);
    setMsg(ok?`Đã thêm ${createdName}! Bé có thể đổi tên bể.`:"Bé xem lại số sao và số bể nhé.");
  }
  function saveName(event: FormEvent) {
    event.preventDefault();
    let ok=false;
    updateProfile(p.id, profile=>{
      const next=renameTankEntry(profile.tanks,active.id,nameDraft);
      if(!next) return profile;
      ok=true;
      return {...profile,tanks:next};
    });
    if(ok) { setRenaming(false); setMsg(`Đã đổi tên bể thành “${nameDraft.trim()}”.`); }
  }
  function deleteTank() {
    let ok=false;
    updateProfile(p.id, profile=>{
      const next=removeTankEntry(profile.tanks,active.id);
      if(!next) return profile;
      ok=true;
      return {...profile,tanks:next,activeTankId:next[0].id};
    });
    setConfirmDelete(false);
    setRenaming(false);
    setMsg(ok?"Đã xóa bể trống.":"Chưa xóa được bể này.");
  }
  return <div className="aquarium">
    <div className="aq-tank-switcher">
      <div className="aq-tank-tabs" role="group" aria-label="Danh sách bể cá">
        {summaries.map(({entry,fish,hungry,bodies})=>{
          const label=`${entry.name}: ${fish} con cá${hungry?`, ${hungry} con đang đói`:""}${bodies?`, ${bodies} con cá đã chết`:""}`;
          return <button key={entry.id} type="button" className={entry.id===active.id?"aq-tank-tab active":"aq-tank-tab"}
            aria-pressed={entry.id===active.id} aria-label={label} onClick={()=>selectTank(entry)}>
            <strong>{entry.name}</strong>
            <small>{fish} cá{hungry?` · ${hungry} đói`:""}{bodies?` · ${bodies} chết`:""}</small>
          </button>;
        })}
      </div>
      <div className="aq-tank-actions">
        <button type="button" className="button outline" disabled={atCap || p.stars<cost} onClick={createTank}>
          <Plus size={18}/>{atCap?`Đã đủ ${MAX_TANKS} bể`:`Thêm bể · ${cost} sao`} ({tanks.length}/{MAX_TANKS})
        </button>
        {renaming ? <form className="aq-rename" onSubmit={saveName}>
          <input aria-label="Tên bể mới" value={nameDraft} maxLength={40} autoFocus
            onChange={event=>setNameDraft(event.target.value)}/>
          <button type="submit" className="button primary">Lưu tên</button>
          <button type="button" className="button outline" onClick={()=>setRenaming(false)}>Hủy</button>
        </form> : <button type="button" className="button outline" onClick={()=>{setNameDraft(active.name);setRenaming(true);}}>
          <Pencil size={16}/>Đổi tên
        </button>}
        {deletable && <button type="button" className="button outline aq-danger" onClick={()=>setConfirmDelete(true)}>
          <Trash2 size={16}/>Xóa bể trống
        </button>}
      </div>
      {msg && <p role="status" className="aq-msg">{msg}</p>}
    </div>
    <TankView key={active.id} p={p} entry={active}/>
    {confirmDelete && <Modal title={`Xóa “${active.name}”?`} onClose={()=>setConfirmDelete(false)}>
      <p>Bể này đang trống (không có cá). Đồ trang trí trong bể sẽ bị xóa cùng và không được hoàn sao.</p>
      <div className="flex" style={{gap:10,flexWrap:"wrap"}}>
        <button type="button" className="button outline" onClick={()=>setConfirmDelete(false)}>Không xóa</button>
        <button type="button" className="button primary" onClick={deleteTank}>Xóa bể trống</button>
      </div>
    </Modal>}
  </div>;
}

function TankView({p,entry}:{p:Profile;entry:TankEntry}) {
  const [now,setNow]=useState(Date.now);
  const [angle,setAngle]=useState(()=>savedViewAngle(entry.id));
  const [selectedKey, setSelectedKey] = useState<number | null>(null);
  const [observing,setObserving]=useState(false);
  const [theatre,setTheatre]=useState(false);
  const [exitVisible,setExitVisible]=useState(true);
  const stageRef=useRef<HTMLDivElement>(null);
  const exitTimer=useRef<number|undefined>(undefined);
  function wakeExitButton() {
    setExitVisible(true);
    window.clearTimeout(exitTimer.current);
    exitTimer.current=window.setTimeout(()=>setExitVisible(false),4000);
  }
  async function enterObserving() {
    setObserving(true);
    setTheatre(false);
    wakeExitButton();
    const stage=stageRef.current;
    if (document.fullscreenEnabled && stage?.requestFullscreen) {
      try { await stage.requestFullscreen(); return; }
      catch { setTheatre(true); return; }
    }
    setTheatre(true);
  }
  function exitObserving() {
    window.clearTimeout(exitTimer.current);
    if (document.fullscreenElement) void document.exitFullscreen().catch(()=>{});
    setObserving(false);
    setTheatre(false);
  }
  useEffect(()=>{
    if (!observing || theatre) return;
    const onChange=()=>{ if (!document.fullscreenElement) setObserving(false); };
    document.addEventListener("fullscreenchange",onChange);
    return ()=>document.removeEventListener("fullscreenchange",onChange);
  },[observing,theatre]);
  useEffect(()=>{
    if (!observing || !theatre) return;
    const onKey= (event:KeyboardEvent)=>{ if (event.key === "Escape") exitObserving(); };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  },[observing,theatre]);
  useEffect(()=>{
    if (!theatre) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=previous;};
  },[theatre]);
  useEffect(()=>{
    if (!observing) return;
    return ()=>{
      window.clearTimeout(exitTimer.current);
      if (document.fullscreenElement) void document.exitFullscreen().catch(()=>{});
    };
  },[observing]);
  const angleRef=useRef(angle);
  angleRef.current=angle;
  useEffect(()=>{
    const timer=window.setTimeout(()=>saveViewAngle(entry.id,angle),400);
    return ()=>window.clearTimeout(timer);
  },[angle,entry.id]);
  useEffect(()=>()=>saveViewAngle(entry.id,angleRef.current),[entry.id]);
  const saved=entry.tank;
  const tank=settle(saved,now);
  const incubating = !!tank.clutch;
  useEffect(()=>{
    const tick=()=>setNow(Date.now());
    const timer=window.setInterval(tick,incubating ? 1000 : 15000);
    window.addEventListener("focus",tick);
    return ()=>{clearInterval(timer); window.removeEventListener("focus",tick);};
  },[incubating]);
  useEffect(()=>{
    if (saved.version === 2 && tank.bodies.length === saved.bodies.length &&
      tank.servings?.length === saved.servings?.length && tank.clutch === saved.clutch) return;
    updateProfile(p.id, profile => ({
      ...profile,
      tanks: profile.tanks.map(item => item.id === entry.id ? { ...item, tank: settle(item.tank, Date.now()) } : item),
    }));
  }, [saved, tank.bodies.length, tank.servings?.length, tank.clutch, p.id, entry.id]);
  const hungry = tank.fish.filter(fish => fishHunger(fish, now) !== "fed").length;
  const selected = tank.fish.find(fish => fish.key === selectedKey);
  const selectedBody = tank.bodies.find(fish => fish.key === selectedKey);
  const plants = Object.keys(tank.plants).length;
  const oxygen = Math.round(tank.oxygen);
  const residents = tankInvertebrates(tank);
  const crowded = tank.fish.length > detailedFishLimit;
  const [fishListOpen,setFishListOpen]=useState(false);
  const [batch,setBatch]=useState(1);
  const [bodyPage,setBodyPage]=useState(0);
  const bodyPageSize = 24;
  const visibleBodyPage = Math.min(bodyPage, Math.max(0, Math.ceil(tank.bodies.length / bodyPageSize) - 1));
  const visibleBodies = tank.bodies.slice(visibleBodyPage * bodyPageSize, (visibleBodyPage + 1) * bodyPageSize);
  const inventory:{action:Sale;name:string;count:number}[]=[];
  function stock(kind:SaleKind,id:string,name:string,count:number) {
    if(count>0) inventory.push({action:{type:"sell",kind,id},name,count});
  }
  species.forEach(f=>stock("fish",f.id,f.name,tank.fish.filter(fish=>fish.species===f.id).length));
  ornaments.filter(d=>!d.found).forEach(d=>stock("decor",d.id,d.name,Number(tank.decorations?.includes(d.id) || false)));
  invertebrateSpecies.forEach(animal => stock("invertebrate",animal.id,animal.name,Number(residents.includes(animal.id))));
  stock("clam","clam","Sò ngọc",Number(tank.clam));
  stock("food","food","Gói 10 phần ăn",Math.floor(tank.food/10));
  scenes.filter(s=>s.cost>0 && tank.scenes.includes(s.id)).forEach(s=>stock("scene",s.id,s.name,1));
  const scene=scenes.find(s=>s.id===tank.scene) || scenes[0];
  const [tab,setTab]=useState("fish");
  const [msg,setMsg]=useState("");
  const [tool,setTool]=useState<Tool>("feed");
  const [sandBuild,setSandBuild]=useState(false);
  const [ripples,setRipples]=useState<TankTap>();
  const schedule = tank.lightSchedule;
  const [startTime, setStartTime] = useState(() => clockLabel((schedule ?? defaultLightSchedule).start));
  const [endTime, setEndTime] = useState(() => clockLabel((schedule ?? defaultLightSchedule).end));
  const [scheduleError,setScheduleError] = useState("");
  const lit = aquariumLight(now, tank.lightOn, schedule);
  const dayLabel = !lit ? "Ban đêm" : lit < .95 ? "Chạng vạng" : "Ban ngày";
  const decorations = aquariumDecorations(tank);
  const cave = decorationPosition(tank, aquariumCave);
  const environment: SwimEnvironment = {
    light:lit,
    shelters:decorations.filter(item => isPlant(item) || item.kind === "cave" || item.id === "castle" || item.id === "urn").map(item => ({
      ...decorationPosition(tank,item), cave:!isPlant(item), radius:isPlant(item) ? 8 : 4,
    })),
  };
  const eligible = canNest(tank, now);
  const young = tank.fish.filter(fish => juvenileScale(fish, now) < 1).length;
  const freeSlots = tankCapacity - tank.fish.length - (tank.clutch ? clutchSize : 0);
  const purchaseCount = Math.min(batch, freeSlots);
  const secondsToHatch = tank.clutch ? Math.max(0, Math.ceil((tank.clutch.hatchesAt - now) / 1000)) : 0;
  const [brush,setBrush]=useState<Point|null>(null);
  const activeTool = aquariumTools.find(item => item.id === tool)!;
  const deposits = sedimentAmounts(tank);
  const algae = algaeAmounts(tank);
  const sedimentSites = deposits.map((_, index) => sedimentPoint(index,tank.sand));
  const sandSites = Array.from({length:sandDivisions},(_,index)=>({x:sandX(index),y:sandSurface(sandX(index),tank.sand)+3.2}));
  const hiddenFinds=sandFinds.filter(item=>!tank.decorations?.includes(item.id));
  const feeding = useRef<Feeding>({pellets: [], targets: new Map(), swimmers: new Map()});
  const signals = useRef<PlaySignals>({});
  useEffect(()=>{feeding.current.sand=tank.sand;},[tank.sand]);
  const gesture = useRef<{pointerId: number; path: Point[]; cleaned: Set<number>} | null>(null);
  const lastScatter = useRef(0);
  function apply(action:Action, message:string, actionTime = Date.now()) {
    let ok=false;
    updateProfile(p.id, profile=>{
      const current=profile.tanks.find(item=>item.id===entry.id);
      if(!current) return profile;
      const next=act(current.tank,profile.stars,action,actionTime);
      if(!next) return profile;
      ok=true;
      return {...profile,stars:next.stars,
        tanks:profile.tanks.map(item=>item.id===entry.id?{...item,tank:next.tank}:item)};
    });
    setNow(actionTime);
    setMsg(ok ? message : "Bé xem lại số sao và vật phẩm trong bể nhé.");
    return ok;
  }

  const profileId = p.id;
  const tankId = entry.id;
  const eat = useCallback((bites: Bite[], time: number) => {
    updateProfile(profileId, profile => {
      const current = profile.tanks.find(item => item.id === tankId);
      if (!current) return profile;
      const next = act(current.tank, profile.stars, {type:"eat", bites}, time);
      return next ? {...profile,
        tanks: profile.tanks.map(item => item.id === tankId ? {...item, tank: next.tank} : item)} : profile;
    });
    setNow(time);
  }, [profileId, tankId]);

  function feed(path: Point[]) {
    const time = Date.now();
    if (time - lastScatter.current < 350) return;
    if (!tank.fish.length) { setMsg("Bể đang trống. Bé có thể thả cá mới từ quầy Cá cảnh."); return; }
    if (!tank.food) { setMsg("Hết thức ăn rồi. Bé có thể mua thêm trong mục Chăm sóc."); setTab("care"); return; }
    if ((tank.servings?.length ?? 0) >= maxServings) { setMsg("Bé đợi cá ăn hết những hạt đang rơi nhé."); return; }
    const id = crypto.randomUUID();
    const pellets = scatterPellets(path, id, time, tank.filterOn);
    if (!apply({type:"scatter", id, landings:pellets.map(pellet => pellet.landing)}, `Bé đã rắc ${pelletsPerServing} hạt thức ăn!`, time)) return;
    lastScatter.current = time;
    feeding.current.pellets.push(...pellets);
  }

  function toggleFilter() {
    const time = Date.now();
    const next = redirectPellets(feeding.current.pellets, time, !tank.filterOn);
    if (apply({type:"filter", landings:next.landings},
      tank.filterOn ? "Đã tắt bộ lọc." : "Dòng nước đang cuốn hạt thức ăn và bọt khí sang bên.", time)) {
      feeding.current.pellets = next.pellets;
    }
  }

  function waterPoint(event: PointerEvent<HTMLButtonElement>): Point {
    const point=aquariumPointer(event.currentTarget,event.clientX,event.clientY,angle);
    return {x:Math.max(0,Math.min(100,point.x)),y:Math.max(0,Math.min(100,point.y))};
  }

  function selectTool(next: Tool) {
    setTool(next);
    setBrush(null);
    setRipples(undefined);
    gesture.current = null;
    setMsg("");
  }

  function knock(point:Point, width:number, height:number) {
    const time=performance.now(), previous=signals.current.tap;
    if(previous && time-previous.time<145) return;
    const result=tapGlass(point,time,previous,feeding.current,width/Math.max(1,height));
    signals.current.tap=result;
    if (crowded) {
      // Crowded fish have no clickable element, so select the nearest one.
      let nearest:number|undefined, nearestDistance=7;
      for (const [key, swimmer] of feeding.current.swimmers) {
        const d=Math.hypot((swimmer.motion.x-point.x)*width/Math.max(1,height), swimmer.motion.y-point.y);
        if (d < nearestDistance) { nearestDistance=d; nearest=key; }
      }
      if (nearest !== undefined) setSelectedKey(nearest);
    }
    setRipples(result);
    setMsg(!result.fish.size?"Mặt kính rung nhẹ.":result.repeated
      ?"Cá ở gần đang tìm chỗ trú.":"Cá ở gần đã bơi tản ra.");
  }

  function shapeSand(spots:number[]) {
    if(!spots.length) return;
    const found=hiddenFinds.find(item=>!sandBuild && spots.includes(item.index) && (tank.sand?.[item.index]??0)>=1.65);
    const name=found && ornaments.find(item=>item.id===found.id)?.name;
    apply({type:"sand",spots,build:sandBuild},name
      ? `Bé tìm thấy ${name.toLowerCase()}! Đồ mới đã được đặt vào bể.` : sandBuild
      ? "Bé đã vun cát lên." : "Bé đã đào cát xuống.");
  }

  function clean(from: Point, to: Point, bounds: {width:number; height:number}, cleaned: Set<number>) {
    if(tool==="sand") {
      const spots=touchedSpots(sandSites,from,to,bounds.width,bounds.height,32)
        .filter(index=>!cleaned.has(index) && (sandBuild ? (tank.sand?.[index]??0)>-5 : (tank.sand?.[index]??0)<6));
      spots.forEach(index=>cleaned.add(index));
      shapeSand(spots);
      return;
    }
    if (tool === "feed" || tool === "layout" || tool === "tap") return;
    const amounts = tool === "vacuum" ? deposits : algae;
    const threshold = tool === "vacuum" ? debrisVisible : algaeVisible;
    const sites = tool === "vacuum" ? sedimentSites : algaeSites;
    const spots = touchedSpots(sites, from, to, bounds.width, bounds.height, tool === "vacuum" ? 29 : 36)
      .filter(index => amounts[index] >= threshold && !cleaned.has(index));
    if (!spots.length) return;
    spots.forEach(index => cleaned.add(index));
    apply({type:tool, spots}, tool === "vacuum" ? "Cặn đã được hút lên." : "Mảng rêu đã được lau sạch.");
  }

  function useToolWithKeyboard() {
    if (tool === "feed") { feed([{x:50,y:40}]); return; }
    if (tool === "layout") return;
    if (tool === "tap") { knock({x:50,y:47},1,1); return; }
    if (tool === "sand") {
      const center=Math.floor(sandDivisions/2);
      const index=sandBuild ? (tank.sand?.findIndex(height=>height>0) ?? -1) : hiddenFinds[0]?.index ?? center;
      shapeSand([index<0?center:index]);
      return;
    }
    const spot = tool === "vacuum"
      ? deposits.findIndex(amount => amount >= debrisVisible)
      : algae.findIndex(amount => amount >= algaeVisible);
    if (spot < 0) { setMsg(tool === "vacuum" ? "Đáy bể đã sạch." : "Kính đã sạch."); return; }
    apply({type:tool, spots:[spot]}, tool === "vacuum" ? "Cặn đã được hút lên." : "Mảng rêu đã được lau sạch.");
  }

  function buy(label:string,price:number,action:Action,locked=false) {
    return <button className="button outline" disabled={locked || price>p.stars} onClick={()=>apply(action,label)}>{price>p.stars && !locked ? "Cần thêm "+(price-p.stars)+" sao" : price ? "Mua · "+price+" sao" : "Dùng bể này"}</button>;
  }
  return <>
    {!observing && <>
    <div className="page-heading"><h1>{entry.name}</h1><p>Chạm vào cá để xem tình trạng của cá.</p></div>
    <div className="aq-toolbar" role="group" aria-label="Dụng cụ bể cá">
      {aquariumTools.map(({id, label, Icon}) => <button key={id} type="button" className="button outline"
        aria-pressed={tool === id} onClick={() => selectTool(id)}><Icon size={18}/>{label}</button>)}
      <p id="aq-tool-hint">{tool==="sand" && sandBuild ? "Kéo xẻng trên nền để vun cát lên hoặc lấp hố." : activeTool.hint}</p>
      {tool==="sand" && <div className="aq-sand-tools" role="group" aria-label="Cách dùng xẻng">
        <button className="button outline" type="button" aria-pressed={!sandBuild} onClick={()=>setSandBuild(false)}>Đào xuống</button>
        <button className="button outline" type="button" aria-pressed={sandBuild} onClick={()=>setSandBuild(true)}>Vun lên</button>
      </div>}
    </div>
    <div className="aq-camera">
      <label htmlFor="aq-angle">Xoay góc nhìn bể</label>
      <input id="aq-angle" type="range" min="-30" max="30" value={angle}
        aria-valuetext={angle===0?"Chính diện":`${Math.abs(angle)} độ sang ${angle<0?"trái":"phải"}`}
        onChange={event=>setAngle(Number(event.target.value))}/>
      <button type="button" className="button outline" onClick={()=>setAngle(0)}>Chính diện</button>
      <button type="button" className="button outline" onClick={()=>void enterObserving()}><Maximize2 size={18}/>Ngắm bể</button>
    </div>
    </>}
    <div ref={stageRef} className={"aq-observe-stage"+(observing?" aq-observing":"")+(theatre?" aq-theatre":"")}
      onPointerMove={observing ? wakeExitButton : undefined} onPointerDown={observing ? wakeExitButton : undefined}>
    <div className="aq-perspective" style={{paddingBlock:`clamp(10px, ${Math.abs(angle)*.23}vw, 97px)`}}>
      <div className="aq-view" style={{perspective:tankPerspective}}>
        <div className="aq-glass-box" style={{transform:`rotateY(${angle}deg)`}}>
          <div className="aq-glass-back" aria-hidden="true"/>
          <div className="aq-glass-side aq-glass-left" aria-hidden="true"/>
          <div className="aq-glass-side aq-glass-right" aria-hidden="true"/>
          <div className="aq-glass-floor" aria-hidden="true"/>
    <div className={`aq-frame ${tank.filterOn ? "aq-has-flow" : ""} ${!observing && (tool === "vacuum" || tool === "wipe" || tool === "sand" || tool === "tap") ? "aq-cleaning" : ""} ${!observing && tool === "layout" ? "aq-arranging" : ""}`}
      style={{background:`linear-gradient(180deg,${scene.colors[0]} 0%,${scene.colors[1]} 47%,${scene.colors[2]} 100%)`}}>
      <div className="aq-rays" style={{opacity:.18+.82*lit}}/><Reef angle={angle} sand={tank.sand}/><div className="aq-surface" style={{opacity:.35+.65*lit}} aria-hidden="true"/>
      {[8,23,39,63,79,93].map((x,i)=><i key={x} className="aq-bubble" style={{left:x+"%",animationDelay:(-i*1.7)+"s"}}/>)}
      {decorations.map(item => <PlacedDecoration key={item.id + (!observing && tool === "layout" ? "-move" : "")}
        item={item} position={decorationPosition(tank,item)} filterOn={tank.filterOn} arranging={!observing && tool === "layout"} angle={angle} sand={tank.sand}
        fontSize={isPlant(item) ? `${1.45 + (tank.plants[item.id] ?? 0) * 1.4}em` : undefined}
        onMove={position=>apply({type:"moveDecor",id:item.id,position},`Đã đặt ${item.name} vào chỗ mới.`)}/>)}
      {!observing && tool==="sand" && !sandBuild && hiddenFinds.map(item=><i key={item.id} className="aq-buried" aria-hidden="true"
        style={{left:sandSites[item.index].x+"%",top:sandSites[item.index].y+"%"}}/>)}
      {residents.includes("cherry-shrimp") && [42,44,46,48,50,52].map((x,index)=><i key={x} className="aq-shrimp-trace" aria-hidden="true"
        style={{left:x+"%",top:(sandSurface(x,tank.sand)+4)+"%",animationDelay:`${index*2.1-3}s`}}/>)}
      {ripples && <i className="aq-tap-ring" key={ripples.time} aria-hidden="true"
        style={{left:ripples.point.x+"%",top:ripples.point.y+"%"}}/>}
      {tank.clutch && <div className="aq-clutch" role="img" aria-label="Hai trứng cá hề trong hang đá"
        style={{left:cave.x+"%",top:(cave.y - 2.2)+"%"}}><TankModel id="eggs" angle={angle}/></div>}
      {deposits.map((amount, i) => amount >= debrisVisible && <i className="aq-waste" key={i} aria-hidden="true"
        style={{left:sedimentSites[i].x+"%",top:sedimentSites[i].y+"%",scale:Math.min(2, .8+amount*.18)}}/>)}
      <div className={`aq-filter-flow ${tank.filterOn ? "running" : ""}`} aria-hidden="true">
        <span className="aq-filter-unit"><TankModel id="filter" angle={angle}/></span>
        {tank.filterOn && [0,1,2,3,4,5].map(i=><i key={i} style={{animationDelay:`${i * -.54}s`}}/>)}
      </div>
      {crowded ? <AquariumSchool fish={tank.fish} now={now} selected={selectedKey} light={lit} feeding={feeding} signals={signals} shelters={environment.shelters}/>
        : tank.fish.map((fish, index) => (
        <AquariumFish key={fish.key} fish={fish} now={now} index={index} feeding={feeding} environment={environment} signals={signals}
          selected={selectedKey === fish.key} onSelect={() => setSelectedKey(fish.key)}/>
      ))}
      {visibleBodies.map(fish => <button type="button" key={fish.key} className="aq-body-fish"
        aria-label={fishName(fish.species) + " đã chết"} aria-pressed={selectedKey === fish.key}
        style={{left: `${12 + (fish.key * 17) % 76}%`, top: `${15 + fish.key % 3 * 7}%`}}
        onClick={() => setSelectedKey(fish.key)}><FishArt id={fish.species} still/><span aria-hidden="true">×</span></button>)}
      <AquariumFood feeding={feeding} eat={eat} onSettled={setNow}/>
      <div className="aq-murk" style={{opacity: tank.cloudiness / 120}} aria-hidden="true" />
      <div className="aq-shade" style={{opacity:(1-lit)*.58}} aria-hidden="true" />
      {algae.map((amount,i) => amount >= algaeVisible && <span className="aq-algae" key={i} aria-hidden="true"
        style={{left:algaeSites[i].x+"%",top:algaeSites[i].y+"%",opacity:.23+amount*.47,scale:.68+amount*.64,
          rotate:`${i * 29}deg`}}/>)}
      {invertebrateSpecies.filter(animal => residents.includes(animal.id)).map(animal =>
        <AquariumAnimal key={animal.id} id={animal.id} label={animal.name} angle={angle} live/>)}
      <span className="aq-location"><Waves size={16}/>{scene.name}</span>
      <span className="aq-water-label"><Droplets size={17}/>{waterLabel(tank)}</span>
      <span className="aq-phase">{lit > 0 ? <Sun size={15}/> : <Moon size={15}/>} {dayLabel}</span>
      <button type="button" className="aq-water" disabled={tool === "layout"} tabIndex={observing ? -1 : undefined} aria-describedby="aq-tool-hint"
        aria-label={tool==="feed" ? "Rắc một phần thức ăn vào bể" : tool==="vacuum" ? "Hút từng chỗ cặn"
          : tool==="tap" ? "Gõ vào kính bể" : tool==="sand" ? sandBuild ? "Vun cát ở đáy" : "Đào ở nền cát" : "Lau từng mảng rêu"}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          const point = waterPoint(event);
          if(tool==="tap") {knock(point,event.currentTarget.clientWidth,event.currentTarget.clientHeight);return;}
          const drag = {pointerId:event.pointerId, path:[point], cleaned:new Set<number>()};
          gesture.current = drag;
          event.currentTarget.setPointerCapture(event.pointerId);
          if (tool !== "feed") {
            setBrush(point);
            clean(point, point, {width:event.currentTarget.clientWidth,height:event.currentTarget.clientHeight}, drag.cleaned);
          }
        }}
        onPointerMove={event => {
          const drag = gesture.current;
          if (drag?.pointerId !== event.pointerId) return;
          const point = waterPoint(event);
          const last = drag.path[drag.path.length - 1];
          if (tool !== "feed") {
            setBrush(point);
            clean(last, point, {width:event.currentTarget.clientWidth,height:event.currentTarget.clientHeight}, drag.cleaned);
            drag.path[0] = point;
          } else if (Math.hypot(point.x - last.x, point.y - last.y) >= 2) drag.path.push(point);
        }}
        onPointerUp={event => {
          const drag = gesture.current;
          if (drag?.pointerId !== event.pointerId) return;
          const point = waterPoint(event);
          gesture.current = null;
          setBrush(null);
          if (tool === "feed") feed([...drag.path, point]);
          else clean(drag.path[0], point, {width:event.currentTarget.clientWidth,height:event.currentTarget.clientHeight}, drag.cleaned);
        }}
        onLostPointerCapture={() => { gesture.current = null; setBrush(null); }}
        onClick={event => { if (!event.detail) useToolWithKeyboard(); }}
      />
      {brush && !observing && <span className="aq-brush" style={{left:brush.x+"%",top:brush.y+"%"}} aria-hidden="true">
        {tool === "vacuum" ? <Sparkles size={23}/> : tool==="sand" ? <Shovel size={23}/> : <Brush size={23}/>}
      </span>}
      {tank.clam && <button className="aq-clam" tabIndex={observing ? -1 : undefined} aria-label="Sò ngọc" onClick={()=>tank.feeds===3 ? apply({type:"pearl"},"Bé đã đổi ngọc lấy 2 phần thức ăn!") : setMsg("Cho cá ăn thêm "+(3-tank.feeds)+" lần để sò tạo ngọc.")}><TankModel id={tank.feeds===3?"pearl-clam":"sand-clam"} angle={angle} motion="shell"/></button>}
    </div>
        </div>
      </div>
    </div>
    {observing && <button type="button" className={"button outline aq-observe-exit"+(exitVisible?"":" aq-observe-exit-dim")} aria-label="Thoát chế độ ngắm bể" onClick={exitObserving}><X size={18}/>Thoát ngắm bể</button>}
    </div>
    {!observing && <>
    <div className="aq-tools"><span><Fish size={18}/> {tank.fish.length}/{tankCapacity}</span><span><Wheat size={18}/> {tank.food} phần ăn</span><span><StarIcon/> {p.stars} sao</span>{residents.length>0 && <span><Shell size={18}/> {residents.length} con ốc, sò, tép</span>}<button className="button primary" disabled={!tank.fish.length} onClick={()=>{selectTool("feed");feed([{x:50,y:40}]);}}>Rắc thức ăn</button></div>
    {crowded && <details className="aq-fish-detail" onToggle={event=>setFishListOpen(event.currentTarget.open)}>
      <summary>Xem từng con cá</summary>
      {fishListOpen && <label className="aq-pick-fish">Chọn cá trong bể
        <select value={selected ? selected.key : ""} onChange={event=>setSelectedKey(event.target.value === "" ? null : Number(event.target.value))}>
          <option value="">Chọn một con cá</option>
          {tank.fish.map(pet=><option key={pet.key} value={pet.key}>
            {juvenileScale(pet,now)<1 ? "Cá hề con" : fishName(pet.species)} #{pet.key+1}
          </option>)}
        </select>
      </label>}
    </details>}
    {selected && <div className="aq-fish-detail" role="status">
        <strong>{juvenileScale(selected,now)<1 ? "Cá hề con" : fishName(selected.species)} · Ngày {Math.max(1, Math.floor((now - selected.bornAt) / DAY) + 1)}/{fishLifespan / DAY}</strong>
        <p>{fishHunger(selected, now) === "fed" ? (fishShape(selected, now) > 1.18 ? "Bụng tròn vì ăn nhiều." : "Đang no.")
          : `Bụng gầy vì đói. Bé còn khoảng ${Math.max(1, Math.ceil((hungerLimit - now + selected.fedAt) / 3600000))} giờ để cho cá ăn.`}</p>
      </div>}
    {selectedBody && <div className="aq-fish-detail aq-body-row" role="status">
      <span><strong>{fishName(selectedBody.species)}</strong> đã chết vì {selectedBody.cause === "age" ? "tuổi già" : "đói quá lâu"}.</span>
      <button className="button outline" onClick={() => apply({type:"removeBody", key:selectedBody.key}, "Bé đã vớt cá ra để giữ nước sạch.")}>Vớt cá</button>
    </div>}
    <section className="aq-care-note" aria-labelledby="aq-care-title">
      <h2 id="aq-care-title">Chăm bể cá</h2>
      <div className="aq-readings">
        <div><strong>{waterLabel(tank)}</strong><meter aria-label="Độ trong của nước" min={0} max={100}
          low={45} high={78} optimum={100} value={100 - Math.round(tank.cloudiness)}/></div>
        <div><strong>Ôxy {oxygen}%</strong><meter aria-label="Ôxy trong bể" min={0} max={100}
          low={45} high={70} optimum={100} value={oxygen}/></div>
        <div><strong>{plants} cây thủy sinh</strong><span>{schedule ? `${dayLabel} · Theo lịch` : lit ? "Đèn đang sáng" : "Đèn đang tắt"}</span></div>
      </div>
      <div className="aq-care-actions">
        <button className="button outline" disabled={tank.cloudiness < .1 && oxygen >= 99}
          onClick={() => apply({type:"changeWater"}, "Bé đã thay 30% nước. Nước trong hơn và có thêm ôxy!")}>
          <Droplets size={18}/>Thay 30% nước</button>
        <button className="button outline" aria-pressed={tank.filterOn}
          onClick={toggleFilter}>
          <Filter size={18}/>Lọc nước · {tank.filterOn ? "Bật" : "Tắt"}</button>
        <button className="button outline" aria-pressed={lit > 0}
          onClick={() => apply({type:"light"}, lit ? "Đã tắt đèn bể." : "Đèn đã bật để cây lớn lên.")}>
          <Lightbulb size={18}/>{lit ? "Tắt đèn thủ công" : "Bật đèn thủ công"}</button>
      </div>
      <details className="aq-guide aq-light-settings">
        <summary>Lịch đèn ngày và đêm{schedule ? ` · ${clockLabel(schedule.start)}–${clockLabel(schedule.end)}` : ""}</summary>
        <p>Lịch chạy theo giờ trên thiết bị. Đèn sáng và dịu dần khi chuyển buổi. Nút đèn thủ công sẽ tắt lịch.</p>
        <form className="aq-light-form" onSubmit={event=>{
          event.preventDefault();
          const toMinutes = (value:string) => {
            const [hours,minutes] = value.split(":").map(Number);
            return hours * 60 + minutes;
          };
          const hours = {start:toMinutes(startTime),end:toMinutes(endTime)};
          if (!validSchedule(hours)) { setScheduleError("Chọn hai giờ khác nhau để bật và tắt đèn."); return; }
          setScheduleError("");
          apply({type:"schedule",hours},"Đã bật lịch đèn ngày và đêm.");
        }}>
          <label>Giờ bật đèn<input type="time" value={startTime} required onChange={event=>setStartTime(event.target.value)}/></label>
          <label>Giờ tắt đèn<input type="time" value={endTime} required onChange={event=>setEndTime(event.target.value)}/></label>
          <button className="button outline" type="submit">Dùng lịch đèn</button>
        </form>
        {scheduleError && <p role="alert">{scheduleError}</p>}
      </details>
      <section className="aq-nursery" aria-labelledby="aq-nursery-title">
        <h3 id="aq-nursery-title">Ổ cá hề</h3>
        {tank.clutch ? <p>Trong hang có {clutchSize} trứng. Còn khoảng <strong>{Math.floor(secondsToHatch/60)}:{String(secondsToHatch%60).padStart(2,"0")}</strong> nữa là nở.</p> : <>
          <p>{young ? `Có ${young} cá hề con trong bể. Bé có thể rắc vài hạt gần bụi rong để cá con ăn.`
            : "Hai cá hề cam trưởng thành đang no có thể làm ổ trong hang khi nước trong, đủ ôxy và bể còn hai chỗ."}</p>
          {!young && <button className="button outline" disabled={!eligible.pair || !eligible.water || !eligible.room}
            onClick={()=>apply({type:"nest"},"Hai trứng cá hề đã xuất hiện trong hang đá.")}>Cho cá hề làm ổ</button>}
          {!young && (!eligible.pair || !eligible.water || !eligible.room) && <ul className="aq-nursery-needs">
            {!eligible.pair && <li>Cần hai cá hề cam trưởng thành đang no.</li>}
            {!eligible.water && <li>Cần nước trong và ôxy từ 65%.</li>}
            {!eligible.room && <li>Cần chừa hai chỗ cho cá con.</li>}
          </ul>}
        </>}
      </section>
      <p>{hungry ? `${hungry} con cá đang đói. Bé rắc thức ăn gần cá đói nhé!`
        : !tank.fish.length ? "Bé có thể thả cá mới từ quầy Cá cảnh." : "Chỉ cá đớp được hạt mới no. Hạt còn lại sẽ chìm thành cặn."}</p>
      {oxygen < 55 && <p>Ôxy đang thấp. Bé có thể bật lọc nước, bật đèn cho cây hoặc đặt đồ sủi bọt.</p>}
      {tank.bodies.length > 0 && <div className="aq-body-list">
        <div className="aq-body-row"><strong>{tank.bodies.length} cá đã chết</strong>
          {tank.bodies.length>1 && <button className="button outline" onClick={()=>apply({type:"removeAllBodies"},"Bé đã vớt các con cá ra khỏi bể.")}>Vớt tất cả</button>}
        </div>
        {!!visibleBodyPage && <button className="button outline" onClick={()=>setBodyPage(visibleBodyPage-1)}>Xem nhóm trước</button>}
        {visibleBodies.map(fish => <div className={selectedBody?.key === fish.key ? "aq-body-row selected" : "aq-body-row"} key={fish.key}>
          <span>{fishName(fish.species)} · {fish.cause === "age" ? "tuổi già" : "đói quá lâu"}</span>
          <button className="button outline" onClick={() => apply({type:"removeBody", key:fish.key}, "Bé đã vớt cá ra để giữ nước sạch.")}>Vớt cá</button>
        </div>)}
        {(visibleBodyPage+1)*bodyPageSize<tank.bodies.length && <button className="button outline" onClick={()=>setBodyPage(visibleBodyPage+1)}>Xem nhóm tiếp</button>}
      </div>}
      <details className="aq-guide"><summary>Cách chăm bể</summary>
        <p>Cá bắt đầu đói sau 24 giờ và chết nếu 72 giờ chưa ăn, kể cả khi bé đóng trò chơi. Tuổi thọ của cá trong trò chơi là 30 ngày.</p>
        <p>Dùng ống hút trên nền cát và miếng lau trên kính. Bật lọc để tạo dòng chảy và làm trong nước, hoặc thay một phần nước để thấy ngay hiệu quả. Cây lớn dần dưới đèn và giúp tăng ôxy.
          {hasAerator(tank) ? " Đồ sủi bọt đang giúp tăng ôxy." : ""}</p>
      </details>
    </section>
    <div role="status" className="aq-msg">{msg}</div>
    <h2>Cửa hàng bể cá</h2>
    <div className="tab-strip shop-tabs">{[["fish","Cá cảnh"],["animals","Ốc, sò và tép"],["plants","Cây thủy sinh"],["care","Chăm sóc"],["decor","Trang trí"],["scenes","Bể cá"],["sell","Bán"]].map(([id,name])=><button key={id} aria-pressed={tab===id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{name}</button>)}</div>
    {tab==="fish" && <label className="aq-fish-batch">Số cá mỗi lần thả
      <select value={batch} onChange={event=>setBatch(Number(event.target.value))}>
        {batchSizes.map(size=><option value={size} key={size}>{size} con</option>)}
      </select>
    </label>}
    {tab==="sell" ? <div className="aq-inventory">
      {!inventory.length && <p>Bé chưa có cá hoặc vật phẩm để bán.</p>}
      {inventory.map(row=><article className="panel aq-sale" key={row.action.kind+row.action.id}>
        <div><strong>{row.name}</strong><small>Đang có: {row.count}</small></div>
        <button className="button outline" onClick={()=>apply(row.action,"Đã bán "+row.name+" và nhận "+salePrice(row.action)+" sao.")}>Bán 1 · {salePrice(row.action)} sao</button>
      </article>)}
    </div> : <div className="aq-shop">{tab==="fish" ? species.map(f=><article className="panel aq-card" key={f.id}><div className="aq-art"><FishArt id={f.id}/></div><h3>{f.name}</h3><p>{tank.fish.filter(fish=>fish.species===f.id).length} con trong bể</p>{freeSlots<=0 ? <span>{tank.clutch ? "Đã giữ chỗ cho cá con" : "Bể đã đầy"}</span> : <button className="button outline" disabled={purchaseCount*f.cost>p.stars}
      onClick={()=>apply({type:"fish",id:f.id,count:purchaseCount},`Đã thả ${purchaseCount} ${f.name.toLowerCase()} vào bể!`)}>
      {purchaseCount*f.cost>p.stars ? `Cần thêm ${purchaseCount*f.cost-p.stars} sao` : `Mua ${purchaseCount} · ${purchaseCount*f.cost} sao`}
    </button>}</article>) : tab==="animals" ? invertebrateSpecies.map(animal=><article className="panel aq-card" key={animal.id}>
      <div className="aq-art"><AquariumAnimal id={animal.id}/></div><h3>{animal.name}</h3><p>{animal.description}</p>
      {residents.includes(animal.id) ? <span className="chip green">Đang sống trong bể</span>
        : buy(`Đã thả ${animal.name.toLowerCase()} vào bể!`,animal.cost,{type:"invertebrate",id:animal.id})}
    </article>) : tab==="care" ? <>
      <article className="panel aq-card"><div className="aq-art">🥫</div><h3>Hộp thức ăn</h3><p>Thêm 10 phần để rắc cho cá.</p>{buy("Đã thêm 10 phần thức ăn.",5,{type:"food"})}</article>
      <article className="panel aq-card"><div className="aq-art"><TankModel id="pearl-clam"/></div><h3>Sò ngọc</h3><p>Sau 3 lần cho cá ăn, chạm vào sò để đổi ngọc lấy 2 phần ăn.</p>{tank.clam ? <span className="chip green"><Shell size={16}/>{tank.feeds===3?"Ngọc đã sẵn sàng":tank.feeds+"/3 lần cho ăn"}</span> : buy("Sò ngọc đã về bể!",20,{type:"clam"})}</article>
    </> : (tab==="decor" || tab==="plants") ? ornaments.filter(d=>isPlant(d) === (tab==="plants") && (!d.found || tank.decorations?.includes(d.id))).map(d=><article className="panel aq-card" key={d.id}>
      <div className="aq-art"><Decoration item={d}/></div><h3>{d.name}</h3>
      {isPlant(d) && <p>{tank.plants[d.id] === undefined ? "Lớn lên dưới đèn và giúp tăng ôxy."
        : tank.plants[d.id] >= 1 ? "Cây đã trưởng thành." : "Cây đang lớn."}</p>}
      {d.kind === "pump" && <p>Sủi bọt để tăng ôxy trong bể.</p>}
      {tank.decorations?.includes(d.id) ? <span className="chip green">Đã đặt trong bể</span> : buy("Đã đặt "+d.name+" vào bể!",d.cost,{type:"decor",id:d.id})}
    </article>) : scenes.map(s=><article className="panel aq-card" key={s.id}><div className="aq-art" style={{background:'linear-gradient(130deg,'+s.colors.join(",")+')'}}>{s.icon}</div><h3>{s.name}</h3>{tank.scene===s.id ? <span className="chip green">Đang sử dụng</span> : buy("Đã chuyển sang "+s.name+".",tank.scenes.includes(s.id)?0:s.cost,{type:"scene",id:s.id})}</article>)}</div>}
    </>}
  </>;
}
