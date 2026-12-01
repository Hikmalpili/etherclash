
import type { Card, MonsterCard } from "./card.js";

export interface BattleMonster {
  instanceId: string;
  card: MonsterCard;
  currentHp: number;
  maxHp: number;
  currentAttack: number;
  canAttack: boolean;
}

export interface Player {
  id: string;
  name: string;

  hp: number;
  maxHp: number;
  fatigue: number;
  
  mana: number;
  maxMana: number;

  deck: Card[];
  hand: Card[];
  field: BattleMonster[];
  graveyard: Card[];
}
