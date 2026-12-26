import { useState } from "react";
import {
  CHECKPOINT_LIMIT,
  readCheckpoints,
  storeCheckpoints,
} from "./checkpoints";
import { MAX_CUSTOM_DECKS, type CustomDeck } from "../game/decks";
import { scenario } from "../game/scenarios";
import { CAMPAIGN_SHELF_LIMIT, type ShelvedCampaign } from "./campaign-shelf";
import { Modal } from "./modal";
import { FAVORITES_KEY } from "./quest-favorites";
import { RECORD_LIMIT } from "./records";
import { planProgressImport, storeProgressImport } from "./recovery-progress";
import {
  planShelfImport,
  type RecoveryCandidate,
  type RecoveryImport,
} from "./save-recovery";

function ProgressReview({
  imported,
  onProgress,
}: {
  imported: RecoveryImport;
  onProgress: () => void;
}) {
  const [plans] = useState(() => planProgressImport(imported));
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  if (!plans.length) return null;
  return (
    <section className="preference-section recovery-progress">
      <h3>Journey progress</h3>
      <p>
        Add these separately before restoring an adventure. Existing progress
        and active games stay on this device.
      </p>
      {plans.map((plan) => (
        <div key={plan.key}>
          {plan.blocked ? (
            <p role="alert">
              Could not read your local {plan.label}. They will be kept intact.
            </p>
          ) : saved.includes(plan.key) ? (
            <p role="status">
              Added {plan.label} ({plan.count}).
            </p>
          ) : plan.count ? (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                try {
                  if (!storeProgressImport(plan)) return;
                } catch (e) {
                  setError((e as Error).message);
                  return;
                }
                setError("");
                setSaved((keys) => [...keys, plan.key]);
                if (plan.key === FAVORITES_KEY)
                  window.dispatchEvent(new Event(FAVORITES_KEY));
                onProgress();
              }}
            >
              Add {plan.label} ({plan.count})
            </button>
          ) : !plan.overflow ? (
            <p>All {plan.label} are already on this device.</p>
          ) : null}
          {plan.overflow > 0 && (
            <p>
              Your history holds {RECORD_LIMIT} games. Keeping all local records
              and skipping {plan.overflow} older games from this backup.
            </p>
          )}
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export function RecoveryChooser({
  imported,
  decks,
  campaigns,
  onRestore,
  onProgress,
  onClose,
}: {
  imported: RecoveryImport;
  decks: CustomDeck[];
  campaigns: ShelvedCampaign[];
  onRestore: (
    candidate: RecoveryCandidate | null,
    decks: CustomDeck[],
    campaigns: ShelvedCampaign[],
  ) => void;
  onProgress: () => void;
  onClose: () => void;
}) {
  const deckPlan = planShelfImport(decks, imported.decks, MAX_CUSTOM_DECKS);
  const campaignPlan = planShelfImport(
    campaigns,
    imported.shelf,
    CAMPAIGN_SHELF_LIMIT,
  );
  const both = imported.candidates.length > 1;
  const single = imported.candidates.length === 1;
  const newDecks = deckPlan.additions;
  const newCampaigns = campaignPlan.additions;
  const [copies, setCopies] = useState(() => readCheckpoints());
  const [copyMessage, setCopyMessage] = useState("");
  const copyPlan = planShelfImport(
    copies.items,
    imported.checkpoints,
    CHECKPOINT_LIMIT,
  );
  const duplicates = deckPlan.duplicates + campaignPlan.duplicates;
  return (
    <Modal
      title={both ? "Choose an adventure to restore" : "Review your backup"}
      className="recovery-chooser"
      onClose={onClose}
    >
      {both && (
        <p>
          Restoring both replaces the normal and campaign saves on this device.
          Choose which adventure to open.
        </p>
      )}
      {single && (
        <p>
          Restoring this adventure replaces the {imported.candidates[0].mode}{" "}
          save on this device. The other game mode stays unchanged.
        </p>
      )}
      {(newDecks.length > 0 || newCampaigns.length > 0) && (
        <p>
          {both || single
            ? "Restoring an adventure also adds these decks and saved campaigns."
            : "Your active adventures stay unchanged."}{" "}
          Existing decks and saved campaigns are kept.
        </p>
      )}
      {newDecks.length > 0 && (
        <details>
          <summary>Custom decks to add ({newDecks.length})</summary>
          <ul style={{ overflowWrap: "anywhere" }}>
            {newDecks.map((deck) => (
              <li key={deck.id}>{deck.name.trim() || "Untitled draft"}</li>
            ))}
          </ul>
        </details>
      )}
      {newCampaigns.length > 0 && (
        <details>
          <summary>Saved campaigns to add ({newCampaigns.length})</summary>
          <ul>
            {newCampaigns.map(({ id, game }) => (
              <li key={id}>
                {scenario(game.scenarioId).shortName} · Round {game.round || 1}
              </li>
            ))}
          </ul>
        </details>
      )}
      {duplicates > 0 && (
        <p>
          Skipping {duplicates} matching {duplicates === 1 ? "ID" : "IDs"}.
          Local versions take priority.
        </p>
      )}
      {deckPlan.overflow > 0 && (
        <p>
          The deck shelf holds {MAX_CUSTOM_DECKS} decks. Skipping{" "}
          {deckPlan.overflow} that will not fit.
        </p>
      )}
      {campaignPlan.overflow > 0 && (
        <p>
          The campaign shelf holds {CAMPAIGN_SHELF_LIMIT} campaigns. Skipping{" "}
          {campaignPlan.overflow} that will not fit.
        </p>
      )}
      <ProgressReview imported={imported} onProgress={onProgress} />
      {imported.checkpoints.length > 0 && (
        <section className="preference-section">
          <h3>Checkpoints</h3>
          <p>
            Import these separately before restoring an adventure. Your active
            games stay unchanged.
          </p>
          {copies.blocked ? (
            <p role="alert">
              The current checkpoints could not be read. They will be kept
              intact.
            </p>
          ) : (
            <>
              {!!copyPlan.duplicates && (
                <p>{copyPlan.duplicates} already on this device.</p>
              )}
              {!!copyPlan.overflow && (
                <p>Skipping {copyPlan.overflow} that will not fit.</p>
              )}
              {!!copyPlan.additions.length && (
                <>
                  <ul style={{ overflowWrap: "anywhere" }}>
                    {copyPlan.additions.map((c) => (
                      <li key={c.id}>
                        {c.name} · {scenario(c.game.scenarioId).shortName}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      try {
                        setCopies(
                          storeCheckpoints(copies, [
                            ...copyPlan.additions,
                            ...copies.items,
                          ]),
                        );
                        setCopyMessage(
                          "Checkpoints added. You can close this review or restore an adventure.",
                        );
                      } catch (err) {
                        setCopyMessage((err as Error).message);
                      }
                    }}
                  >
                    Add checkpoints ({copyPlan.additions.length})
                  </button>
                </>
              )}
            </>
          )}
          <p role="status">{copyMessage}</p>
        </section>
      )}
      {imported.issues.map(({ key, message }, index) => (
        <p key={`${key}-${index}`}>{message}</p>
      ))}
      <div className="modal-actions">
        {imported.candidates.map((candidate) => (
          <button
            key={candidate.key}
            className="secondary"
            onClick={() => onRestore(candidate, newDecks, newCampaigns)}
          >
            {both ? "Restore both and open" : "Restore"} {candidate.mode}{" "}
            adventure
            <small>
              {scenario(candidate.game.scenarioId).shortName} · Round{" "}
              {candidate.game.round || 1}
            </small>
          </button>
        ))}
        {newDecks.length > 0 && (
          <button
            className="secondary"
            onClick={() => onRestore(null, newDecks, [])}
          >
            Add decks only
            <small>Keep all adventures and campaigns unchanged</small>
          </button>
        )}
        {newCampaigns.length > 0 && (
          <button
            className="secondary"
            onClick={() => onRestore(null, [], newCampaigns)}
          >
            Add saved campaigns only
            <small>Keep active adventures and decks unchanged</small>
          </button>
        )}
      </div>
    </Modal>
  );
}
