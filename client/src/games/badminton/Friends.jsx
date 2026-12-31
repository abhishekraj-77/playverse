import { useEffect, useRef, useState } from "react";
import Court from "./Court";
import Score from "./Score";
import { summary } from "./text";
import { newMatch, step } from "./engine";

const SERVER = import.meta.env.VITE_SERVER_URL || "ws://localhost:3001";
const SEAT = "playverse-seat"; // remembers your room if the page reloads

const readSeat = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SEAT));
  } catch {
    return null;
  }
};

function Friends({ onMenu }) {
  const socket = useRef(null);
  const game = useRef(newMatch());
  const mine = useRef(null); // my own position, shown without waiting for the server
  const [status, setStatus] = useState("Connecting…");
  const [room, setRoom] = useState(null); // { code, side, players, ready, playing }
  const [view, setView] = useState(() => summary(newMatch()));
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const send = (data) => socket.current?.readyState === 1 && socket.current.send(JSON.stringify(data));

  useEffect(() => {
    let closed = false, retry, shown = "";
    function connect() {
      const ws = new WebSocket(SERVER);
      socket.current = ws;
      ws.onopen = () => {
        setStatus("Connected");
        const seat = readSeat();
        if (seat) ws.send(JSON.stringify({ type: "rejoin", ...seat }));
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "seat") sessionStorage.setItem(SEAT, JSON.stringify({ code: data.code, token: data.token }));
        if (data.type === "room") {
          setRoom(data);
          setError("");
        }
        if (data.type === "error") {
          setError(data.message);
          if (data.gone) {
            sessionStorage.removeItem(SEAT);
            setRoom(null);
          }
        }
        if (data.type === "state") {
          game.current = data.state;
          const text = JSON.stringify(summary(data.state));
          if (text !== shown) setView(summary(data.state));
          shown = text;
        }
      };
      ws.onclose = () => {
        if (closed) return;
        setStatus("Reconnecting… (the server can take a minute to wake)");
        retry = setTimeout(connect, 1500);
      };
    }
    connect();
    return () => {
      closed = true;
      clearTimeout(retry);
      socket.current.close();
    };
  }, []);

  function leave() {
    send({ type: "leave" });
    sessionStorage.removeItem(SEAT);
    onMenu();
  }

  // Between messages from the server, keep the shuttle moving smoothly
  function update(dt) {
    const s = game.current;
    if (room.players === 2 && s.ball && s.ball.k < 0.97) step(s, dt);
    if (mine.current) s.p[room.side] = mine.current;
    return s;
  }

  if (room?.playing) {
    return (
      <>
        <Score view={view} side={room.side} names={["You", "Friend"]} />
        <Court side={room.side} update={update}
          onTap={(double) => {
            game.current.swing[room.side] = 0.22;
            send({ type: "tap", smash: double });
          }}
          onMove={(p) => {
            mine.current = p;
            send({ type: "move", ...p });
          }} />
        {(room.players < 2 || status !== "Connected") && <p className="pause">{status !== "Connected" ? status : "Friend disconnected. Waiting…"}</p>}
        {view.winner !== null && (
          <div className="over">
            <h2>{view.winner === room.side ? "🏆 You win the match!" : "Your friend wins!"}</h2>
            <button type="button" onClick={() => send({ type: "ready" })}>
              {room.ready[room.side] ? "Waiting for friend…" : "Play Again"}
            </button>
            <button type="button" onClick={leave}>Return to Menu</button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="lobby">
      <p role="status">Server: {status}</p>
      {error && <p className="error">{error}</p>}
      {!room ? (
        <>
          <button type="button" disabled={status !== "Connected"} onClick={() => send({ type: "create" })}>Create Group</button>
          <h3>Join Group</h3>
          <input value={code} maxLength={4} placeholder="CODE" aria-label="Room code" autoCapitalize="characters"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} />
          <button type="button" disabled={status !== "Connected" || code.length !== 4} onClick={() => send({ type: "join", code })}>Join</button>
        </>
      ) : (
        <>
          <p>Room code</p>
          <strong className="code">{room.code}</strong>
          <button type="button" onClick={() => navigator.clipboard?.writeText(room.code)}>Copy code</button>
          <p>Player 1: ✅ {room.side === 0 ? "(you)" : ""}<br />Player 2: {room.players === 2 ? "✅" : "waiting…"} {room.side === 1 ? "(you)" : ""}</p>
          <div className="rules">
            <h3>Match Rules</h3>
            <p>Two players compete. No levels. At most three sets; the first to win two sets wins and the match ends. A set is 21 points, won by 2 (30 is the most).</p>
            <p>Drag to move. Tap to hit. Double tap to smash.</p>
          </div>
          <button type="button" disabled={room.players < 2 || room.ready[room.side]} onClick={() => send({ type: "ready" })}>
            {room.ready[room.side] ? "Waiting for friend…" : "I am ready"}
          </button>
        </>
      )}
      <button type="button" className="plain" onClick={leave}>Back</button>
    </div>
  );
}

export default Friends;