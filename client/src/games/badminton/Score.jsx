import { words } from "./text";

function Score({ view, side, names }) {
  return (
    <div className="score">
      <div>{names[0]}<strong>{view.points[side]}</strong>Sets {view.sets[side]}</div>
      <p role="status">Set {Math.min(3, view.sets[0] + view.sets[1] + (view.winner === null ? 1 : 0))}<br />{words(view.message, side)}</p>
      <div>{names[1]}<strong>{view.points[1 - side]}</strong>Sets {view.sets[1 - side]}</div>
    </div>
  );
}

export default Score;