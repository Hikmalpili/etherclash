
import test from "node:test";
import assert from "node:assert/strict";

import { cards } from "../src/data/cards.js";
import { createPlayer } from "../src/engine/player.js";
import { createBattle } from "../src/engine/battle.js";
import { summonMonster } from "../src/engine/summon.js";
import { endTurn } from "../src/engine/turn.js";

import {
  attackMonster,
  attackPlayer
} from "../src/engine/attack.js";

import { castSpell } from "../src/engine/spell.js";
import { equipCard } from "../src/engine/equipment.js";
import { getElementMultiplier } from "../src/engine/damage.js";

// Membuat kondisi battle untuk setiap pengujian
function setupBattle() {
  const player = createPlayer(
    "P001",
    "Player",
    cards.slice(0, 10)
  );

  const enemy = createPlayer(
    "P002",
    "Enemy",
    cards.slice(2, 12)
  );

  const battle = createBattle(player, enemy);

  player.hand = [];
  enemy.hand = [];

  return { battle, player, enemy };
}

// TEST 1 - Starting HP and Mana
test("Player starts with 100 HP and 3 mana", () => {
  const { player } = setupBattle();

  assert.equal(player.hp, 100);
  assert.equal(player.mana, 3);
});

// TEST 2 - Successful Summon
test("Summon monster with enough mana", () => {
  const { battle, player } = setupBattle();

  player.hand = [cards[0]];

  assert.equal(summonMonster(battle, 0), true);
  assert.equal(player.field.length, 1);
  assert.equal(player.mana, 0);
  assert.equal(player.hand.length, 0);
});

// TEST 3 - Insufficient Mana
test("Summon fails with insufficient mana", () => {
  const { battle, player } = setupBattle();

  player.hand = [cards[0]];
  player.mana = 1;

  assert.equal(summonMonster(battle, 0), false);
  assert.equal(player.field.length, 0);
  assert.equal(player.mana, 1);
  assert.equal(player.hand.length, 1);
});

// TEST 4 - Maximum Field Capacity
test("Field cannot contain more than 3 monsters", () => {
  const { battle, player } = setupBattle();

  player.mana = 10;

  player.hand = [
    cards[1],
    cards[1],
    cards[1],
    cards[1]
  ];

  assert.equal(summonMonster(battle, 0), true);
  assert.equal(summonMonster(battle, 0), true);
  assert.equal(summonMonster(battle, 0), true);
  assert.equal(summonMonster(battle, 0), false);

  assert.equal(player.field.length, 3);
  assert.equal(player.mana, 4);
});

// TEST 5 - Summoning Sickness
test("Newly summoned monster cannot attack", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[0]];

  summonMonster(battle, 0);

  assert.equal(attackPlayer(battle, 0), false);
  assert.equal(enemy.hp, 100);
});

// TEST 6 - Attack Limit
test("Monster can only attack once per turn", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[0]];

  summonMonster(battle, 0);

  endTurn(battle);
  endTurn(battle);

  assert.equal(attackPlayer(battle, 0), true);
  assert.equal(attackPlayer(battle, 0), false);

  assert.equal(enemy.hp, 80);
});

// TEST 7 - Element Advantage
test("Element advantage increases damage by 25%", () => {
  assert.equal(
    getElementMultiplier("fire", "nature"),
    1.25
  );

  assert.equal(
    getElementMultiplier("nature", "thunder"),
    1.25
  );

  assert.equal(
    getElementMultiplier("thunder", "water"),
    1.25
  );

  assert.equal(
    getElementMultiplier("water", "fire"),
    1.25
  );

  assert.equal(
    getElementMultiplier("fire", "water"),
    1
  );
});

// TEST 8 - Direct Attack Protection
test("Player cannot be attacked while field is occupied", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[0]];
  enemy.hand = [cards[2]];

  summonMonster(battle, 0);

  endTurn(battle);
  summonMonster(battle, 0);

  endTurn(battle);

  assert.equal(attackPlayer(battle, 0), false);
  assert.equal(enemy.hp, 100);

  assert.equal(attackMonster(battle, 0, 0), true);
  assert.equal(enemy.field[0].currentHp, 20);
});

// TEST 9 - Damage Spell
test("Fireball deals 20 damage", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[8]];

  assert.equal(castSpell(battle, 0), true);
  assert.equal(enemy.hp, 80);
  assert.equal(player.mana, 0);
  assert.equal(player.graveyard.length, 1);
});

