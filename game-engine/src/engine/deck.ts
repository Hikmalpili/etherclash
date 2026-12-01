
import type { Card } from "../types/card.js";
import type { Player } from "../types/player.js";

export function shuffleDeck(cards: Card[]): Card[] {
  const deck = [...cards];

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

export function drawCard(player: Player): Card | undefined {
  const card = player.deck.shift();

  if (!card) {
    return undefined;
  }

  player.hand.push(card);

  return card;
}
