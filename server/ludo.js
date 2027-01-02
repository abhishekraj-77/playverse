import { randomInt, randomUUID } from "node:crypto";
import { newGame, roll, move, current } from "../client/src/games/ludo/engine.js";

// Online ludo rooms. The server rolls the dice, so nobody can cheat.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rooms = new Map();
const send = (ws, data) => ws?.readyState === 1 && ws.send(JSON.stringify(data));
const fail = (ws, message, gone = false) => send(ws, { type: "error", message, gone });
const colors = (size) => newGame(size).players;
// The colours in use: fixed once the game has started
const playing = (room) => room.game?.players ?? colors(room.size);

function tell(room) {
  const online = playing(room).filter((c) => room.seats[c]?.ws);
  for (const color of playing(room)) {
    send(room.seats[color]?.ws, { type: "room", code: room.code, color, size: room.size, joined: Object.keys(room.seats).length, online, game: room.game });
  }
}

function sit(ws, room, color) {
  const token = randomUUID();
  room.seats[color] = { ws, token };
  ws.ludo = { room, color };
  if (Object.keys(room.seats).length === room.size) room.game = newGame(room.size);
  send(ws, { type: "seat", code: room.code, token });
  tell(room);
}

function handle(ws, data) {
  if (!ws.ludo) {
    if (data.type === "create" && [2, 3, 4].includes(data.size)) {
      if (rooms.size >= 500) return fail(ws, "The server is busy.");
      let code;
      do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
      while (rooms.has(code));
      const room = { code, size: data.size, seats: {}, game: null, closing: null };
      rooms.set(code, room);
      return sit(ws, room, 0);
    }
    const room = rooms.get(String(data.code));
    if (data.type === "join") {
      if (!room) return fail(ws, "No room has that code.");
      if (room.game) return fail(ws, "That game has already started.");
      const free = colors(room.size).find((c) => !room.seats[c]);
      return free === undefined ? fail(ws, "That room is full.") : sit(ws, room, free);
    }
    if (data.type === "rejoin") {
      const color = room && playing(room).find((c) => room.seats[c]?.token === data.token);
      if (color === undefined || !room) return fail(ws, "That room has closed.", true);
      room.seats[color].ws?.close();
      room.seats[color].ws = ws;
      ws.ludo = { room, color };
      clearTimeout(room.closing);
      tell(room);
    }
    return;
  }

  const { room, color } = ws.ludo;
  if (data.type === "leave") {
    rooms.delete(room.code);
    for (const [c, seat] of Object.entries(room.seats)) {
      if (Number(c) !== color) fail(seat.ws, "A player left, so the room closed.", true);
      if (seat.ws) seat.ws.ludo = null;
    }
    return;
  }
  // The person who made the room can start early with 2 or more players
  if (data.type === "start" && color === 0 && !room.game) {
    const seated = Object.keys(room.seats).map(Number).sort();
    if (seated.length < 2 || !seated.every((c) => room.seats[c].ws)) return;
    room.size = seated.length;
    room.game = { ...newGame(room.size), players: seated };
    return tell(room);
  }
  const game = room.game;
  const everyone = playing(room).every((c) => room.seats[c]?.ws);
  if (!game || !everyone) return;
  if (data.type === "again" && game.winner !== null) room.game = { ...newGame(room.size), players: game.players };
  else if (current(game) !== color) return;
  else if (data.type === "roll") roll(game, randomInt(1, 7));
  else if (data.type === "move") move(game, data.token);
  tell(room);
}

export function ludo(ws) {
  ws.on("message", (raw) => {
    try {
      const data = JSON.parse(raw);
      if (data && typeof data === "object") handle(ws, data);
    } catch {
      // Ignore broken messages
    }
  });
  ws.on("close", () => {
    const seat = ws.ludo?.room.seats[ws.ludo.color];
    if (seat?.ws !== ws) return;
    const { room } = ws.ludo;
    seat.ws = null;
    tell(room);
    // Delete the room if nobody returns within two minutes
    if (playing(room).every((c) => !room.seats[c]?.ws)) {
      room.closing = setTimeout(() => rooms.delete(room.code), 120000);
    }
  });
}