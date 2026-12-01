
import { cards } from "./data/cards.js";
import { createPlayer } from "./engine/player.js";
import { createBattle } from "./engine/battle.js";
import { playBotTurn } from "./engine/bot.js";

const TOTAL_MATCHES = 1000;
const MAX_TURNS = 100;

let player1Wins = 0;
let player2Wins = 0;
let draws = 0;

let totalTurns = 0;
let totalPlayer1Hp = 0;
let totalPlayer2Hp = 0;

// Kedua pemain menggunakan deck yang sama
const balancedDeck = cards.filter(
  card => !["M004", "M006"].includes(card.id)
);

console.log("================================");
console.log(" ETHERCLASH BALANCING SIMULATOR");
console.log("================================");

console.log(`Total Matches: ${TOTAL_MATCHES}`);

const startTime = performance.now();

for (let match = 1; match <= TOTAL_MATCHES; match++) {
  const player1 = createPlayer(
    "P001",
    "Player 1",
    balancedDeck
  );

  const player2 = createPlayer(
    "P002",
    "Player 2",
    balancedDeck
  );

  const battle = createBattle(player1, player2);

  let turnsPlayed = 0;

  while (
    battle.winnerId === null &&
    turnsPlayed < MAX_TURNS
  ) {
    playBotTurn(
      battle,
      battle.currentPlayerId
    );

    turnsPlayed++;
  }

  if (battle.winnerId === player1.id) {
    player1Wins++;
  } else if (battle.winnerId === player2.id) {
    player2Wins++;
  } else {
    draws++;
  }

  totalTurns += turnsPlayed;
  totalPlayer1Hp += player1.hp;
  totalPlayer2Hp += player2.hp;

  if (match % 100 === 0) {
    console.log(
      `Progress: ${match}/${TOTAL_MATCHES}`
    );
  }
}

const endTime = performance.now();

const player1WinRate =
  (player1Wins / TOTAL_MATCHES) * 100;

const player2WinRate =
  (player2Wins / TOTAL_MATCHES) * 100;

const drawRate =
  (draws / TOTAL_MATCHES) * 100;

const averageTurns =
  totalTurns / TOTAL_MATCHES;

console.log("\n========== FINAL RESULT ==========");

console.log(`Total Matches: ${TOTAL_MATCHES}`);

console.log(`Player 1 Wins: ${player1Wins}`);
console.log(`Player 2 Wins: ${player2Wins}`);
console.log(`Draws: ${draws}`);

console.log("\n========== WIN RATE ==========");

console.log(
  `Player 1: ${player1WinRate.toFixed(2)}%`
);

console.log(
  `Player 2: ${player2WinRate.toFixed(2)}%`
);

console.log(
  `Draw Rate: ${drawRate.toFixed(2)}%`
);

console.log("\n========== STATISTICS ==========");

console.log(
  `Average Turns: ${averageTurns.toFixed(2)}`
);

console.log(
  `Average Player 1 HP: ${(totalPlayer1Hp / TOTAL_MATCHES).toFixed(2)}`
);

console.log(
  `Average Player 2 HP: ${(totalPlayer2Hp / TOTAL_MATCHES).toFixed(2)}`
);

console.log(
  `Execution Time: ${(endTime - startTime).toFixed(2)} ms`
);

console.log("\n========== BALANCE ANALYSIS ==========");

const winRateDifference = Math.abs(
  player1WinRate - player2WinRate
);

console.log(
  `Win Rate Difference: ${winRateDifference.toFixed(2)} percentage points`
);

if (winRateDifference <= 5) {
  console.log("Status: Small win rate difference");
} else if (winRateDifference <= 10) {
  console.log("Status: Moderate win rate difference");
} else {
  console.log("Status: Large win rate difference");
}
