
import type { Card, MonsterCard } from "../types/card.js";

export const fireDragon: MonsterCard = {
  id: "M001",
  name: "Fire Dragon",
  description: "A dragon that controls the power of fire.",
  type: "monster",
  element: "fire",
  rarity: "rare",
  manaCost: 3,
  attack: 20,
  hp: 30
};

export const cards: Card[] = [
  fireDragon,
  {
    id: "M002",
    name: "Fire Spirit",
    description: "A small spirit born from flames.",
    type: "monster",
    element: "fire",
    rarity: "common",
    manaCost: 2,
    attack: 10,
    hp: 20
  },
  {
    id: "M003",
    name: "Aqua Guardian",
    description: "A guardian of the deep ocean.",
    type: "monster",
    element: "water",
    rarity: "rare",
    manaCost: 3,
    attack: 15,
    hp: 40
  },
  {
    id: "M004",
    name: "Water Serpent",
    description: "A serpent that controls water.",
    type: "monster",
    element: "water",
    rarity: "common",
    manaCost: 2,
    attack: 12,
    hp: 20
  },
  {
    id: "M005",
    name: "Forest Golem",
    description: "An ancient protector of the forest.",
    type: "monster",
    element: "nature",
    rarity: "epic",
    manaCost: 5,
    attack: 20,
    hp: 60
  },
  {
    id: "M006",
    name: "Nature Spirit",
    description: "A spirit connected to nature.",
    type: "monster",
    element: "nature",
    rarity: "common",
    manaCost: 2,
    attack: 10,
    hp: 25
  },
  {
    id: "M007",
    name: "Thunder Wolf",
    description: "A fast wolf powered by lightning.",
    type: "monster",
    element: "thunder",
    rarity: "rare",
    manaCost: 3,
    attack: 25,
    hp: 20
  },
  {
    id: "M008",
    name: "Thunder Titan",
    description: "A legendary titan of thunder.",
    type: "monster",
    element: "thunder",
    rarity: "legendary",
    manaCost: 7,
    attack: 40,
    hp: 50
  },
  {
    id: "S001",
    name: "Fireball",
    description: "Deals 20 damage.",
    type: "spell",
    element: "fire",
    rarity: "common",
    manaCost: 3,
    effect: "damage",
    value: 20
  },
  {
    id: "S002",
    name: "Healing Water",
    description: "Restores 25 HP.",
    type: "spell",
    element: "water",
    rarity: "rare",
    manaCost: 3,
    effect: "heal",
    value: 25
  },
  {
    id: "E001",
    name: "Thunder Sword",
    description: "Increases attack by 10.",
    type: "equipment",
    element: "thunder",
    rarity: "rare",
    manaCost: 2,
    attackBonus: 10,
    hpBonus: 0
  },
  {
    id: "E002",
    name: "Nature Shield",
    description: "Increases HP by 20.",
    type: "equipment",
    element: "nature",
    rarity: "common",
    manaCost: 2,
    attackBonus: 0,
    hpBonus: 20
  }
];
