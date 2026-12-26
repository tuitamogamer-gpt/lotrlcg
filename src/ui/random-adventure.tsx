import { useState } from "react";
import { ArrowRight, DiceFive } from "@phosphor-icons/react";
import { BUILT_IN_DECKS, type BuiltInDeck } from "../game/built-in-decks";
import { card, imageUrl } from "../game/cards";
import { createGame, RuleError } from "../game/engine";
import { scenario } from "../game/scenarios";
import type { ScenarioId } from "../game/types";
import { landscape } from "./landscapes";
import { Modal } from "./modal";

export interface SoloSetup {
  mode: "classic" | "hotseat";
  deckId: string;
  onPickDeck: (deck: BuiltInDeck) => void;
}

type Draw = { quest: ScenarioId; deck: BuiltInDeck };

/** Draw without replacement. A single search result keeps that quest fixed. */
function drawAdventure(
  quests: ScenarioId[],
  setup: SoloSetup,
  selected: ScenarioId,
  previous?: Draw,
): Draw | null {
  const pool = quests.filter(
    (id) => quests.length === 1 || id !== (previous?.quest ?? selected),
  );
  while (pool.length) {
    const [quest] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    const decks = BUILT_IN_DECKS.filter(
      (deck) => deck.id !== previous?.deck.id && deck.id !== setup.deckId,
    );
    while (decks.length) {
      const [deck] = decks.splice(Math.floor(Math.random() * decks.length), 1);
      try {
        // Exercise the actual scenario restrictions on a disposable game.
        // No app events, save slots or current game state are involved.
        createGame(1, deck.cards, deck.heroes, deck.id, {
          scenarioId: quest,
          guided: true,
          seats:
            setup.mode === "hotseat"
              ? [{ deckId: deck.id, heroes: [...deck.heroes] }]
              : undefined,
        });
        return { quest, deck };
      } catch (error) {
        if (!(error instanceof RuleError)) throw error;
      }
    }
  }
  return null;
}

export function RandomAdventure({
  quests,
  selected,
  setup,
  onChoose,
}: {
  quests: ScenarioId[];
  selected: ScenarioId;
  setup: SoloSetup;
  onChoose: (id: ScenarioId) => void;
}) {
  const [draw, setDraw] = useState<Draw | null>();
  const fixed = quests.length === 1;
  const close = () => setDraw(undefined);
  const roll = () =>
    setDraw(drawAdventure(quests, setup, selected, draw ?? undefined));
  return (
    <>
      <button
        className="random-adventure"
        aria-label={fixed ? "Random deck for this quest" : "Random adventure"}
        aria-haspopup="dialog"
        title={
          fixed
            ? "Preview a random starter deck for this quest"
            : "Preview a random starter deck and a quest from these results"
        }
        onClick={roll}
      >
        <DiceFive size={23} aria-hidden />
        {fixed && "Random deck"}
      </button>
      {draw !== undefined && (
        <Modal
          title="Random adventure"
          className="random-dialog"
          onClose={close}
        >
          {draw ? (
            <>
              <div aria-live="polite" aria-atomic="true">
                <div
                  className="draw-quest"
                  data-landscape={landscape[draw.quest]}
                  key={draw.quest}
                >
                  <strong>{scenario(draw.quest).name}</strong>
                  <span>Difficulty {scenario(draw.quest).difficulty} / 10</span>
                </div>
                <div className="draw-company" key={draw.deck.id}>
                  <div className="draw-heroes">
                    {draw.deck.heroes.map((code) => (
                      <img key={code} src={imageUrl(card(code))} alt="" />
                    ))}
                  </div>
                  <strong>{draw.deck.name}</strong>
                  <span>
                    {draw.deck.heroes
                      .map((code) => card(code).name)
                      .join(" · ")}
                  </span>
                </div>
              </div>
              <div className="modal-actions">
                <button className="secondary" onClick={close}>
                  Cancel
                </button>
                <button className="secondary" onClick={roll}>
                  <DiceFive size={20} aria-hidden /> Reroll
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    close();
                    setup.onPickDeck(draw.deck);
                    onChoose(draw.quest);
                  }}
                >
                  Use setup <ArrowRight size={19} aria-hidden />
                </button>
              </div>
            </>
          ) : (
            <p role="status">
              No other compatible starters found. Try a different quest or
              change your filters.
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
