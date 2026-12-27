import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import {
  alepSetupMode,
  prepareAlepArchive,
  readAlepSources,
} from "../game/alep";
import type { AlepArchive } from "../game/alep";
import type { Card } from "../game/types";
import { normalizeSearchText } from "../search-text";
import { hasReadableReverse } from "./card-reading";

function printingNames(card: Card) {
  const names = new Set<string>();
  if (card.pack_name) names.add(card.pack_name);
  for (const printing of card.packs ?? [])
    if (typeof printing !== "string" && printing.pack_name)
      names.add(printing.pack_name);
  return [...names];
}

function setupLabel(id: string) {
  const { mode, campaign } = alepSetupMode(id);
  const difficulty =
    mode === "campaign" ? "Standard" : mode[0].toUpperCase() + mode.slice(1);
  return `${difficulty} · ${campaign ? "Campaign" : "Standalone"}`;
}

function setupFace(card: Card, side?: string) {
  return side?.toUpperCase() === "B" && hasReadableReverse(card)
    ? { ...card, initialReverse: true }
    : card;
}

// Store only the reviewed references, never the full export or its images.
// A single transaction replaces both the cards and their scenario lists.
function localArchive(value?: AlepArchive | null) {
  return new Promise<AlepArchive | null>((resolve, reject) => {
    const open = indexedDB.open("there-and-back-again.alep", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("library");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(
        "library",
        value === undefined ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("library");
      const request =
        value === undefined
          ? store.get("archive")
          : value === null
            ? store.delete("archive")
            : store.put(value, "archive");
      tx.oncomplete = () =>
        resolve(value === undefined ? (request.result ?? null) : value);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export default function AlepLibrary({
  catalog,
  inspect,
  ready,
}: {
  catalog: Card[];
  inspect: (c: Card) => void;
  ready: boolean;
}) {
  const [archive, setArchive] = useState<AlepArchive | null>(null);
  const [preview, setPreview] = useState<AlepArchive | null>(null);
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState("");
  const [remove, setRemove] = useState(false);
  const [query, setQuery] = useState("");
  const [pack, setPack] = useState("");
  const [limit, setLimit] = useState(36);
  useEffect(() => {
    let live = true;
    localArchive()
      .then(
        (data) => {
          if (live) setArchive(data);
        },
        () => {
          if (live)
            setNotice("Saved ALeP cards could not be read in this browser.");
        },
      )
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, []);

  async function review(files: File[]) {
    setBusy(true);
    setNotice("");
    setRemove(false);
    setPreview(null);
    setQuery("");
    setPack("");
    setLimit(36);
    try {
      const metadata = await fetch("/data-metadata.json", {
        signal: AbortSignal.timeout(15000),
      });
      if (!metadata.ok) throw new Error("The pack index could not be loaded.");
      const index = (await metadata.json()).excluded;
      const sources = await readAlepSources(files);
      setPreview(prepareAlepArchive(sources, index, catalog));
    } catch (error) {
      setNotice(
        error instanceof Error && !(error instanceof SyntaxError)
          ? error.message
          : "Check that every file contains valid JSON.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function save(data: AlepArchive | null) {
    setBusy(true);
    try {
      setArchive(await localArchive(data));
      setPreview(null);
      setRemove(false);
      setNotice(
        data
          ? "ALeP library saved in this browser."
          : "Local ALeP library removed.",
      );
    } catch {
      setNotice("Storage unavailable. Your saved library is unchanged.");
    } finally {
      setBusy(false);
    }
  }
  const current = preview ?? archive;
  const byCode = useMemo(
    () =>
      new Map([...catalog, ...(current?.cards ?? [])].map((c) => [c.code, c])),
    [catalog, current],
  );
  const needle = normalizeSearchText(query);
  const printings = useMemo(
    () => new Map(current?.cards.map((c) => [c.code, printingNames(c)])),
    [current],
  );
  const packs = [...new Set([...printings.values()].flat())].sort();
  const cards =
    current?.cards.filter(
      (c) =>
        (!pack || printings.get(c.code)?.includes(pack)) &&
        normalizeSearchText(
          [
            c.name,
            printings.get(c.code)?.join(" "),
            c.type_code,
            c.code,
            c.traits,
            c.text,
            c.shadow,
            c.back_name,
            c.back_text,
            c.back_shadow,
            c.back_traits,
          ].join(" "),
        ).includes(needle),
    ) ?? [];
  // Older saved lists also have an ID, even if they lack mode metadata.
  const terms = needle.split(" ");
  const lists = (current?.scenarios ?? [])
    .map((s) => ({ ...s, label: setupLabel(s.id) }))
    .filter((s) => {
      if (pack && !s.cards.some((r) => printings.get(r.code)?.includes(pack)))
        return false;
      const text = normalizeSearchText(`${s.name} ${s.id} ${s.label}`);
      return terms.every((term) => text.includes(term));
    });
  return (
    <section className="alep-library" aria-label="Community library">
      <h1>A Long-extended Party</h1>
      <p>
        Read community cards and scenario lists on this device. The official
        collection stays separate. Automated play is unavailable for these
        cards.
      </p>
      <div className="alep-file">
        <label>
          Choose JSON files
          <input
            type="file"
            multiple
            accept=".json,application/json"
            aria-label="Choose ALeP JSON files"
            disabled={busy || !ready}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length) void review(files);
            }}
          />
        </label>
        <span>
          Choose your RingsDB cards and packs or DragnCards export together.
          Preview up to 64 MB locally.
        </span>
      </div>
      <p role="status">
        {busy
          ? "Reading local library…"
          : !ready
            ? "Waiting for the official card index. Return to the library to reload it."
            : notice}
      </p>
      {current && (
        <>
          <div className="library-summary">
            <strong>
              {preview ? "Preview" : "Saved"} · {current.cards.length}{" "}
              {current.cards.length === 1 ? "card" : "cards"} ·{" "}
              {current.scenarios.length}{" "}
              {current.scenarios.length === 1 ? "setup list" : "setup lists"}
            </strong>
            {preview ? (
              <>
                <button
                  disabled={busy}
                  className="primary"
                  onClick={() => void save(preview)}
                >
                  {archive ? "Replace saved ALeP library" : "Save ALeP library"}
                </button>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => {
                    setPreview(null);
                    setNotice("");
                    setQuery("");
                    setPack("");
                  }}
                >
                  Cancel preview
                </button>
              </>
            ) : remove ? (
              <>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => void save(null)}
                >
                  Confirm removal
                </button>
                <button
                  className="text-link"
                  disabled={busy}
                  onClick={() => setRemove(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                className="text-link"
                disabled={busy}
                onClick={() => setRemove(true)}
              >
                Remove local library
              </button>
            )}
          </div>
          <div className="alep-search">
            <label className="search-field">
              <MagnifyingGlass size={18} />
              <input
                type="search"
                disabled={busy}
                aria-label="Search ALeP"
                placeholder="Card, rules, pack, scenario or mode…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(36);
                }}
              />
            </label>
            {packs.length > 1 && (
              <select
                aria-label="ALeP pack"
                disabled={busy}
                value={pack}
                onChange={(event) => {
                  setPack(event.target.value);
                  setLimit(36);
                }}
              >
                <option value="">All packs</option>
                {packs.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </div>
          {lists.length > 0 && <h2>Scenario lists</h2>}
          {lists.map((s) => (
            <details key={s.id}>
              <summary>
                {s.name.replace(/\s+\((Easy|Nightmare)\)$/i, "")}{" "}
                <small>
                  · {s.label} · {s.id}
                </small>
              </summary>
              {s.cards.map((r, i) => {
                const c = byCode.get(r.code);
                return (
                  <div className="deck-row" key={i}>
                    <button
                      className="deck-card-link"
                      disabled={!c}
                      onClick={() => c && inspect(setupFace(c, r.side))}
                    >
                      {c?.name ?? r.code} {r.side} × {r.quantity}
                    </button>
                    <span>
                      {r.section
                        .replace(/^shared/, "")
                        .replace(/([a-z])([A-Z])/g, "$1 $2")}
                    </span>
                  </div>
                );
              })}
            </details>
          ))}
          {cards.length > 0 && <h2>Cards · {cards.length}</h2>}
          <div className="published-products">
            {cards.slice(0, limit).map((c) => (
              <button
                key={c.code}
                className="published-product"
                onClick={() => inspect(c)}
              >
                <span className="published-product-kind">
                  {c.type_code} · {c.sphere_code}
                </span>
                <strong>{c.name}</strong>
                <span>{printings.get(c.code)?.join(" · ")}</span>
              </button>
            ))}
          </div>
          {cards.length > limit && (
            <button
              className="secondary load-more"
              onClick={() => setLimit((n) => n + 36)}
            >
              Show more cards
            </button>
          )}
          {!lists.length && !cards.length && (
            <p>No matching cards or setups.</p>
          )}
        </>
      )}
    </section>
  );
}
