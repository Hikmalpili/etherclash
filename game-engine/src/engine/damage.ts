
import type {
  Element,
  MonsterCard
} from "../types/card.js";

const elementAdvantage: Record<Element, Element> = {
  fire: "nature",
  nature: "thunder",
  thunder: "water",
  water: "fire"
};

export function getElementMultiplier(
  attacker: Element,
  defender: Element
): number {
  if (elementAdvantage[attacker] === defender) {
    return 1.25;
  }

  return 1;
}

export function calculateDamage(
  attacker: MonsterCard,
  defender: MonsterCard
): number {
  const multiplier = getElementMultiplier(
    attacker.element,
    defender.element
  );

  return Math.floor(attacker.attack * multiplier);
}
