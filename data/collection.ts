import type { Collectible } from "@/types";

// Mock collection data (static — no backend needed).
export const collection: Collectible[] = [
  { id: "001", name: "Peachy", rarity: "Legendary", price: "2.4 ETH", variant: "peach" },
  { id: "002", name: "Grapey", rarity: "Epic", price: "1.1 ETH", variant: "grape" },
  { id: "003", name: "Minty", rarity: "Rare", price: "0.8 ETH", variant: "mint" },
  { id: "004", name: "Lemmy", rarity: "Rare", price: "0.7 ETH", variant: "lemon" },
  { id: "005", name: "Berry", rarity: "Epic", price: "1.3 ETH", variant: "berry" },
  { id: "006", name: "Fuzz", rarity: "Common", price: "0.3 ETH", variant: "mint" },
  { id: "007", name: "Blush", rarity: "Legendary", price: "2.9 ETH", variant: "peach" },
  { id: "008", name: "Pip", rarity: "Common", price: "0.2 ETH", variant: "lemon" },
];
