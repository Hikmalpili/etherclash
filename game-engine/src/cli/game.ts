
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { cards } from "../data/cards.js";
import { createPlayer } from "../engine/player.js";
import { createBattle } from "../engine/battle.js";
import { summonMonster } from "../engine/summon.js";
import {
  attackMonster,
  attackPlayer
} from "../engine/attack.js";

import { castSpell } from "../engine/spell.js";
import { equipCard } from "../engine/equipment.js";
import { endTurn } from "../engine/turn.js";
import { playBotTurn } from "../engine/bot.js";

const rl = createInterface({
  input: stdin,
  output: stdout
});

export async function startGame(): Promise<void> {
  try {
    console.log("==============================");
    console.log(" ETHERCLASH: BATTLE OF REALMS");
    console.log("==============================");

    const name = await rl.question("Enter your name: ");

    const player = createPlayer(
      "P001",
      name.trim() || "Player",
      cards.filter(card =>
        !["M004", "M006"].includes(card.id)
      )
    );

    const bot = createPlayer(
      "P002",
      "Enemy Bot",
      cards.slice(2, 12)
    );

    const battle = createBattle(player, bot);

    const MAX_TURNS = 100;

    while (
      battle.winnerId === null &&
      battle.turn <= MAX_TURNS
    ) {
      if (battle.currentPlayerId === bot.id) {
        console.log("\n=== BOT TURN ===");

        playBotTurn(battle, bot.id).forEach(log => {
          console.log(log);
        });

        continue;
      }

      console.log(`\n========== TURN ${battle.turn} ==========`);

      console.log(
        `${player.name} | HP: ${player.hp} | Mana: ${player.mana}/${player.maxMana}`
      );

      console.log(
        `${bot.name} | HP: ${bot.hp}`
      );

      console.log("\n=== ENEMY FIELD ===");

      bot.field.forEach((monster, index) => {
        console.log(
          `[${index}] ${monster.card.name} | ATK: ${monster.currentAttack} | HP: ${monster.currentHp}/${monster.maxHp}`
        );
      });

      console.log("\n=== YOUR FIELD ===");

      player.field.forEach((monster, index) => {
        console.log(
          `[${index}] ${monster.card.name} | ATK: ${monster.currentAttack} | HP: ${monster.currentHp}/${monster.maxHp} | Ready: ${monster.canAttack}`
        );
      });

      console.log("\n=== YOUR HAND ===");

      player.hand.forEach((card, index) => {
        console.log(
          `[${index}] ${card.name} | ${card.type} | Mana: ${card.manaCost}`
        );
      });

      console.log("\n=== ACTION MENU ===");
      console.log("1. Summon Monster");
      console.log("2. Attack Monster");
      console.log("3. Attack Player");
      console.log("4. Cast Spell");
      console.log("5. Equip Card");
      console.log("6. End Turn");
      console.log("0. Exit Game");

      const action = await rl.question(
        "\nChoose action: "
      );

      let success = false;

      switch (action.trim()) {
        case "1": {
          const index = await rl.question(
            "Choose card index: "
          );

          success = summonMonster(
            battle,
            parseIndex(index)
          );

          break;
        }

        case "2": {
          const attacker = await rl.question(
            "Choose your monster: "
          );

          const defender = await rl.question(
            "Choose enemy monster: "
          );

          success = attackMonster(
            battle,
            parseIndex(attacker),
            parseIndex(defender)
          );

          break;
        }

        case "3": {
          const attacker = await rl.question(
            "Choose your monster: "
          );

          success = attackPlayer(
            battle,
            parseIndex(attacker)
          );

          break;
        }

        case "4": {
          const index = await rl.question(
            "Choose spell card: "
          );

          const target = await rl.question(
            "Target monster index (Enter for player): "
          );

          success = castSpell(
            battle,
            parseIndex(index),
            target.trim() === ""
              ? undefined
              : parseIndex(target)
          );

          break;
        }

        case "5": {
          const index = await rl.question(
            "Choose equipment card: "
          );

          const target = await rl.question(
            "Choose your monster: "
          );

          success = equipCard(
            battle,
            parseIndex(index),
            parseIndex(target)
          );

          break;
        }

        case "6": {
          endTurn(battle);
          success = true;
          break;
        }

        case "0": {
          console.log("Game exited.");
          return;
        }

        default: {
          console.log("Invalid action.");
          continue;
        }
      }

      console.log(
        success
          ? "\nAction successful!"
          : "\nAction failed!"
      );
    }

    console.log("\n========== BATTLE RESULT ==========");

    if (battle.winnerId === player.id) {
      console.log("VICTORY! You won the battle.");
    } else if (battle.winnerId === bot.id) {
      console.log("DEFEAT! The bot won the battle.");
    } else {
      console.log("DRAW! Turn limit reached.");
    }

    console.log(`Your HP: ${player.hp}`);
    console.log(`Enemy HP: ${bot.hp}`);

  } finally {
    rl.close();
  }
}

function parseIndex(input: string): number {
  const value = input.trim();

  if (!/^\d+$/.test(value)) {
    return -1;
  }

  return Number(value);
}
