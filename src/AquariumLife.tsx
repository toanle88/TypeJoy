import { useEffect, useRef } from "react";
import type { InvertebrateId } from "./aquariumData";
import { aquariumMesh, drawAquariumMesh } from "./aquariumMesh";

const ticks=new Set<(time:number)=>void>();
let frame=0;
function animate(time:number) {
  for(const tick of ticks) tick(time);
  frame=ticks.size?requestAnimationFrame(animate):0;
}

export function TankModel({id,angle=0,motion="still",current=0}:{
  id:string; angle?:number; motion?:"still"|"plant"|"snail"|"shrimp"|"shell"|"inspect"; current?:number;
}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const started=useRef<number|undefined>(undefined);
  useEffect(()=>{
    const element=canvas.current;
    const context=element?.getContext("2d");
    const model=aquariumMesh(id);
    if(!context||!element) return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=true, last=0;
    const tick=(time:number,force=false)=>{
      if(!force && (!visible||document.hidden||reduced.matches||time-last<79)) return;
      last=time;
      started.current??=time;
      const elapsed=reduced.matches?0:(time-started.current)/1000;
      let yaw=angle*Math.PI/180+.29;
      let tilt=.23, sway=0, gesture=0;
      if(motion==="inspect") {
        yaw+=elapsed*.58;
        tilt=.24+Math.sin(elapsed*.47)*.13;
        gesture=id==="cherry-shrimp"?Math.sin(elapsed*8):.5+.5*Math.sin(elapsed*2.1);
      } else if(motion==="snail"||motion==="shrimp") {
        const period=id==="nerite"?62:id==="mystery"?37:26;
        const cycle=(elapsed%period)/period;
        const turn=Math.max(0,Math.min(1,(cycle-.43)/.14)) - Math.max(0,Math.min(1,(cycle-.91)/.09));
        yaw+=Math.PI*turn+.51*Math.sin(elapsed*.60);
        tilt=id==="nerite"?.07:.24;
        if(motion==="shrimp") gesture=Math.sin(elapsed*7);
      } else if(motion==="shell") {
        yaw+=Math.sin(elapsed*.48)*.18;
        gesture=.4+.4*Math.sin(elapsed*.75);
      } else if(motion==="plant") {
        yaw+=Math.sin(elapsed*.76)*.14;
        sway=Math.sin(elapsed*1.16)*.23-current*.70;
      }
      drawAquariumMesh(context,model,yaw,tilt,sway,gesture);
    };
    tick(performance.now(),true);
    if(motion==="still") return;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
    observer.observe(element);
    ticks.add(tick);
    if(!frame) frame=requestAnimationFrame(animate);
    const refresh=()=>tick(performance.now(),true);
    reduced.addEventListener("change",refresh);
    return ()=>{
      observer.disconnect();
      reduced.removeEventListener("change",refresh);
      ticks.delete(tick);
      if(!ticks.size && frame) {cancelAnimationFrame(frame);frame=0;}
    };
  },[angle,current,id,motion]);
  return <canvas className="aq-mesh" ref={canvas} width={144} height={144} aria-hidden="true"/>;
}

export function AquariumAnimal({id,live=false,label,angle=0,onInspect}: {
  id:InvertebrateId; live?:boolean; label?:string; angle?:number; onInspect?:()=>void;
}) {
  const motion=id==="sand-clam"?"shell":id==="cherry-shrimp"?"shrimp":"snail";
  const className=`aq-animal aq-animal-${id} ${live ? "aq-animal-live" : ""}`;
  const model=<TankModel id={id} motion={live?motion:"still"} angle={angle}/>;
  return onInspect
    ? <button type="button" className={className} aria-label={`Ngắm cận cảnh ${label}`} onClick={onInspect}>{model}</button>
    : <span className={className} role={label?"img":undefined} aria-label={label} aria-hidden={label?undefined:true}>{model}</span>;
}
