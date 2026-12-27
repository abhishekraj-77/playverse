import { DOLLS } from "../../data/dolls";
import "./DollPicker.css";

function DollPicker({ selectedId, onPick }) {
  return (
    <section className="doll-picker" aria-label="Choose your doll">
      {DOLLS.map((doll) => (
        <button
          key={doll.id}
          type="button"
          aria-pressed={doll.id === selectedId}
          onClick={() => onPick(doll.id)}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill={doll.skin} />
            <g fill={doll.eyes}>
              <circle cx="14" cy="18" r="3" />
              <circle cx="26" cy="18" r="3" />
            </g>
            <path d="M14 27Q20 32 26 27" stroke="#b4485f" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
          <span>{doll.name}</span>
        </button>
      ))}
    </section>
  );
}

export default DollPicker;