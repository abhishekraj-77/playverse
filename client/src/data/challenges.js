// One star each for: the right dress, a matching accessory, the right scene.
export const CHALLENGES = [
  { id: "wedding", name: "Indian wedding", hint: "Lehenga or saree, jewellery, palace", dress: /saree|lehenga/, extras: /jhumka|necklace|bangles|tikka|nose|kamarband/, scene: "palace" },
  { id: "diwali", name: "Diwali night", hint: "Indian outfit, bindi or payal, night lights", dress: /saree|lehenga/, extras: /bindi|payal|bangles|jhumka/, scene: "diwali" },
  { id: "princess", name: "Princess party", hint: "A gown, something for royalty, palace", dress: /gown/, extras: /crown|tiara/, scene: "palace" },
  { id: "beach", name: "Beach day", hint: "Beach or sunny dress, sun protection", dress: /beach|sunny/, extras: /sunglasses|sun-hat|lei/, scene: "beach" },
  { id: "winter", name: "Winter wonderland", hint: "Snow dress or ice gown, something sparkly", dress: /snow|ice/, extras: /tiara|beret|pearls/, scene: "snow" },
  { id: "school", name: "School fashion", hint: "School dress, something smart", dress: /school/, extras: /glasses|hair-band|beret/, scene: "school" },
  { id: "fairy", name: "Magical fairy", hint: "Layered dress, flowers or magic", dress: /layers/, extras: /wings|wand|flower/, scene: "garden" },
  { id: "birthday", name: "Birthday bash", hint: "Frock or layers, party fun", dress: /frock|layers/, extras: /balloon|bow/, scene: "party" },
];

export function scoreLook(challenge, look) {
  return [
    challenge.dress.test(look.dress),
    look.extras.some((id) => challenge.extras.test(id)),
    look.scene === challenge.scene,
  ].filter(Boolean).length;
}