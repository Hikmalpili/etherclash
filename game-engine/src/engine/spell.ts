
import type { BattleState } from "../types/battle.js";

import {
  getCurrentPlayer,
  getOpponent
} from "./turn.js";

import { spendMana } from "./mana.js";

export function castSpell(
  battle: BattleState,
  cardIndex: number,
  targetIndex?: number
): boolean {
  if (battle.winnerId !== null) {
    return false;
  }

  const player = getCurrentPlayer(battle);
  const opponent = getOpponent(battle);

  const card = player.hand[cardIndex];

  if (!card || card.type !== "spell") {
    return false;
  }

  if (card.effect === "damage") {
    if (targetIndex !== undefined) {
      const target = opponent.field[targetIndex];

      if (!target) {
        return false;
      }

      if (!spendMana(player, card.manaCost)) {
        return false;
      }

      target.currentHp = Math.max(
        0,
        target.currentHp - card.value
      );

      if (target.currentHp === 0) {
        opponent.graveyard.push(target.card);
        opponent.field.splice(targetIndex, 1);
      }
    } else {
      if (opponent.field.length > 0) {
        return false;
      }

      if (!spendMana(player, card.manaCost)) {
        return false;
      }

      opponent.hp = Math.max(
        0,
        opponent.hp - card.value
      );

      if (opponent.hp === 0) {
        battle.winnerId = player.id;
      }
    }
  } else if (card.effect === "heal") {
    if (targetIndex !== undefined) {
      const target = player.field[targetIndex];

      if (!target) {
        return false;
      }

      if (!spendMana(player, card.manaCost)) {
        return false;
      }

      target.currentHp = Math.min(
        target.maxHp,
        target.currentHp + card.value
      );
    } else {
      if (!spendMana(player, card.manaCost)) {
        return false;
      }

      player.hp = Math.min(
        player.maxHp,
        player.hp + card.value
      );
    }
  } else {
    return false;
  }

  player.hand.splice(cardIndex, 1);
  player.graveyard.push(card);

  return true;
}
