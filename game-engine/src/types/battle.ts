
import type { Player } from "./player.js";

export interface BattleState {
  player1: Player;
  player2: Player;
  currentPlayerId: string;
  turn: number;
  winnerId: string | null;
}
