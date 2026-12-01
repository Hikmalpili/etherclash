
import { randomUUID } from "node:crypto";

import type { BattleState } from "../types/battle.js";
import type { BattleMonster } from "../types/player.js";

import { getCurrentPlayer } from "./turn.js";
import { spendMana } from "./mana.js";

export function summonMonster(
  battle: BattleState,
  cardIndex: number
): boolean {
  if (battle.winnerId !== null) {
    return false;
  }

  const player = getCurrentPlayer(battle);
  const card = player.hand[cardIndex];

  if (!card || card.type !== "monster") {
    return false;
  }

  if (player.field.length >= 3) {
    return false;
  }

  if (!spendMana(player, card.manaCost)) {
    return false;
  }

  const monster: BattleMonster = {
    instanceId: randomUUID(),
    card,
    currentHp: card.hp,
    maxHp: card.hp,
    currentAttack: card.attack,
    canAttack: false
  };

  player.hand.splice(cardIndex, 1);
  player.field.push(monster);

  return true;
}
