/** Visual variant used by the <Character /> SVG blob. */
export type CharacterVariant = "peach" | "grape" | "mint" | "lemon" | "berry";

/** A single collectible shown in the Collection grid. */
export interface Collectible {
  id: string;
  name: string;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  price: string;
  variant: CharacterVariant;
}
