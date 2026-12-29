// how: "wood" and "stone" are collected. A number is the price in the shop.
export const THINGS = {
  floor: ["Floor", "stone"], walls: ["Walls", "wood"], door: ["Door", "wood"], roof: ["Roof", "wood"],
  windows: ["Window", "wood"], bed: ["Bed", 15], blanket: ["Blanket", 10], lamp: ["Lamp", 10], table: ["Table", 15],
  fence: ["Fence", "wood"], flowers: ["Flowers", 10], bench: ["Garden bench", 15], tree: ["Fruit tree", 10],
  chimney: ["Chimney", "stone"], heater: ["Heater", 20], curtains: ["Curtains", 15], rug: ["Warm rug", 15], food: ["Food basket", 15],
  raincover: ["Strong roof", "stone"], drain: ["Water drain", "stone"], umbrella: ["Umbrella", 10],
  fan: ["Fan", 20], fridge: ["Fridge", 25], cooler: ["Cooler", 20], pool: ["Pool", "stone"],
  sofa: ["Sofa", 25], tv: ["TV", 30], picture: ["Painting", 10], plant: ["House plant", 10],
  stove: ["Stove", 20], shelf: ["Kitchen shelf", 15], cupboard: ["Cupboard", 20],
  upper: ["Second floor", "wood"], balcony: ["Balcony", "wood"],
  lights: ["Fairy lights", 20], rangoli: ["Rangoli", 10], diyas: ["Diyas", 10],
};

const level = (name, weather, story, tasks) => ({ name, weather, story, tasks: tasks.split(" ") });

export const STORY = [
  level("First home", "sunny", "You have only empty land. Build a house!", "floor walls door roof"),
  level("Cosy room", "sunny", "Make your room comfortable.", "windows bed blanket lamp table"),
  level("Pretty garden", "sunny", "Make the outside beautiful.", "fence flowers tree bench"),
  level("Winter is here", "snowy", "Brrr! Keep your home warm.", "chimney heater curtains rug food"),
  level("Rainy season", "rainy", "Heavy rain! Protect your home.", "raincover drain umbrella food"),
  level("Hot summer", "hot", "So hot! Cool your home.", "fan cooler fridge pool"),
  level("Family room", "sunny", "Guests are coming.", "sofa tv picture plant"),
  level("My kitchen", "rainy", "Set up a kitchen.", "stove shelf cupboard"),
  level("Bigger house", "snowy", "Grow your home.", "upper balcony"),
  level("Festival", "sunny", "Decorate for the festival!", "lights rangoli diyas"),
];