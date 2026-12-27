import assert from "node:assert/strict";
import test from "node:test";
import { applyAction } from "../src/game/engine";
import { flush } from "../src/game/effects";
import { HD } from "../src/game/helms-deep";
import { PELENNOR_FIELDS_HOOKS, PF } from "../src/game/pelennor-fields";
import { allEngaged, seatView } from "../src/game/table";
import * as Helm from "./helms-deep-fixtures";
import * as Fields from "./pelennor-fields-fixtures";

test("Reckless Hate and Night Without End do not re-enter staging or spring Ranger Spikes on an already staged attacker", () => {
  let s = Helm.base();
  const warrior = Helm.stage(s, HD.warrior);
  const trap = Helm.stage(s, "05017");
  const [defender] = Helm.allies(s, ["01013"]);
  s.phase = "quest";
  s.encounterDeck = [HD.hate, HD.night, HD.postern];
  s.queue.push({ kind: "reveal", player: 0 });
  flush(s);
  assert.equal(s.combat?.enemyId, warrior.id);
  assert.ok(s.combat?.immediate);
  s = Helm.choose(s, defender.id);
  s = Helm.settle(s);
  const staged = s.staging.filter((u) => u.id === warrior.id);
  assert.equal(staged.length, 1);
  assert.ok(s.staging.some((u) => u.id === trap.id));
  assert.equal(staged[0].attachments.length, 0);
  assert.equal(
    s.encounterDiscard.filter((code) => code === HD.night).length,
    1,
  );
  Helm.reload(s);
});

test("Night Without End triggers Ranger Spikes once when an engaged enemy returns", () => {
  let s = Helm.base();
  const hillman = Helm.engaged(s, HD.hillman);
  const trap = Helm.stage(s, "05017");
  const [guard] = Helm.allies(s, ["01013"]);
  hillman.shadows = [HD.night];
  s.phase = "defense";
  s = applyAction(Helm.reload(s), {
    type: "DEFEND",
    enemyId: hillman.id,
    defenderId: guard.id,
  });
  s = Helm.settle(s);
  assert.equal(s.engaged.length, 0);
  const staged = s.staging.filter((x) => x.id === hillman.id);
  assert.equal(staged.length, 1);
  assert.deepEqual(
    staged[0].attachments.map((a) => a.id),
    [trap.id],
  );
  assert.ok(!s.staging.some((x) => x.id === trap.id));
  assert.equal(
    s.encounterDiscard.filter((code) => code === HD.night).length,
    1,
  );
  Helm.reload(s);
});

test("Grond and Morgul Captain return the Witch-king from the engaged seat when a different player loses a defender", () => {
  let s = Fields.base(2, 5);
  Fields.fromAside(s, PF.minasTirith);
  const grond = Fields.fromAside(s, PF.grond);
  const witch = Fields.fromAside(s, PF.witchKing, true);
  s.staging = s.staging.filter((u) => u.id !== witch.id);
  s.engaged.push(witch);
  const [first] = Fields.allies(s, ["01013"], 0);
  const [second] = Fields.allies(s, ["01013"], 1);
  s.phase = "travel";
  s.encounterDeck = [PF.field, PF.captain, PF.field];
  // Resolve the travel cost in isolation, before encounter checks can engage it again.
  s.queue.push(...PELENNOR_FIELDS_HOOKS.travelEffects!(s, grond)!);
  flush(s);
  assert.equal(s.combat?.attackPlayer, 0);
  s = Fields.choose(s, first.id);
  assert.equal(s.combat?.attackPlayer, 1);
  assert.ok(seatView(s, 0).engaged.some((x) => x.id === witch.id));
  s = Fields.choose(s, second.id);
  assert.ok(seatView(s, 1).discard.includes(second.code));
  assert.equal(s.staging.filter((x) => x.id === witch.id).length, 1);
  assert.ok(!allEngaged(s).some((x) => x.id === witch.id));
  assert.equal(s.encounterDiscard.filter((c) => c === PF.captain).length, 1);
  Fields.reload(s);
});
