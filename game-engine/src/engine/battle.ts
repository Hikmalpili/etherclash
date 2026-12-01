
import type { Player } from "../types/player.js";
import type { BattleState } from "../types/battle.js";

import { drawCard } from "./deck.js";

export function createBattle(
  player1: Player,
  player2: Player
): BattleState {
  if (player1.id === player2.id) {
    throw new Error(
      "Players must have different IDs"
    );
  }

  // Second Player Bonus
  player2.maxMana = 4;
  player2.mana = 4;

  // Player 1 draws a card
  drawCard(player1);

  return {
    player1,
    player2,
    currentPlayerId: player1.id,
    turn: 1,
    winnerId: null
  };
}
