
import type { Player } from "../types/player.js";

export function hasEnoughMana(
  player: Player,
  cost: number
): boolean {
  return Number.isInteger(cost) &&
    cost >= 0 &&
    player.mana >= cost;
}

export function spendMana(
  player: Player,
  cost: number
): boolean {
  if (!hasEnoughMana(player, cost)) {
    return false;
  }

  player.mana -= cost;

  return true;
}

export function refillMana(player: Player): void {
  player.mana = player.maxMana;
}

export function increaseMaxMana(player: Player): void {
  player.maxMana = Math.min(
    player.maxMana + 1,
    10
  );
}
