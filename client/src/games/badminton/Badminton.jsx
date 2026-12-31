import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./badminton.css";

const SIZE = 600, NET = 300, LEFT = 60, RIGHT = 540, TOP = 30, BOTTOM = 570, KEY = "playverse-badminton";
const loadLevel = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 1;
  } catch {
    return 1;
  }
};
// Standard scoring: 21 points, win by 2, and 30 is the most
const wonGame = (a, b) => (a >= 21 && a - b >= 2) || a === 30;
const between = (v, low, high) => Math.max(low, Math.min(high, v));
const random = (low, high) => low + Math.random() * (high - low);
// flight time, arc height
const SHOTS = { lob: [1.6, 190], drive: [1.15, 110], smash: [0.7, 20] };

function Badminton() {
  const canvas = useRef(null);
  const play = useRef(() => {});
  const [level, setLevel] = useState(loadLevel);
  const [match, setMatch] = useState(0);
  const [view, setView] = useState({ you: 0, cpu: 0, games: [0, 0], text: "Press a shot to serve", over: false });

  useEffect(() => {
    const el = canvas.current;
    const c = el.getContext("2d");
    const speed = 170 + level * 24;
    const miss = Math.max(0.03, 0.28 - level * 0.028);
    const s = { points: [0, 0], games: [0, 0], server: 0, p: [{ x: 300, y: 450 }, { x: 300, y: 150 }], swing: [0, 0], shot: "drive", ball: null, over: false, wait: 0 };
    let text = "Press a shot to serve";
    let frame;
    let last = 0;
    const show = () => setView({ you: s.points[0], cpu: s.points[1], games: [...s.games], text, over: s.over });

    function launch(by, kind, tx, ty) {
      const [time, arc] = SHOTS[kind];
      const from = s.ball ?? { x: s.p[by].x, y: s.p[by].y, z: 40 };
      s.ball = { by, t: 0, time, arc, x0: from.x, y0: from.y, z0: Math.max(30, from.z), tx, ty, x: from.x, y: from.y, z: from.z, miss: Math.random() < miss };
      s.swing[by] = 0.2;
    }

    function point(winner, why) {
      s.ball = null;
      s.server = winner;
      s.points[winner] += 1;
      s.wait = 0.8;
      text = `${why} ${winner ? "Computer" : "Your"} point!`;
      if (wonGame(s.points[winner], s.points[1 - winner])) {
        s.games[winner] += 1;
        text = `${winner ? "Computer wins" : "You win"} this game!`;
        if (s.games[winner] === 2) {
          s.over = true;
          text = winner ? "Computer wins the match" : "🏆 You win the match!";
          try {
            if (!winner) localStorage.setItem(KEY, level + 1);
          } catch {
            // Saving can be blocked
          }
        } else s.points = [0, 0];
      }
      show();
    }

    // Your shot: remembered for a moment, so you can press a little early
    play.current = (kind) => {
      if (s.over || s.wait > 0) return;
      s.shot = kind;
      s.swing[0] = 0.4;
      if (!s.ball && s.server === 0) {
        launch(0, kind === "smash" ? "drive" : kind, random(130, 470), random(70, 220));
        text = "Rally!";
        show();
      }
    };

    const canReach = (i, b) => Math.hypot(b.x - s.p[i].x, b.y - s.p[i].y) < 85 && b.z < 150;

    function step(dt) {
      s.wait -= dt;
      s.swing = s.swing.map((v) => v - dt);
      const [me, cpu] = s.p;
      if (!s.ball) {
        if (!s.over && s.server === 1 && s.wait <= 0) {
          launch(1, "drive", random(130, 470), random(380, 520));
          text = "Rally!";
          show();
        }
        return;
      }
      const b = s.ball;
      b.t += dt;
      const k = Math.min(1, b.t / b.time);
      const oldY = b.y;
      b.x = b.x0 + (b.tx - b.x0) * k;
      b.y = b.y0 + (b.ty - b.y0) * k;
      b.z = b.z0 * (1 - k) + b.arc * 4 * k * (1 - k);
      if ((oldY - NET) * (b.y - NET) < 0 && b.z < 40) return point(1 - b.by, "Net!");

      // The computer runs to where the shuttle will land
      const goal = b.by === 0 ? { x: b.tx, y: between(b.ty, 50, 260) } : { x: 300, y: 150 };
      const dx = goal.x - cpu.x, dy = goal.y - cpu.y, far = Math.hypot(dx, dy);
      if (far > 1) {
        const move = Math.min(far, speed * dt);
        cpu.x += (dx / far) * move;
        cpu.y += (dy / far) * move;
      }

      if (b.by === 1 && k > 0.35 && s.swing[0] > 0 && canReach(0, b)) {
        // Aim away from the computer
        const tx = cpu.x > 300 ? random(80, 230) : random(370, 520);
        if (s.shot === "lob") launch(0, "lob", tx, random(45, 110));
        else if (s.shot === "smash" && b.z > 45) launch(0, "smash", tx, random(150, 250));
        else launch(0, "drive", tx, random(80, 250));
        return;
      }
      if (b.by === 0 && !b.miss && k > 0.6 && canReach(1, b)) {
        const clever = Math.random() < level * 0.09;
        const tx = clever ? (me.x > 300 ? random(80, 200) : random(400, 520)) : random(130, 470);
        const kind = b.z > 80 && Math.random() < level * 0.05 ? "smash" : Math.random() < 0.3 ? "lob" : "drive";
        launch(1, kind, tx, random(350, 540));
        return;
      }
      if (k === 1) {
        const out = b.x < LEFT || b.x > RIGHT || b.y < TOP || b.y > BOTTOM;
        point(out ? 1 - b.by : b.y > NET ? 1 : 0, out ? "Out!" : "Landed!");
      }
    }

    function circle(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }

    function player(p, shirt, swing, up) {
      circle(p.x + 6, p.y + 10, 30, "#0003");
      const angle = (up ? -0.7 : 0.7) - (swing > 0 ? (up ? 1 : -1) * 1.2 : 0);
      const hx = p.x + Math.cos(angle) * 58, hy = p.y + Math.sin(angle) * 58;
      c.strokeStyle = "#1f2937";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(p.x + 16, p.y);
      c.lineTo(hx, hy);
      c.stroke();
      c.strokeStyle = "#fde047";
      c.beginPath();
      c.ellipse(hx, hy, 18, 14, angle, 0, Math.PI * 2);
      c.stroke();
      circle(p.x - 22, p.y, 10, "#f4c59f");
      circle(p.x + 22, p.y, 10, "#f4c59f");
      circle(p.x, p.y, 25, shirt);
      circle(p.x, p.y, 16, "#4a2a1d");
      circle(p.x, p.y + (up ? -7 : 7), 5, "#fde047");
    }

    function draw() {
      c.fillStyle = "#0f766e";
      c.fillRect(0, 0, SIZE, SIZE);
      c.fillStyle = "#16a34a";
      c.fillRect(LEFT, TOP, RIGHT - LEFT, BOTTOM - TOP);
      c.strokeStyle = "#fff";
      c.lineWidth = 4;
      c.strokeRect(LEFT, TOP, RIGHT - LEFT, BOTTOM - TOP);
      c.beginPath();
      [[LEFT, 210, RIGHT, 210], [LEFT, 390, RIGHT, 390], [300, TOP, 300, 210], [300, 390, 300, BOTTOM]].forEach(([a, b2, d, e]) => {
        c.moveTo(a, b2);
        c.lineTo(d, e);
      });
      c.stroke();
      const b = s.ball;
      // A yellow circle shows where the shuttle is coming down
      if (b && b.by === 1) {
        c.strokeStyle = "#fde047";
        c.beginPath();
        c.arc(b.tx, b.ty, 26, 0, Math.PI * 2);
        c.stroke();
      }
      player(s.p[1], "#f97316", s.swing[1], false);
      player(s.p[0], b && b.by === 1 && canReach(0, b) ? "#facc15" : "#ec4899", s.swing[0], true);
      c.fillStyle = "#f8fafc";
      c.fillRect(LEFT - 20, NET - 5, RIGHT - LEFT + 40, 10);
      circle(LEFT - 20, NET, 10, "#1f2937");
      circle(RIGHT + 20, NET, 10, "#1f2937");
      const at = b ?? { ...s.p[s.server], z: 30 };
      circle(at.x, at.y, 8, "#0004");
      circle(at.x, at.y - at.z * 0.6, 10 + at.z / 18, "#fff");
      circle(at.x, at.y - at.z * 0.6, 5, "#f59e0b");
    }

    function loop(time) {
      const dt = Math.min(0.033, (time - (last || time)) / 1000);
      last = time;
      step(dt);
      draw();
      frame = requestAnimationFrame(loop);
    }

    // Your player moves the moment your finger moves
    const move = (dx, dy) => {
      s.p[0].x = between(s.p[0].x + dx, 45, 555);
      s.p[0].y = between(s.p[0].y + dy, 335, 570);
    };
    let finger = null;
    const down = (e) => {
      el.setPointerCapture(e.pointerId);
      finger = { x: e.clientX, y: e.clientY, travelled: 0 };
    };
    const drag = (e) => {
      if (!finger) return;
      const zoom = (SIZE / el.clientWidth) * 1.5;
      move((e.clientX - finger.x) * zoom, (e.clientY - finger.y) * zoom);
      finger.travelled += Math.hypot(e.clientX - finger.x, e.clientY - finger.y);
      finger.x = e.clientX;
      finger.y = e.clientY;
    };
    const up = () => {
      if (finger && finger.travelled < 10) play.current("drive");
      finger = null;
    };
    const keys = (e) => {
      const steps = { ArrowLeft: [-45, 0], ArrowRight: [45, 0], ArrowUp: [0, -45], ArrowDown: [0, 45] };
      const shot = { " ": "drive", a: "lob", d: "smash" }[e.key];
      if (steps[e.key]) move(...steps[e.key]);
      if (shot) play.current(shot);
      if (steps[e.key] || shot) e.preventDefault();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    window.addEventListener("keydown", keys);
    show();
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", keys);
    };
  }, [level, match]);

  return (
    <main className="shuttle">
      <header>
        <Link to="/">Home</Link>
        <b>Level {level}</b>
        <span>Games {view.games[0]} - {view.games[1]}</span>
      </header>
      <div className="score">
        <span>You</span>
        <strong>{view.you} : {view.cpu}</strong>
        <span>Computer</span>
      </div>
      <p role="status">{view.text}</p>
      <canvas ref={canvas} width={SIZE} height={SIZE} aria-label="Badminton court. Drag to move your player." />
      {view.over ? (
        <div className="shots">
          <button type="button" onClick={() => { setLevel(loadLevel()); setMatch(match + 1); }}>Play next match</button>
        </div>
      ) : (
        <div className="shots">
          {[["lob", "⤴️ Lob"], ["drive", "🏸 Hit"], ["smash", "💥 Smash"]].map(([kind, label]) => (
            <button key={kind} type="button" className={kind} onPointerDown={() => play.current(kind)}>{label}</button>
          ))}
        </div>
      )}
      <p><small>Drag on the court to move. Press a shot when your player turns yellow.</small></p>
    </main>
  );
}

export default Badminton;