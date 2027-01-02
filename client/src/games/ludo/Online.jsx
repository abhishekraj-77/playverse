import { useEffect, useRef, useState } from "react";
import Table from "./Table";
import { NAMES, current } from "./engine";

const SERVER = `${(import.meta.env.VITE_SERVER_URL || "ws://localhost:3001").replace(/\/$/, "")}/ludo`;
const SEAT = "playverse-ludo-seat";

function Online({ count, onMenu }) {
  const socket = useRef(null);
  const [status, setStatus] = useState("Connecting…");
  const [room, setRoom] = useState(null); // { code, color, size, joined, online, game }
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const send = (data) => socket.current?.readyState === 1 && socket.current.send(JSON.stringify(data));

  useEffect(() => {
    let closed = false, retry;
    function connect() {
      const ws = new WebSocket(SERVER);
      socket.current = ws;
      ws.onopen = () => {
        setStatus("Connected");
        const seat = sessionStorage.getItem(SEAT);
        if (seat) ws.send(JSON.stringify({ type: "rejoin", ...JSON.parse(seat) }));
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

  if (room?.game) {
    const { game, color, online } = room;
    const names = NAMES.map((name, c) => (c === color ? "You" : name));
    const everyone = online.length === room.size;
    return (
      <>
        <Table game={game} names={names} canPlay={everyone && status === "Connected" && current(game) === color && game.winner === null}
          onRoll={() => send({ type: "roll" })} onMove={(token) => send({ type: "move", token })} />
        {!everyone && <p className="ludo-error">A player is disconnected. Waiting…</p>}
        {game.winner !== null && (
          <div className="ludo-over">
            <h2>🏆 {names[game.winner]} won!</h2>
            <button type="button" onClick={() => send({ type: "again" })}>Play Again</button>
            <button type="button" onClick={leave}>Menu</button>
          </div>
        )}
        <button type="button" className="ludo-leave" onClick={leave}>Leave game</button>
      </>
    );
  }

  return (
    <div className="ludo-menu">
      <p role="status">Server: {status}</p>
      {error && <p className="ludo-error">{error}</p>}
      {room ? (
        <>
          <p>Share this room code</p>
          <strong className="ludo-code">{room.code}</strong>
          <button type="button" onClick={() => navigator.clipboard?.writeText(room.code)}>Copy code</button>
          <p>Players joined: {room.joined} of {room.size}.</p>
          {room.color === 0 ? (
            <button type="button" disabled={room.online.length < 2 || status !== "Connected"} onClick={() => send({ type: "start" })}>
              {room.online.length < 2 ? "Waiting for a friend…" : `▶ Start game with ${room.joined} players`}
            </button>
          ) : (
            <p>Waiting for the room creator to start…</p>
          )}
        </>
      ) : (
        <>
          <button type="button" disabled={status !== "Connected"} onClick={() => send({ type: "create", size: count })}>Create a {count}-player room</button>
          <p>or join a friend</p>
          <input value={code} maxLength={4} placeholder="CODE" aria-label="Room code"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} />
          <button type="button" disabled={status !== "Connected" || code.length !== 4} onClick={() => send({ type: "join", code })}>Join</button>
        </>
      )}
      <button type="button" className="ludo-plain" onClick={leave}>Back</button>
    </div>
  );
}

export default Online;