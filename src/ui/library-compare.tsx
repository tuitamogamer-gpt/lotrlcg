import { Eye } from "@phosphor-icons/react";
import type { Card } from "../game/types";
import { cards, plain } from "../game/cards";
import { normalizeSearchText } from "../search-text";
import { Art } from "./card-art";
import { Modal } from "./modal";
import "./library-compare.css";

// Normalize once when the snapshot changes, not on each keystroke.
export function indexCards(catalog: Card[]) {
  return catalog.map((card) => ({
    card,
    name: normalizeSearchText(card.name),
    words: normalizeSearchText(
      [
        card.name,
        card.traits,
        card.pack_name,
        card.encounter_set,
        card.code,
        card.type_code,
        card.sphere_code,
        card.text,
        card.shadow,
        card.back_name,
        card.back_text,
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/<[^>]*>/g, ""),
    ),
  }));
}

export function findCards(index: ReturnType<typeof indexCards>, query: string) {
  const phrase = normalizeSearchText(query);
  if (!phrase) return index.map((entry) => entry.card);
  const terms = phrase.split(" ");
  const titles: Card[] = [];
  const others: Card[] = [];
  for (const { card, name, words } of index) {
    if (card.code.toLowerCase() === phrase || name.includes(phrase))
      titles.push(card);
    else if (terms.every((term) => words.includes(term))) others.push(card);
  }
  return [...titles, ...others];
}

const stats = [
  ["Threat cost", "threat", "hero"],
  ["Threat", "threat", "encounter"],
  ["Cost", "cost", "player"],
  ["Stage", "cost", "quest"],
  ["Willpower", "willpower"],
  ["Attack", "attack"],
  ["Defense", "defense"],
  ["Hit points", "health"],
  ["Engagement", "engagement"],
  ["Quest points", "quest"],
  ["Victory", "victory"],
] as const;

const details: [string, (card: Card) => string | undefined][] = [
  ["Traits", (c) => c.traits],
  ["Abilities", (c) => plain(c.text)],
  ["Shadow", (c) => plain(c.shadow)],
  ["Other face", (c) => plain(c.back_text)],
  ["Release", (c) => c.pack_name],
  ["Encounter set", (c) => c.encounter_set],
];

export function CardComparison({
  pair,
  inspect,
  onClose,
}: {
  pair: Card[];
  inspect: (card: Card) => void;
  onClose: () => void;
}) {
  const definitions = pair.map((c) =>
    c.type_code === "rules" ? (cards[c.code] ?? c) : c,
  );
  return (
    <Modal
      title="Compare cards"
      wide
      className="library-comparison"
      onClose={onClose}
    >
      <div className="comparison-covers">
        {pair.map((c) => (
          <button
            key={c.code}
            onClick={() => inspect(c)}
            aria-label={`Inspect ${c.name} · ${c.pack_name ?? c.code}`}
          >
            <Art c={c} />
            <strong>
              <Eye size={16} /> {c.name}
            </strong>
            <span>
              {c.type_code.replace(/[-_]/g, " ")} · {c.sphere_code || "neutral"}
            </span>
          </button>
        ))}
      </div>
      <dl className="comparison-list">
        {stats.map(([label, key, purpose]) => {
          const values = definitions.map((c) => {
            if (purpose === "hero" && c.type_code !== "hero") return;
            if (purpose === "encounter" && c.type_code === "hero") return;
            if (purpose === "player" && c.type_code === "quest") return;
            if (purpose === "quest" && c.type_code !== "quest") return;
            return c.printed_stats?.[key] ?? c[key];
          });
          if (values.every((value) => value == null || value === ""))
            return null;
          return (
            <div className="comparison-stat" key={label}>
              <dt>{label}</dt>
              {values.map((value, i) => (
                <dd
                  key={pair[i].code}
                  aria-label={`${pair[i].name} ${value ?? "—"}`}
                >
                  {value ?? "—"}
                </dd>
              ))}
            </div>
          );
        })}
        {details.map(([label, get]) => {
          const values = definitions.map(get);
          if (!values.some(Boolean)) return null;
          return (
            <div className="comparison-detail" key={label}>
              <dt>{label}</dt>
              {values.map((value, i) => (
                <dd
                  key={pair[i].code}
                  aria-label={`${pair[i].name} ${value || "—"}`}
                >
                  {value || "—"}
                </dd>
              ))}
            </div>
          );
        })}
      </dl>
    </Modal>
  );
}
