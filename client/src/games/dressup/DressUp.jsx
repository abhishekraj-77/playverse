import { useEffect, useState } from "react";
import GameHeader from "./GameHeader";
import DollStage from "./DollStage";
import Wardrobe from "./Wardrobe";
import ChallengeBar from "./ChallengeBar";
import DollPicker from "./DollPicker";
import { DOLLS } from "../../data/dolls";
import { DRESSES, HAIR_COLORS, LOOKS } from "../../data/wardrobe";
import { ALL_HAIR, ALL_SHOES, ALL_EXTRAS, SCENES } from "../../data/collection";
import { recolorDress, DRESS_COLORS } from "../../data/dressColors";
import "./DressUp.css";
import "./game.css";

const START_LOOK = { dress: "none", hair: "long", color: "brown", shoes: "none", extras: [], dressColor: "original", scene: "studio" };
const SAVE_KEY = "playverse-dressup";

function loadProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    return { best: data?.best ?? {}, saved: data?.saved ?? [], dollId: data?.dollId ?? "anaya" };
  } catch {
    return { best: {}, saved: [], dollId: "anaya" };
  }
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function DressUp() {
  const [look, setLook] = useState(START_LOOK);
  const [progress, setProgress] = useState(loadProgress);
  // Only your best score for each theme counts
  const stars = Object.values(progress.best).reduce((sum, n) => sum + n, 0);

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch {
      // Storage can be blocked; the game still works without saving
    }
  }, [progress]);

  const doll = DOLLS.find((item) => item.id === progress.dollId) ?? DOLLS[0];
  const hair = ALL_HAIR.find((item) => item.id === look.hair);
  const dress = recolorDress(DRESSES.find((item) => item.id === look.dress), look.dressColor);
  const extras = [
    { id: "hair-deco", parts: hair.deco ?? [] },
    ...ALL_EXTRAS.filter((item) => look.extras.includes(item.id)),
  ];

  function handleSelect(category, id) {
    if (category === "looks" || category === "album") {
      const list = category === "looks" ? LOOKS : progress.saved;
      const outfit = list.find((item) => item.id === id).look;
      setLook({ ...START_LOOK, scene: look.scene, ...outfit });
    } else if (category === "extras") {
      const next = look.extras.includes(id)
        ? look.extras.filter((extraId) => extraId !== id)
        : [...look.extras, id];
      setLook({ ...look, extras: next });
    } else {
      setLook({ ...look, [category]: id });
    }
  }

  function surprise() {
    const open = ALL_EXTRAS.filter((item) => !item.stars || stars >= item.stars);
    setLook({
      dress: pick(DRESSES.slice(1)).id,
      dressColor: pick(DRESS_COLORS).id,
      hair: pick(ALL_HAIR).id,
      color: pick(HAIR_COLORS).id,
      shoes: pick(ALL_SHOES.slice(1)).id,
      extras: [...new Set([pick(open).id, pick(open).id])],
      scene: pick(SCENES).id,
    });
  }

  function save() {
    const id = `look-${Date.now()}`;
    // One higher than the biggest number, so names never repeat
    const number = Math.max(0, ...progress.saved.map((item) => Number(item.name.split(" ")[2]))) + 1;
    const entry = { id, name: `My look ${number}`, look };
    setProgress({ ...progress, saved: [entry, ...progress.saved].slice(0, 12) });
  }

  function deleteLook(id) {
    setProgress((old) => ({ ...old, saved: old.saved.filter((item) => item.id !== id) }));
  }

  function addScore(challengeId, score) {
    setProgress((old) => ({
      ...old,
      best: { ...old.best, [challengeId]: Math.max(score, old.best[challengeId] ?? 0) },
    }));
  }

  return (
    <main className="dressup">
      <GameHeader stars={stars} />
      <DollPicker selectedId={doll.id} onPick={(dollId) => setProgress({ ...progress, dollId })} />
      <DollStage
        background={SCENES.find((item) => item.id === look.scene).background}
        dress={dress}
        hair={hair}
        hairColor={HAIR_COLORS.find((item) => item.id === look.color).color}
        shoes={ALL_SHOES.find((item) => item.id === look.shoes)}
        extras={extras}
        skin={doll.skin}
        eyes={doll.eyes}
      />
      <Wardrobe look={look} stars={stars} saved={progress.saved} onSelect={handleSelect} onDelete={deleteLook} />
      <div className="actions">
        <button type="button" onClick={surprise}>Surprise me</button>
        <button type="button" onClick={save}>Save look</button>
        <button type="button" onClick={() => setLook(START_LOOK)}>Reset</button>
      </div>
      <ChallengeBar look={look} onScore={addScore} />
    </main>
  );
}

export default DressUp;