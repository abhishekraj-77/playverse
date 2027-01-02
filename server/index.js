import { createServer } from "node:http";
import { randomInt, randomUUID } from "node:crypto";
import { WebSocketServer } from "ws";
import { newMatch, step, tap, limit } from "../client/src/games/badminton/engine.js";
import { ludo } from "./ludo.js";

const PORT = process.env.PORT || 3001;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rooms = new Map();

const http = createServer((request, response) => response.end("PlayVerse server: badminton and ludo"));
const sockets = new WebSocketServer({ server: http, maxPayload: 1024 });

const send = (ws, data) => ws?.readyState === 1 && ws.send(JSON.stringify(data));
const fail = (ws, message, gone = false) => send(ws, { type: "error", message, gone });

function tell(room) {
  const players = room.seats.filter((seat) => seat?.ws).length;
  room.seats.forEach((seat, side) => {
    send(seat?.ws, { type: "room", code: room.code, side, players, ready: room.ready, playing: room.playing });
    send(seat?.ws, { type: "state", state: room.match });
  });
}

function sit(ws, room, side) {
  const token = randomUUID();
  room.seats[side] = { ws, token };
  ws.room = room;
  ws.side = side;
  send(ws, { type: "seat", code: room.code, token });
  tell(room);
}

function create(ws) {
  if (rooms.size >= 500) return fail(ws, "The server is busy. Try again soon.");
  let code;
  do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
  while (rooms.has(code));
  const room = { code, seats: [null, null], ready: [false, false], playing: false, match: newMatch(), empty: 0 };
  rooms.set(code, room);
  sit(ws, room, 0);
}

sockets.on("connection", (ws, request) => {
  // Ludo players are handled by ludo.js
  if (request.url === "/ludo") return ludo(ws);

  ws.on("message", (raw) => {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }
    const { room, side } = ws;

    if (!room) {
      if (data?.type === "create") return create(ws);
      const wanted = rooms.get(String(data?.code));
      if (data?.type === "join") {
        if (!wanted) return fail(ws, "No room has that code.");
        if (wanted.seats[1]) return fail(ws, "That room is full.");
        return sit(ws, wanted, 1);
      }
      if (data?.type === "rejoin") {
        const back = wanted?.seats.findIndex((seat) => seat && seat.token === data.token);
        if (back === undefined || back < 0) return fail(ws, "That room has closed.", true);
        wanted.seats[back].ws?.close();
        wanted.seats[back].ws = ws;
        ws.room = wanted;
        ws.side = back;
        return tell(wanted);
      }
      return;
    }

    if (data?.type === "ready" && (!room.playing || room.match.winner !== null)) {
      room.ready[side] = true;
      if (room.ready.every(Boolean)) {
        room.match = newMatch();
        room.playing = true;
        room.ready = [false, false];
      }
      tell(room);
    } else if (data?.type === "tap" && room.playing) {
      tap(room.match, side, data.smash === true);
    } else if (data?.type === "move" && Number.isFinite(data.x) && Number.isFinite(data.y)) {
      Object.assign(room.match.p[side], limit(side, data.x, data.y));
    } else if (data?.type === "leave") {
      rooms.delete(room.code);
      room.seats.forEach((seat, other) => other !== side && fail(seat?.ws, "Your friend left the room.", true));
      room.seats.forEach((seat) => seat?.ws && (seat.ws.room = null));
    }
  });

  ws.on("close", () => {
    const seat = ws.room?.seats[ws.side];
    if (seat?.ws === ws) {
      seat.ws = null;
      tell(ws.room);
    }
  });
});

// 60 game steps a second; 30 updates a second are sent to the players
let count = 0;
let last = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  count += 1;
  for (const room of rooms.values()) {
    const online = room.seats.filter((seat) => seat?.ws).length;
    room.empty = online ? 0 : room.empty + dt;
    if (room.empty > 60) rooms.delete(room.code);
    if (!room.playing || online < 2 || room.match.winner !== null) continue; // pause
    step(room.match, dt);
    if (count % 2 === 0) room.seats.forEach((seat) => send(seat?.ws, { type: "state", state: room.match }));
  }
}, 1000 / 60);

http.listen(PORT, () => console.log(`Game server on port ${PORT}`));