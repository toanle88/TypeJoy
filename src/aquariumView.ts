export const tankPerspective = 1700;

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
