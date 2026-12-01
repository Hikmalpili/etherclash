
import type { BattleState } from "../types/battle.js";
import type { Player } from "../types/player.js";

import { drawCard } from "./deck.js";

import {
  increaseMaxMana,
  refillMana
} from "./mana.js";

export function getCurrentPlayer(
  battle: BattleState
): Player {
  return battle.currentPlayerId === battle.player1.id
    ? battle.player1
    : battle.player2;
}

export function getOpponent(
  battle: BattleState
): Player {
  return battle.currentPlayerId === battle.player1.id
    ? battle.player2
    : battle.player1;
}

export function endTurn(
  battle: BattleState
): void {
  if (battle.winnerId !== null) {
    return;
  }

  const nextPlayer = getOpponent(battle);

  battle.currentPlayerId = nextPlayer.id;
  battle.turn++;

  if (battle.turn > 2) {
    increaseMaxMana(nextPlayer);
  }

  refillMana(nextPlayer);

  // Draw card or receive fatigue damage
  if (nextPlayer.deck.length === 0) {
    nextPlayer.fatigue += 5;

    nextPlayer.hp = Math.max(
      0,
      nextPlayer.hp - nextPlayer.fatigue
    );

    // Check defeat caused by fatigue
    if (nextPlayer.hp === 0) {
      battle.winnerId = getOpponent(battle).id;
      return;
    }
  } else {
    drawCard(nextPlayer);
  }

  // Reset monster attack status
  nextPlayer.field.forEach(monster => {
    monster.canAttack = true;
  });
}
