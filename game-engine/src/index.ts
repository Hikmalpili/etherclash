import { startGame } from "./cli/game.js";

startGame().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});