import assert from "node:assert/strict";
import test from "node:test";
import {
  hasCardText,
  printedFields,
  readingText,
} from "../src/ui/card-reading";
import type { Card } from "../src/game/types";

test("reader keeps zeroes and printed symbols, omits missing stats and respects the current face", () => {
  const face: Card = {
    name: "Example",
    code: "sample",
    type_code: "quest",
    sphere_code: "encounter",
    cost: 2,
    quest: 0,
    printed_stats: { quest: "X" },
    victory: 0,
  };
  assert.deepEqual(printedFields(face), [
    { key: "cost", label: "Stage", value: 2 },
    { key: "quest", label: "Quest points", value: "X" },
    { key: "victory", label: "Victory", value: 0 },
  ]);
  assert.deepEqual(
    printedFields({ ...face, type_code: "hero", threat: 9 })[1],
    {
      key: "threat",
      label: "Threat cost",
      value: 9,
    },
  );
});

test("reader uses plain metadata text and preserves line breaks", () => {
  assert.equal(
    readingText("<b>Action:</b> [lore]<br />[attack]"),
    "Action: Lore\nattack",
  );
  assert.equal(readingText(), "");
});

test("manual text mode requires rules or shadow text on the shown face", () => {
  const card: Card = {
    name: "Example",
    code: "sample",
    type_code: "quest",
    sphere_code: "encounter",
    cost: 1,
    back_text: "Reverse only",
  };
  assert.equal(hasCardText(card), false);
  assert.equal(hasCardText({ ...card, text: "<br/> " }), false);
  assert.equal(hasCardText({ ...card, text: card.back_text }), true);
  assert.equal(hasCardText({ ...card, shadow: "Shadow effect" }), true);
});
