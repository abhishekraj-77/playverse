import { useState } from "react";
import { Ban, RotateCcw, Lock } from "lucide-react";
import { DRESSES, HAIR_COLORS, LOOKS } from "../../data/wardrobe";
import { ALL_HAIR, ALL_SHOES, ALL_EXTRAS, SCENES } from "../../data/collection";
import { DRESS_COLORS, recolorDress } from "../../data/dressColors";
import Parts from "./Parts";
import Doll from "./Doll";
import "./Wardrobe.css";

const TABS = [
  { id: "looks", name: "Looks", items: LOOKS },
  { id: "dress", name: "Dress", items: DRESSES },
  { id: "dressColor", name: "Dress colour", items: DRESS_COLORS },
  { id: "hair", name: "Hair", items: ALL_HAIR },
  { id: "color", name: "Hair colour", items: HAIR_COLORS },
  { id: "shoes", name: "Shoes", items: ALL_SHOES },
  { id: "extras", name: "Extras", items: ALL_EXTRAS },
  { id: "scene", name: "Scene", items: SCENES },
  { id: "album", name: "My album" },
];

const find = (list, id) => list.find((item) => item.id === id);

function Preview({ type, item, hairColor }) {
  if (type === "scene") {
    return <div className="scene-dot" style={{ background: item.background }} />;
  }
  if (type === "looks" || type === "album") {
    const { dress, hair, color, shoes, extras, dressColor } = item.look;
    return (
      <Doll
        dress={recolorDress(find(DRESSES, dress), dressColor)}
        hair={find(ALL_HAIR, hair)}
        hairColor={find(HAIR_COLORS, color).color}
        shoes={find(ALL_SHOES, shoes)}
        extras={[
          { id: "hair-deco", parts: find(ALL_HAIR, hair).deco ?? [] },
          ...ALL_EXTRAS.filter((e) => extras.includes(e.id)),
        ]}
      />
    );
  }
  if (type === "hair") {
    return (
      <svg viewBox="20 0 160 280" aria-hidden="true">
        <path d={item.back} fill={hairColor} />
        <path d={item.extra} fill={hairColor} />
        <ellipse cx="100" cy="75" rx="40" ry="44" fill="#f4c59f" />
        <path d={item.front} fill={hairColor} />
        <Parts parts={item.deco ?? []} />
      </svg>
    );
  }
  if (type === "dressColor" && !item.color) {
    return <RotateCcw className="none-icon" aria-hidden="true" />;
  }
  if (type === "color" || type === "dressColor") {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="32" fill={item.color} />
      </svg>
    );
  }
  if (item.parts.length === 0) {
    return <Ban className="none-icon" aria-hidden="true" />;
  }
  return (
    <svg viewBox={item.view} aria-hidden="true">
      <Parts parts={item.parts} />
    </svg>
  );
}

function Wardrobe({ look, stars, saved, onSelect, onDelete }) {
  const [tabId, setTabId] = useState("looks");
  const [confirmId, setConfirmId] = useState(null);
  const tab = find(TABS, tabId);
  const items = tabId === "album" ? saved : tab.items;
  const hairColor = find(HAIR_COLORS, look.color).color;

  return (
    <section className="wardrobe-panel" aria-label="Wardrobe">
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === tabId}
            className={t.id === tabId ? "tab active" : "tab"}
            onClick={() => { setTabId(t.id); setConfirmId(null); }}>
            {t.name}
          </button>
        ))}
      </div>

      {/* key={tabId} makes each tab start scrolled to the top */}
      <div className="items" key={tabId}>
        {items.length === 0 && <p>Tap “Save look” to fill your album.</p>}
        {items.map((item) => {
          const locked = item.stars > stars;
          let selected = false;
          if (tabId === "extras") selected = look.extras.includes(item.id);
          else if (tabId !== "looks" && tabId !== "album") selected = look[tabId] === item.id;

          const card = (
            <button key={item.id} type="button" aria-pressed={selected} disabled={locked}
              className={selected ? "item selected" : "item"}
              onClick={() => onSelect(tabId, item.id)}>
              <Preview type={tabId} item={item} hairColor={hairColor} />
              <span>{item.name}</span>
              {locked && <span><Lock size={12} /> {item.stars} stars</span>}
            </button>
          );

          if (tabId !== "album") return card;

          const confirming = confirmId === item.id;
          return (
            <div key={item.id} className="album-card">
              {card}
              <button type="button" className="delete"
                aria-label={`${confirming ? "Confirm delete" : "Delete"} ${item.name}`}
                onClick={() => (confirming ? onDelete(item.id) : setConfirmId(item.id))}>
                {confirming ? "Sure?" : "Delete"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Wardrobe;