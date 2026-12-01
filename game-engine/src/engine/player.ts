
import type { Card } from "../types/card.js";
import type { Player } from "../types/player.js";

import { shuffleDeck, drawCard } from "./deck.js";

export function createPlayer(
  id: string,
  name: string,
  cards: Card[]
): Player {
  if (cards.length !== 10) {
    throw new Error("Deck must contain exactly 10 cards");
  }

  const player: Player = {
    id,
    name,

    hp: 100,
    maxHp: 100,
    fatigue: 0,
    
    mana: 3,
    maxMana: 3,

    deck: shuffleDeck(cards),
    hand: [],
    field: [],
    graveyard: []
  };

  for (let i = 0; i < 3; i++) {
    drawCard(player);
  }

  return player;
}
