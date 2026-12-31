import { useEffect, useRef } from "react";
import { W, H, NET, COURT, limit, reach } from "./engine";

function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function player(c, p, shirt, swing, up) {
  circle(c, p.x + 8, p.y + 14, 34, "#0003");
  const angle = (up ? -0.7 : 0.7) - (swing > 0 ? (up ? 1 : -1) * swing * 7 : 0);
  const hx = p.x + Math.cos(angle) * 68, hy = p.y + Math.sin(angle) * 68;
  c.lineWidth = 6;
  c.strokeStyle = "#1f2937";
  c.beginPath();
  c.moveTo(p.x + 18, p.y);
  c.lineTo(hx, hy);
  c.stroke();
  c.strokeStyle = "#fde047";
  c.beginPath();
  c.ellipse(hx, hy, 22, 17, angle, 0, Math.PI * 2);
  c.stroke();
  circle(c, p.x - 27, p.y, 12, "#f4c59f");
  circle(c, p.x + 27, p.y, 12, "#f4c59f");
  circle(c, p.x, p.y, 30, shirt);
  circle(c, p.x, p.y, 19, "#4a2a1d");
  circle(c, p.x, p.y + (up ? -8 : 8), 6, "#fde047");
}

function paint(c, s, side) {
  // Player 2 sees the court turned round, so everyone plays from the bottom
  const view = (p) => (side ? { ...p, x: W - p.x, y: H - p.y } : p);
  c.fillStyle = "#0f766e";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#16a34a";
  c.fillRect(COURT.left, COURT.top, 500, 800);
  c.strokeStyle = "#fff";
  c.lineWidth = 4;
  c.strokeRect(COURT.left, COURT.top, 500, 800);
  c.beginPath();
  [[50, 300, 550, 300], [50, 600, 550, 600], [300, 50, 300, 300], [300, 600, 300, 850]].forEach(([a, b, d, e]) => {
    c.moveTo(a, b);
    c.lineTo(d, e);
  });
  c.stroke();
  const b = s.ball;
  if (b && b.by !== side) {
    const spot = view({ x: b.tx, y: b.ty });
    c.strokeStyle = "#fde047";
    c.beginPath();
    c.arc(spot.x, spot.y, 32, 0, Math.PI * 2);
    c.stroke();
  }
  player(c, view(s.p[1 - side]), "#f97316", s.swing[1 - side], false);
  player(c, view(s.p[side]), reach(s, side) ? "#facc15" : "#ec4899", s.swing[side], true);
  c.fillStyle = "#f8fafc";
  c.fillRect(20, NET - 6, 560, 12);
  circle(c, 20, NET, 12, "#1f2937");
  circle(c, 580, NET, 12, "#1f2937");
  const at = view(b ?? { ...s.p[s.server], z: 40 });
  circle(c, at.x, at.y, 10, "#0004");
  circle(c, at.x, at.y - at.z * 0.6, 12 + at.z / 16, "#fff");
  circle(c, at.x, at.y - at.z * 0.6, 6, "#f59e0b");
}

// Draws the court and reads the finger: drag to move, tap to hit, double tap to smash
function Court({ side = 0, update, onTap, onMove }) {
  const canvas = useRef(null);
  const handlers = useRef({});
  useEffect(() => {
    handlers.current = { update, onTap, onMove };
  });

  useEffect(() => {
    const el = canvas.current;
    const c = el.getContext("2d");
    let frame, last = 0, finger = null, lastTap = 0, state = null;

    function loop(time) {
      const dt = Math.min(0.033, (time - (last || time)) / 1000);
      last = time;
      state = handlers.current.update(dt);
      if (state) paint(c, state, side);
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);

    function move(dx, dy) {
      if (!state) return;
      const sign = side ? -1 : 1;
      const p = state.p[side];
      handlers.current.onMove(limit(side, p.x + dx * sign, p.y + dy * sign));
    }
    const down = (e) => {
      el.setPointerCapture(e.pointerId);
      finger = { x: e.clientX, y: e.clientY, far: 0 };
      // React on touch down, not on release, so there is no delay
      const now = e.timeStamp;
      const double = now - lastTap < 300;
      lastTap = double ? 0 : now;
      handlers.current.onTap(double);
    };
    const drag = (e) => {
      if (!finger) return;
      const zoom = (W / el.clientWidth) * 1.4;
      const dx = e.clientX - finger.x, dy = e.clientY - finger.y;
      finger.far += Math.hypot(dx, dy);
      if (finger.far > 6) lastTap = 0; // a drag is not half of a double tap
      move(dx * zoom, dy * zoom);
      finger.x = e.clientX;
      finger.y = e.clientY;
    };
    const up = () => (finger = null);
    const keys = (e) => {
      const steps = { ArrowLeft: [-50, 0], ArrowRight: [50, 0], ArrowUp: [0, -50], ArrowDown: [0, 50] };
      if (steps[e.key]) move(...steps[e.key]);
      else if (e.key === " " || e.key === "Enter") handlers.current.onTap(e.key === "Enter");
      else return;
      e.preventDefault();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    window.addEventListener("keydown", keys);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", keys);
    };
  }, [side]);

  return <canvas ref={canvas} width={W} height={H} aria-label="Badminton court. Drag to move, tap to hit, double tap to smash." />;
}

export default Court;