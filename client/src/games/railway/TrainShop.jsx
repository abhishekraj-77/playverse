import { useState } from "react";
import { Link } from "react-router-dom";
import RailGame from "./RailGame";
import { Loco, Coach } from "./Train";
import { loadTrain } from "./train-data";

const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899"];
const chip = { minWidth: 48, minHeight: 48, borderRadius: 24, border: "4px solid #fff", cursor: "pointer", font: "inherit", fontWeight: "bold" };
const row = { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10, margin: "8px 0 20px" };

// Step 1: build and connect the train. Step 2: lay the track.
function TrainShop() {
  const [train, setTrain] = useState(loadTrain);
  const [ready, setReady] = useState(false);
  const [coupled, setCoupled] = useState(0); // coaches joined to the engine

  function change(part) {
    const next = { ...train, ...part };
    setCoupled(0); // a changed train must be connected again
    setTrain(next);
    try {
      localStorage.setItem("playverse-train", JSON.stringify(next));
    } catch {
      // The game still works if saving is blocked
    }
  }

  if (ready) {
    return (
      <>
        <RailGame />
        <p style={{ textAlign: "center" }}>
          <button type="button" style={{ ...chip, padding: "0 20px" }} onClick={() => { setReady(false); setCoupled(0); }}>Change my train</button>
        </p>
      </>
    );
  }

  const width = 180 + train.coaches * 110;
  const connected = coupled === train.coaches;
  return (
    <main style={{ minHeight: "100dvh", padding: 16, textAlign: "center", background: "linear-gradient(#38bdf8, #bae6fd 55%, #4ade80 55%)" }}>
      <Link to="/" style={{ float: "left", fontWeight: "bold" }}>Home</Link>
      <h1 style={{ clear: "both" }}>Build your train</h1>
      <svg viewBox={`${70 - width} -50 ${width} 100`} style={{ width: "100%", maxWidth: 560, height: 150 }} role="img" aria-label="Your train">
        <path d={`M${70 - width} 34H70`} stroke="#78350f" strokeWidth="6" />
        {Array.from({ length: train.coaches }, (_, i) => {
          const joined = i < coupled;
          // A coach that is not joined yet waits further back
          const x = -(i + 1) * 84 - (joined ? 0 : 22 * (i - coupled + 1));
          return (
            <g key={i} onClick={() => i === coupled && setCoupled(coupled + 1)}
              style={{ transform: `translateX(${x}px)`, transition: "transform 0.5s ease-in", cursor: "pointer" }}>
              <Coach color={train.coach} />
              {joined && <circle cx="42" cy="0" r="7" fill="#fbbf24" stroke="#1f2937" strokeWidth="3" />}
              {i === coupled && <rect x="-42" y="-30" width="84" height="60" rx="12" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="10 7" />}
            </g>
          );
        })}
        <Loco color={train.engine} />
      </svg>
      <p role="status" style={{ fontWeight: "bold", fontSize: "1.2rem", margin: "0 0 8px" }}>
        {connected ? "✅ Train connected!" : `Connect your train: ${coupled} of ${train.coaches} coaches joined`}
      </p>
      {!connected && (
        <button type="button" style={{ ...chip, padding: "0 24px", background: "#fde047", marginBottom: 16 }}
          onClick={() => setCoupled(coupled + 1)}>🔗 Join the next coach</button>
      )}

      {[["engine", "Engine colour"], ["coach", "Coach colour"]].map(([key, label]) => (
        <section key={key}>
          <strong>{label}</strong>
          <div style={row}>
            {COLORS.map((color) => (
              <button key={color} type="button" aria-label={`${label} ${color}`} aria-pressed={train[key] === color}
                style={{ ...chip, background: color, outline: train[key] === color ? "4px solid #35205c" : "none" }}
                onClick={() => change({ [key]: color })} />
            ))}
          </div>
        </section>
      ))}
      <strong>How many coaches?</strong>
      <div style={row}>
        {[1, 2, 3].map((n) => (
          <button key={n} type="button" style={{ ...chip, background: train.coaches === n ? "#fde047" : "#fff" }}
            onClick={() => change({ coaches: n })}>{n}</button>
        ))}
      </div>
      <button type="button" style={{ ...chip, padding: "0 32px", minHeight: 64, background: "#16a34a", color: "#fff", fontSize: "1.2rem", opacity: connected ? 1 : 0.4 }}
        disabled={!connected} onClick={() => setReady(true)}>Now lay the track ➜</button>
    </main>
  );
}

export default TrainShop;