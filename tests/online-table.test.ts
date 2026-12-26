import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  permittedMove,
  readInvitation,
  onlineToken,
} from "../src/ui/online-protocol.ts";
import {
  fireNightSideCount,
  FIRE_NIGHT_SIDE_QUESTS,
} from "../src/game/fire-night-support.ts";
import { STARTERS, playerCards } from "../src/game/cards.ts";
import { createGame } from "../src/game/engine.ts";

const d = STARTERS[0];
function setup() {
  return createGame(8, d.cards, d.heroes, d.id, {
    seats: STARTERS.slice(0, 3).map((p) => ({
      deckId: p.id,
      heroes: p.heroes,
    })),
  });
}

test("private seat links accept only exact room and key pairs", () => {
  const id = "journey-" + onlineToken(),
    key = onlineToken();
  const hash = "#table=" + id + "." + key;
  assert.deepEqual(readInvitation(hash), { id, key });
  assert.deepEqual(readInvitation("https://example.com/game/" + hash), {
    id,
    key,
  });
  assert.equal(readInvitation(hash + ".other"), null);
  assert.equal(readInvitation(hash.slice(0, -1)), null);
  assert.equal(readInvitation("javascript:open()" + hash), null);
  assert.notEqual(key, onlineToken());
});

test("only the assigned active guest can act, while selection is restricted to their seat", () => {
  const s = setup();
  assert(!permittedMove(s, 0, { type: "KEEP" }));
  assert(!permittedMove(s, 1, { type: "KEEP" }));
  assert(!permittedMove(s, 3, { type: "SELECT_SEAT", seat: 3 }));
  assert(permittedMove(s, 1, { type: "SELECT_SEAT", seat: 1 }));
  s.table!.active = 1;
  assert(permittedMove(s, 1, { type: "KEEP" }));
  assert(!permittedMove(s, 2, { type: "KEEP" }));
  assert(!permittedMove(s, 1, { type: "SELECT_SEAT", seat: 0 }));
  for (const a of [
    null,
    { type: "SET_REVIEW_MODE", mode: "all" },
    { type: "ADMIN" },
    { type: "PLAY", id: "1", payment: { a: -2 } },
    { type: "PLAY", id: "1", amount: Infinity },
    { type: "DEFEND", enemyId: "id", defenderId: 27 },
    { type: "ATTACK", enemyId: "id", attackerIds: ["a", "a"] },
    { type: "CONTINUE", stepId: undefined },
    { type: "CHOOSE", id: "pass" },
  ])
    assert(!permittedMove(s, 1, a));
});

test("victory display checks the ten printed player side quests from the runtime registry", () => {
  const reference = JSON.parse(
    readFileSync("src/data/official-player-cards.json", "utf8"),
  );
  const side = reference
    .filter((c: { type_code: string }) => c.type_code === "player-side-quest")
    .map((c: { code: string }) => c.code);
  const s = setup();
  s.victoryCards = [...side, ...FIRE_NIGHT_SIDE_QUESTS, d.heroes[0]];
  assert.equal(
    fireNightSideCount(s),
    side.length + FIRE_NIGHT_SIDE_QUESTS.length,
  );
  assert.deepEqual(
    new Set(
      playerCards
        .filter((c) => c.type_code === "player-side-quest")
        .map((c) => c.code),
    ),
    new Set(side),
  );
});
