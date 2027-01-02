import { COLORS, SAFE, HOME, current, movable, square } from "./engine";

// The 52 squares of the track, clockwise from Red's start, on a 15 x 15 board
const TRACK = "1,6 2,6 3,6 4,6 5,6 6,5 6,4 6,3 6,2 6,1 6,0 7,0 8,0 8,1 8,2 8,3 8,4 8,5 9,6 10,6 11,6 12,6 13,6 14,6 14,7 14,8 13,8 12,8 11,8 10,8 9,8 8,9 8,10 8,11 8,12 8,13 8,14 7,14 6,14 6,13 6,12 6,11 6,10 6,9 5,8 4,8 3,8 2,8 1,8 0,8 0,7 0,6"
  .split(" ").map((cell) => cell.split(",").map(Number));
const YARDS = [[0, 0], [9, 0], [9, 9], [0, 9]];
// Turn a point a quarter turn clockwise, once for each colour
const turn = ([x, y], times) => (times ? turn([14 - y, x], times - 1) : [x, y]);

function place(color, progress, i) {
  const [yx, yy] = YARDS[color];
  if (progress < 0) return [yx + 1.5 + (i % 2) * 2, yy + 1.5 + Math.floor(i / 2) * 2];
  if (progress === HOME) {
    const [x, y] = turn([6, 7], color);
    return [x + ((i % 2) - 0.5) * 0.35, y + (Math.floor(i / 2) - 0.5) * 0.35];
  }
  return progress <= 50 ? TRACK[square(color, progress)] : turn([progress - 50, 7], color);
}

const star = (x, y) => <path transform={`translate(${x + 0.5} ${y + 0.5}) scale(0.035)`} d="M0-12L3-4 12-4 5 2 8 11 0 6-8 11-5 2-12-4-3-4z" fill="#94a3b8" />;

function Board({ game, canPlay, onMove }) {
  const choices = canPlay ? movable(game) : [];
  const count = {};

  return (
    <svg className="ludo-board" viewBox="0 0 15 15" role="img" aria-label="Ludo board">
      <rect width="15" height="15" fill="#fffaf0" />
      {YARDS.map(([x, y], color) => (
        <g key={color} opacity={game.players.includes(color) ? 1 : 0.35}>
          <rect x={x} y={y} width="6" height="6" fill={COLORS[color]} />
          <rect x={x + 0.7} y={y + 0.7} width="4.6" height="4.6" rx="0.8" fill="#fff" />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={x + 2 + (i % 2) * 2} cy={y + 2 + Math.floor(i / 2) * 2} r="0.7" fill={COLORS[color]} opacity="0.3" />)}
        </g>
      ))}
      {TRACK.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="1" height="1" fill={i % 13 === 0 ? COLORS[i / 13] : "#fff"} stroke="#475569" strokeWidth="0.035" />
          {SAFE.includes(i) && star(x, y)}
        </g>
      ))}
      {COLORS.map((fill, color) => (
        <g key={fill} fill={fill}>
          {[1, 2, 3, 4, 5].map((n) => {
            const [x, y] = turn([n, 7], color);
            return <rect key={n} x={x} y={y} width="1" height="1" stroke="#475569" strokeWidth="0.035" />;
          })}
          <path d="M6 6L7.5 7.5 6 9z" transform={`rotate(${color * 90} 7.5 7.5)`} />
        </g>
      ))}

      {game.players.flatMap((color) =>
        game.tokens[color].map((progress, i) => {
          let [x, y] = place(color, progress, i);
          // Tokens sharing a square sit slightly apart
          const key = `${x},${y}`;
          const shared = (count[key] = (count[key] ?? 0) + 1) - 1;
          x += shared * 0.18;
          y -= shared * 0.12;
          const ready = color === current(game) && choices.includes(i);
          return (
            <g key={`${color}-${i}`} className="ludo-token" style={{ transform: `translate(${x + 0.5}px, ${y + 0.5}px)` }}
              role={ready ? "button" : undefined} tabIndex={ready ? 0 : undefined}
              aria-label={ready ? `Move token ${i + 1}` : undefined}
              onClick={() => ready && onMove(i)} onKeyDown={(e) => ready && e.key === "Enter" && onMove(i)}>
              {ready && <circle className="ludo-glow" r="0.55" fill="none" stroke="#111" strokeWidth="0.09" strokeDasharray="0.25 0.15" />}
              <ellipse cy="0.28" rx="0.3" ry="0.12" fill="#0005" />
              <path d="M0 0.32C-0.12 0.05-0.36-0.05-0.36-0.3a0.36 0.36 0 1 1 0.72 0C0.36-0.05 0.12 0.05 0 0.32z" fill={COLORS[color]} stroke="#fff" strokeWidth="0.08" />
              <circle cy="-0.32" r="0.14" fill="#ffffffcc" />
            </g>
          );
        })
      )}
    </svg>
  );
}

export default Board;