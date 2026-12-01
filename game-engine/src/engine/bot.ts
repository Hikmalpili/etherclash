
import type { BattleState } from "../types/battle.js";

import {
  getCurrentPlayer,
  getOpponent,
  endTurn
} from "./turn.js";

import { summonMonster } from "./summon.js";
import { attackMonster, attackPlayer } from "./attack.js";
import { castSpell } from "./spell.js";
import { equipCard } from "./equipment.js";

export function playBotTurn(
  battle: BattleState,
  botId: string
): string[] {
  const logs: string[] = [];

  if (
    battle.winnerId !== null ||
    battle.currentPlayerId !== botId
  ) {
    return logs;
  }

  const bot = getCurrentPlayer(battle);
  const opponent = getOpponent(battle);

  logs.push(`${bot.name} starts its turn.`);

  // 1. Summon monsters
  while (bot.field.length < 3) {
    const cardIndex = bot.hand.findIndex(
      (card) =>
        card.type === "monster" &&
        card.manaCost <= bot.mana
    );

    if (cardIndex === -1) {
      break;
    }

    const cardName = bot.hand[cardIndex].name;

    if (!summonMonster(battle, cardIndex)) {
      break;
    }

    logs.push(`${bot.name} summons ${cardName}.`);
  }

  // 2. Use equipment and spells
  let index = 0;

  while (
    index < bot.hand.length &&
    battle.winnerId === null
  ) {
    const card = bot.hand[index];
    let used = false;

    if (card.manaCost > bot.mana) {
      index++;
      continue;
    }

    if (
      card.type === "equipment" &&
      bot.field.length > 0
    ) {
      used = equipCard(battle, index, 0);
    }

    if (card.type === "spell") {
      if (card.effect === "damage") {
        used = castSpell(
          battle,
          index,
          opponent.field.length > 0 ? 0 : undefined
        );
      }

      if (
        card.effect === "heal" &&
        bot.hp <= bot.maxHp - card.value
      ) {
        used = castSpell(battle, index);
      }
    }

    if (used) {
      logs.push(`${bot.name} uses ${card.name}.`);
    } else {
      index++;
    }
  }


// 3. Attack opponent
while (battle.winnerId === null) {
  const attackerIndex = bot.field.findIndex(
    monster => monster.canAttack
  );

  if (attackerIndex === -1) {
    break;
  }

  const monster = bot.field[attackerIndex];
  const attackerName = monster.card.name;

  if (opponent.field.length > 0) {
    const targetName = opponent.field[0].card.name;

    if (!attackMonster(battle, attackerIndex, 0)) {
      break;
    }

    logs.push(
      `${attackerName} attacks ${targetName}.`
    );
  } else {
    if (!attackPlayer(battle, attackerIndex)) {
      break;
    }

    logs.push(
      `${attackerName} attacks ${opponent.name}.`
    );
  }
}


  // 4. End turn
  if (battle.winnerId === null) {
    endTurn(battle);
    logs.push(`${bot.name} ends its turn.`);
  }

  return logs;
}
