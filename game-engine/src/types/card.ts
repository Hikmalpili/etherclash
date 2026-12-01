export type Element =
  | "fire"
  | "water"
  | "nature"
  | "thunder";

export type Rarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary";

export type CardType =
  | "monster"
  | "spell"
  | "equipment";

export interface BaseCard {
  id: string;
  name: string;
  description: string;
  type: CardType;
  element: Element;
  rarity: Rarity;
  manaCost: number;
}

export interface MonsterCard extends BaseCard {
  type: "monster";
  attack: number;
  hp: number;
}

export interface SpellCard extends BaseCard {
  type: "spell";
  effect: "damage" | "heal";
  value: number;
}

export interface EquipmentCard extends BaseCard {
  type: "equipment";
  attackBonus: number;
  hpBonus: number;
}

export type Card =
  | MonsterCard
  | SpellCard
  | EquipmentCard;