// TEST 10 - Maximum Healing
test("Healing cannot exceed maximum HP", () => {
  const { battle, player } = setupBattle();

  player.hp = 90;
  player.hand = [cards[9]];

  assert.equal(castSpell(battle, 0), true);
  assert.equal(player.hp, 100);
});

// TEST 11 - Attack Equipment
test("Thunder Sword increases monster attack", () => {
  const { battle, player } = setupBattle();

  player.mana = 10;
  player.hand = [cards[0], cards[10]];

  summonMonster(battle, 0);

  assert.equal(equipCard(battle, 0, 0), true);
  assert.equal(player.field[0].currentAttack, 30);
});

// TEST 12 - HP Equipment
test("Nature Shield increases monster HP", () => {
  const { battle, player } = setupBattle();

  player.mana = 10;
  player.hand = [cards[0], cards[11]];

  summonMonster(battle, 0);

  assert.equal(equipCard(battle, 0, 0), true);
  assert.equal(player.field[0].currentHp, 50);
  assert.equal(player.field[0].maxHp, 50);
});

// TEST 13 - Victory Condition
test("Player wins when opponent HP reaches zero", () => {
  const { battle, player, enemy } = setupBattle();

  enemy.hp = 10;
  player.hand = [cards[8]];

  assert.equal(castSpell(battle, 0), true);
  assert.equal(enemy.hp, 0);
  assert.equal(battle.winnerId, player.id);
});

// TEST 14 - Battle End Protection
test("Actions are rejected after battle ends", () => {
  const { battle, player } = setupBattle();

  battle.winnerId = player.id;
  player.hand = [cards[0]];

  assert.equal(summonMonster(battle, 0), false);
  assert.equal(castSpell(battle, 0), false);
  assert.equal(equipCard(battle, 0, 0), false);
  assert.equal(attackPlayer(battle, 0), false);
  assert.equal(attackMonster(battle, 0, 0), false);

  const previousTurn = battle.turn;

  endTurn(battle);

  assert.equal(battle.turn, previousTurn);
});

// TEST 15 - Maximum Mana
test("Maximum mana cannot exceed 10", () => {
  const { battle, player, enemy } = setupBattle();

  for (let i = 0; i < 30; i++) {
    endTurn(battle);
  }

  assert.equal(player.maxMana, 10);
  assert.equal(enemy.maxMana, 10);
});

// TEST 16 - Second Player Bonus
test("Second player receives bonus starting mana", () => {
  const { player, enemy } = setupBattle();

  assert.equal(player.mana, 3);
  assert.equal(player.maxMana, 3);

  assert.equal(enemy.mana, 4);
  assert.equal(enemy.maxMana, 4);
});


// TEST 17 - Counter Attack
test("Defending monster deals counter damage", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[0]];
  enemy.hand = [cards[2]];

  summonMonster(battle, 0);

  endTurn(battle);
  summonMonster(battle, 0);

  endTurn(battle);

  assert.equal(attackMonster(battle, 0, 0), true);

  assert.equal(player.field[0].currentHp, 12);
  assert.equal(enemy.field[0].currentHp, 20);
});

// TEST 18 - Both Monsters Destroyed
test("Both monsters can die during combat", () => {
  const { battle, player, enemy } = setupBattle();

  player.hand = [cards[6]];
  enemy.hand = [cards[6]];

  summonMonster(battle, 0);

  endTurn(battle);
  summonMonster(battle, 0);

  endTurn(battle);

  assert.equal(attackMonster(battle, 0, 0), true);

  assert.equal(player.field.length, 0);
  assert.equal(enemy.field.length, 0);

  assert.equal(player.graveyard.length, 1);
  assert.equal(enemy.graveyard.length, 1);
});


// TEST 19 - Fatigue Damage
test("Empty deck causes fatigue damage", () => {
  const { battle, enemy } = setupBattle();

  enemy.deck = [];

  endTurn(battle);

  assert.equal(enemy.fatigue, 5);
  assert.equal(enemy.hp, 95);
});

// TEST 20 - Increasing Fatigue
test("Fatigue damage increases each turn", () => {
  const { battle, enemy } = setupBattle();

  enemy.deck = [];

  endTurn(battle);
  endTurn(battle);
  endTurn(battle);

  assert.equal(enemy.fatigue, 10);
  assert.equal(enemy.hp, 85);
});

// TEST 21 - Fatigue Defeat
test("Player can lose from fatigue damage", () => {
  const { battle, player, enemy } = setupBattle();

  enemy.deck = [];
  enemy.hp = 5;

  endTurn(battle);

  assert.equal(enemy.hp, 0);
  assert.equal(battle.winnerId, player.id);
});

