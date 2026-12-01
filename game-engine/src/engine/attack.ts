
import type { BattleState } from "../types/battle.js";

import {
  getCurrentPlayer,
  getOpponent
} from "./turn.js";

import { getElementMultiplier } from "./damage.js";

export function attackMonster(
  battle: BattleState,
  attackerIndex: number,
  defenderIndex: number
): boolean {
  if (battle.winnerId !== null) {
    return false;
  }

  const player = getCurrentPlayer(battle);
  const opponent = getOpponent(battle);

  const attacker = player.field[attackerIndex];
  const defender = opponent.field[defenderIndex];

  if (!attacker || !defender) {
    return false;
  }

  if (!attacker.canAttack) {
    return false;
  }

  // Calculate attack damage
  const attackMultiplier = getElementMultiplier(
    attacker.card.element,
    defender.card.element
  );

  const attackDamage = Math.floor(
    attacker.currentAttack * attackMultiplier
  );

  // Calculate counter attack damage
  const counterMultiplier = getElementMultiplier(
    defender.card.element,
    attacker.card.element
  );

  const counterDamage = Math.floor(
    defender.currentAttack * counterMultiplier
  );

  // Both monsters receive damage
  defender.currentHp = Math.max(
    0,
    defender.currentHp - attackDamage
  );

  attacker.currentHp = Math.max(
    0,
    attacker.currentHp - counterDamage
  );

  attacker.canAttack = false;

  // Remove defeated defender
  if (defender.currentHp === 0) {
    opponent.graveyard.push(defender.card);
    opponent.field.splice(defenderIndex, 1);
  }

  // Remove defeated attacker
  if (attacker.currentHp === 0) {
    player.graveyard.push(attacker.card);
    player.field.splice(attackerIndex, 1);
  }

  return true;
}

export function attackPlayer(
  battle: BattleState,
  attackerIndex: number
): boolean {
  if (battle.winnerId !== null) {
    return false;
  }

  const player = getCurrentPlayer(battle);
  const opponent = getOpponent(battle);

  const attacker = player.field[attackerIndex];

  if (!attacker || !attacker.canAttack) {
    return false;
  }

  if (opponent.field.length > 0) {
    return false;
  }

  opponent.hp = Math.max(
    0,
    opponent.hp - attacker.currentAttack
  );

  attacker.canAttack = false;

  if (opponent.hp === 0) {
    battle.winnerId = player.id;
  }

  return true;
}
