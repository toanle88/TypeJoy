import { useEffect, useRef, type RefObject } from "react";
import type { Bite } from "./aquariumData";
import { moveFeeding, type Feeding } from "./aquariumFeeding";

export function AquariumFood({feeding, eat, onSettled}: {
  feeding: RefObject<Feeding>; eat: (bites: Bite[], now: number) => void; onSettled: (now: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = canvas.current;
    const context = layer?.getContext("2d");
    if (!layer || !context) return;
    let width = 1;
    let height = 1;
    let frame = 0;
    let active = false;
    const measure = () => {
      width = layer.clientWidth || 1;
      height = layer.clientHeight || 1;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      layer.width = Math.round(width * ratio);
      layer.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(layer);

    function animate() {
      if (feeding.current.pellets.length || active) {
        const now = Date.now();
        const {bites, visible} = moveFeeding(feeding.current, now, width, height);
        active = feeding.current.pellets.length > 0;
        context!.clearRect(0, 0, width, height);
        for (const point of visible) {
          context!.beginPath();
          context!.arc(point.x * width / 100, point.y * height / 100, 3.1, 0, Math.PI * 2);
          context!.fillStyle = "#a45d28";
          context!.strokeStyle = "#ffe0a1";
          context!.lineWidth = 1.45;
          context!.fill();
          context!.stroke();
        }
        if (bites.length) eat(bites, now);
        if (!active) onSettled(now);
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [feeding, eat, onSettled]);

  return <canvas ref={canvas} className="aq-food" aria-hidden="true"/>;
}
