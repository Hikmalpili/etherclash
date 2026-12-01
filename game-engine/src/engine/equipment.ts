
import type { BattleState } from "../types/battle.js";

import { getCurrentPlayer } from "./turn.js";
import { spendMana } from "./mana.js";

export function equipCard(
  battle: BattleState,
  cardIndex: number,
  targetIndex: number
): boolean {
  if (battle.winnerId !== null) {
    return false;
  }

  const player = getCurrentPlayer(battle);

  const card = player.hand[cardIndex];
  const monster = player.field[targetIndex];

  if (!card || card.type !== "equipment") {
    return false;
  }

  if (!monster) {
    return false;
  }

  if (!spendMana(player, card.manaCost)) {
    return false;
  }

  monster.currentAttack += card.attackBonus;

  monster.maxHp += card.hpBonus;
  monster.currentHp += card.hpBonus;

  player.hand.splice(cardIndex, 1);
  player.graveyard.push(card);

  return true;
}
