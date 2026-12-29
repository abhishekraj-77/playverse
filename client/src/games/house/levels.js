const PLACES = [
  ["Green Village", "sunny", "#86c65a"], ["Rainy Forest", "rainy", "#4d8b4a"],
  ["Desert Town", "hot", "#e8c27a"], ["Snow Valley", "snowy", "#eef6ff"],
  ["Beach Side", "sunny", "#f6dc97"], ["Hill Station", "cold", "#6fa86b"],
  ["River Bank", "rainy", "#77b866"], ["Summer City", "hot", "#b8b39a"],
  ["Ice Mountain", "cold", "#dbeafe"], ["Dream Island", "snowy", "#f1f5f9"],
];

// [id, name, wood, stone, coins]
const OUTSIDE = [
  ["floor", "Floor", 0, 8, 0], ["walls", "Walls", 10, 6, 0], ["door", "Door", 6, 0, 5],
  ["roof", "Roof", 12, 4, 0], ["windows", "Windows", 4, 0, 10], ["fence", "Fence", 8, 0, 0],
  ["garden", "Garden", 0, 0, 15], ["chimney", "Chimney", 0, 10, 5],
  ["upper", "Second floor", 18, 12, 20], ["pool", "Pool", 0, 15, 30],
];
const INSIDE = [
  ["bed", "Bed", 10, 0, 10], ["blanket", "Blanket", 0, 0, 10], ["cupboard", "Cupboard", 12, 0, 5],
  ["tv", "TV", 0, 0, 30], ["lamp", "Lamp", 2, 0, 10], ["rug", "Rug", 0, 0, 12],
  ["table", "Table", 8, 0, 5], ["sofa", "Sofa", 8, 0, 20], ["plant", "Plant", 0, 2, 8],
  ["picture", "Painting", 2, 0, 15], ["fridge", "Fridge", 0, 6, 35],
];
const COMFORT = {
  hot: ["cooler", "Cooler", 0, 4, 25],
  cold: ["heater", "Heater", 0, 8, 20],
  snowy: ["heater", "Heater", 0, 8, 20],
};

export function getLevel(n) {
  const [place, weather, ground] = PLACES[n];
  const toItem = (inside) => ([id, name, ...cost]) => {
    const [wood, stone, coins] = cost.map((c) => Math.round(c * (1 + n * 0.2)));
    return { id, name, inside, cost: { wood, stone, coins } };
  };
  const inside = INSIDE.slice(0, Math.min(11, 4 + Math.floor(n * 0.8)));
  if (COMFORT[weather]) inside.push(COMFORT[weather]);

  return {
    place, weather, ground,
    wall: ["#c08a52", "#d9a066", "#d9775f", "#e8c9a0", "#f9a8d4", "#a5b4fc", "#86efac", "#fde68a", "#c4b5fd", "#ffffff"][n],
    width: 130 + n * 11,
    items: [...OUTSIDE.slice(0, 5 + Math.ceil(n / 2)).map(toItem(false)), ...inside.map(toItem(true))],
  };
}