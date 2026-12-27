import { useContext, useEffect, useState } from "react";
import {
  BookOpen,
  Crown,
  Diamond,
  Feather,
  Leaf,
  Sword,
  Tree,
} from "@phosphor-icons/react";
import { imageUrl, cachedImageSource } from "../game/cards";
import type { Card } from "../game/types";
import {
  CardPresentation,
  PreferCardText,
  hasCardText,
  printedFields,
  readingText,
} from "./card-reading";
import "./card-reading.css";

export function Sphere({ sphere }: { sphere: string }) {
  const I =
    sphere === "leadership"
      ? Crown
      : sphere === "spirit"
        ? Feather
        : sphere === "tactics"
          ? Sword
          : sphere === "lore"
            ? Leaf
            : Diamond;
  return (
    <I
      weight="duotone"
      className={`sphere-${sphere}`}
      size={16}
      aria-label={sphere}
    />
  );
}

function TextFace({
  c,
  className,
  unavailable,
}: {
  c: Card;
  className: string;
  unavailable: boolean;
}) {
  const mode = useContext(CardPresentation);
  const type = c.type_code.replaceAll("-", " ");
  const heading = [type, c.sphere_code].filter(Boolean).join(" · ");
  if (mode === "thumbnail")
    return (
      <div
        className={`art-fallback compact-face ${className}`}
        data-card-code={c.code}
        role="img"
        aria-label={c.name}
      >
        <Tree size={32} aria-hidden="true" />
        <span>{c.name}</span>
      </div>
    );

  const fields = printedFields(c);
  const rules = readingText(c.text);
  const shadow = readingText(c.shadow);
  if (mode === "inspect")
    return (
      <span
        className={`reading-preview ${className}`}
        data-card-code={c.code}
        aria-hidden="true"
      >
        <BookOpen size={26} weight="duotone" />
        <span className="reading-type">{heading}</span>
        <strong>{c.name}</strong>
        {fields.length > 0 && (
          <span className="reading-summary">
            {fields
              .slice(0, 2)
              .map(({ label, value }) => `${label} ${value}`)
              .join(" · ")}
          </span>
        )}
        {rules && <span className="reading-excerpt">{rules}</span>}
        <span className="reading-prompt">Enlarge card</span>
      </span>
    );

  const position = (c as Card & { position?: number | string }).position;
  return (
    <article
      className="card-reading"
      aria-label={c.name}
      data-card-code={c.code}
      data-face={mode}
    >
      <header>
        <div className="reading-type">
          <Sphere sphere={c.sphere_code} /> {heading}
        </div>
        <h3>{c.name}</h3>
        {c.traits && <p className="reading-traits">{readingText(c.traits)}</p>}
      </header>
      {fields.length > 0 && (
        <dl aria-label="Printed values">
          {fields.map(({ key, label, value }) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {rules && <p className="reading-rules">{rules}</p>}
      {shadow && <p className="reading-shadow">{shadow}</p>}
      {!rules && !shadow && (
        <p className="reading-empty">
          No rules text is recorded for this face.
        </p>
      )}
      <footer>
        {c.pack_name && (
          <span>
            {c.pack_name}
            {position != null && ` · #${position}`}
          </span>
        )}
        <span>
          {unavailable ? "Text view · Image unavailable" : "Text view"}
        </span>
      </footer>
    </article>
  );
}

export function Art({
  c,
  className = "",
  imageSrc,
}: {
  c: Card;
  className?: string;
  imageSrc?: string;
}) {
  const source = cachedImageSource(imageSrc) ?? imageUrl(c);
  const presentation = useContext(CardPresentation);
  const preferText = useContext(PreferCardText);
  const canRead =
    (presentation === "front" || presentation === "reverse") && hasCardText(c);
  const reading = preferText && canRead;
  const [failedSource, setFailedSource] = useState<string | null>(() =>
    source.startsWith("https://") &&
    typeof navigator !== "undefined" &&
    navigator.onLine === false
      ? source
      : null,
  );
  useEffect(() => {
    if (failedSource !== source) return;
    const retry = () => setFailedSource(null);
    window.addEventListener("online", retry, { once: true });
    return () => window.removeEventListener("online", retry);
  }, [failedSource, source]);
  // Local add-on files contain text only. Keep them off remote image hosts.
  return c.official === false || failedSource === source ? (
    <TextFace c={c} className={className} unavailable />
  ) : (
    <>
      <img
        key={source}
        src={source}
        alt={c.name}
        data-card-code={c.code}
        data-readable={canRead || undefined}
        hidden={reading}
        loading={reading ? "eager" : "lazy"}
        className={className}
        onError={() => setFailedSource(source)}
      />
      {reading && <TextFace c={c} className={className} unavailable={false} />}
    </>
  );
}
