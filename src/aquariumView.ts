export const tankPerspective = 1700;

const VIEW_KEY = "be-vui-go-chu-aq-view";
const DEFAULT_ANGLE = -12;
function storedAngles(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(VIEW_KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch { return {}; }
}
export function savedViewAngle(tankId: string) {
  const angle = storedAngles()[tankId];
  if (typeof angle !== "number" || !Number.isFinite(angle)) return DEFAULT_ANGLE;
  return Math.max(-30, Math.min(30, angle));
}
export function saveViewAngle(tankId: string, angle: number) {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ ...storedAngles(), [tankId]: Math.max(-30, Math.min(30, Math.round(angle))) }));
  } catch {}
}

export function unprojectWater(screenX:number, screenY:number, width:number, height:number, degrees:number) {
  const turn=degrees*Math.PI/180;
  const dx=screenX-width/2;
  const x=dx/(Math.cos(turn)-dx*Math.sin(turn)/tankPerspective);
  const y=(screenY-height/2)*(1+x*Math.sin(turn)/tankPerspective);
  return {x:x+width/2,y:y+height/2};
}

export function aquariumPointer(element:HTMLElement, clientX:number, clientY:number, degrees:number) {
  const view=element.closest<HTMLElement>(".aq-view");
  const frame=element.closest<HTMLElement>(".aq-frame");
  if(!view||!frame) return {x:50,y:50};
  const bounds=view.getBoundingClientRect();
  const point=unprojectWater(clientX-bounds.left,clientY-bounds.top,view.clientWidth,view.clientHeight,degrees);
  return {x:(point.x-frame.clientLeft)*100/frame.clientWidth,y:(point.y-frame.clientTop)*100/frame.clientHeight};
}
