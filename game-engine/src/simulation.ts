
import { cards } from "./data/cards.js";
import { createPlayer } from "./engine/player.js";
import { createBattle } from "./engine/battle.js";
import { playBotTurn } from "./engine/bot.js";

const player1 = createPlayer(
  "P001",
  "Fire Knight",
  cards.slice(0, 10)
);

const player2 = createPlayer(
  "P002",
  "Thunder Master",
  cards.slice(2, 12)
);

const battle = createBattle(player1, player2);

console.log("================================");
console.log(" ETHERCLASH: BATTLE OF REALMS");
console.log("================================");

console.log(
  `${player1.name} VS ${player2.name}`
);

const MAX_TURNS = 100;

while (
  battle.winnerId === null &&
  battle.turn <= MAX_TURNS
) {
  console.log(`\n========== TURN ${battle.turn} ==========`);

  const logs = playBotTurn(
    battle,
    battle.currentPlayerId
  );

  logs.forEach((log) => {
    console.log(log);
  });

  console.log("\n--- Battle Status ---");

  console.log(
    `${player1.name} | HP: ${player1.hp} | Mana: ${player1.mana}/${player1.maxMana}`
  );

  console.log(
    `${player2.name} | HP: ${player2.hp} | Mana: ${player2.mana}/${player2.maxMana}`
  );

  console.log(
    `Player 1 Field: ${player1.field.length}`
  );

  console.log(
    `Player 2 Field: ${player2.field.length}`
  );
}

console.log("\n========== BATTLE RESULT ==========");

if (battle.winnerId === player1.id) {
  console.log(`Winner: ${player1.name}`);
} else if (battle.winnerId === player2.id) {
  console.log(`Winner: ${player2.name}`);
} else {
  console.log("Draw: Turn limit reached.");
}

console.log(`Final HP Player 1: ${player1.hp}`);
console.log(`Final HP Player 2: ${player2.hp}`);
