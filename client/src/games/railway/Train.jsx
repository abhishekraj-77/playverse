import { useEffect, useRef } from "react";
import { loadTrain } from "./train-data";

export function Loco({ color }) {
  return (
    <g stroke="#1f2937" strokeWidth="3">
      <rect x="-44" y="-27" width="36" height="54" rx="8" fill={color} />
      <rect x="-37" y="-18" width="19" height="36" rx="4" fill="#bae6fd" />
      <rect x="-12" y="-22" width="54" height="44" rx="18" fill={color} />
      <path d="M4-22v44M22-22v44" stroke="#fbbf24" strokeWidth="6" />
      <circle cx="30" cy="0" r="11" fill="#1f2937" />
      <path d="M42-18l15 18-15 18z" fill="#fbbf24" />
    </g>
  );
}

export function Coach({ color }) {
  return (
    <g stroke="#1f2937" strokeWidth="3">
      <rect x="-37" y="-25" width="74" height="50" rx="10" fill={color} />
      <path d="M-27-13h14v26h-14zM-7-13h14v26H-7zM13-13h14v26H13z" fill="#fef9c3" />
      <path d="M37 0h9" strokeWidth="7" />
    </g>
  );
}

// The engine is moved by the game. Each coach follows the path the engine has taken.
export function Engine() {
  const root = useRef(null);
  const cars = useRef([]);
  const train = loadTrain();

  useEffect(() => {
    const trail = [];
    let frame;
    function follow() {
      const text = root.current.parentNode.getAttribute("transform");
      const [x, y, angle = 0] = text.match(/-?[\d.]+/g).map(Number);
      const last = trail[0];
      if (!last) {
        // Before starting, the coaches wait in a straight line behind the engine
        for (let d = 0; d <= 420; d += 6) trail.push({ x: x - d, y, angle: 0 });
      } else if (Math.hypot(x - last.x, y - last.y) > 1) trail.unshift({ x, y, angle });
      let travelled = 0;
      let car = 0;
      let previous = { x, y };
      for (const point of trail) {
        travelled += Math.hypot(point.x - previous.x, point.y - previous.y);
        previous = point;
        if (car < cars.current.length && travelled >= (car + 1) * 108) {
          cars.current[car]?.setAttribute("transform",
            `scale(0.74) rotate(${-angle}) translate(${point.x - x} ${point.y - y}) rotate(${point.angle}) scale(1.35)`);
          car += 1;
        }
      }
      if (trail.length > 300) trail.length = 300;
      frame = requestAnimationFrame(follow);
    }
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <g ref={root} transform="scale(1.35)" style={{ pointerEvents: "none" }}>
      {Array.from({ length: train.coaches }, (_, i) => (
        <g key={i} ref={(node) => (cars.current[i] = node)}><Coach color={train.coach} /></g>
      ))}
      <Loco color={train.engine} />
    </g>
  );
}