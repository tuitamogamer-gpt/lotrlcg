import { cityPlayerAttackBonus } from "../game/city-player-support";
import { landSorrowPlayerAttackBonus } from "../game/land-sorrow-player";
import {
  blackRidersPlayerAttackBonus,
  blackRidersPlayerDefenseBonus,
  blackRidersPlayerUndefendedTargets,
} from "../game/black-riders-player-cards";
import { roadDarkensPlayerDefenseBonus } from "../game/road-darkens-player-cards";
import { druadanForestAttackStat } from "../game/druadan-forest";
import { batch4Scenario } from "../game/batch4-scenarios";
import { stormcallerAttackBonus } from "../game/stormcaller-player";
import { druadanPlayerUndefendedTargets } from "../game/druadan-player-cards";
import { amonPlayerCannotDeclareAttack } from "../game/amon-din-player-cards";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  Check,
  Crown,
  Eye,
  Shield,
  Sword,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { card, imageUrl, name, plain } from "../game/cards";
import { stats } from "../game/engine";
import {
  activeSeat,
  allCharacters,
  attackersFor,
  defendersFor,
  forcedDefenders,
  ownerOf,
  seatName,
} from "../game/table";
import type { Action, Card, GameState, Unit } from "../game/types";
import { StatBadge, StatIcon } from "./stats";
import "./combat-preview.css";

export function DecisionDialog({
  title,
  description,
  children,
  footer,
  onClose,
  onMinimize,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  /** Minimize the decision to inspect the table; it waits until it is restored. */
  onMinimize?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    heading.current?.focus();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    ref.current?.querySelector(".decision-scroll")?.scrollTo(0, 0);
    ref.current?.querySelector(".decision-body")?.scrollTo(0, 0);
  }, [title]);
  return (
    <dialog
      ref={ref}
      className="decision-dialog"
      aria-labelledby={id}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onKeyDown={(e) => {
        if (e.repeat && ["Enter", " "].includes(e.key)) e.preventDefault();
      }}
    >
      <div className="decision-scroll">
        <header className="decision-header">
          <div>
            <h2 ref={heading} tabIndex={-1} id={id}>
              {title}
            </h2>
            {description && <p id={`${id}-description`}>{description}</p>}
          </div>
          {onMinimize && (
            <button
              className="decision-minimize"
              onClick={onMinimize}
              aria-label="Inspect table while deciding"
              title="Minimize this decision to inspect the table"
            >
              <Eye size={17} weight="light" />
              <span>Inspect table</span>
            </button>
          )}
          {onClose && (
            <button
              className="icon-button"
              onClick={onClose}
              aria-label="Close dialog"
            >
              <X size={22} />
            </button>
          )}
        </header>
        <div className="decision-body">{children}</div>
      </div>
      {footer && <footer className="decision-footer">{footer}</footer>}
    </dialog>
  );
}

export function DecisionCard({
  c,
  label = c.name,
  detail,
  selected,
  onSelect,
  inspect,
  children,
  unitId,
}: {
  c: Card;
  unitId?: string;
  label?: string;
  detail?: string;
  selected?: boolean;
  onSelect?: () => void;
  inspect: (c: Card) => void;
  children?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const descriptionId = useId();
  return (
    <div
      data-unit-id={unitId}
      className={`decision-card ${selected ? "is-selected" : ""}`}
    >
      <button
        className="decision-select"
        aria-label={label}
        aria-describedby={detail || children ? descriptionId : undefined}
        aria-pressed={onSelect ? selected : undefined}
        onClick={(e) => {
          if (e.detail < 2) (onSelect ?? (() => inspect(c)))();
        }}
      >
        <span className="decision-face">
          {failed ? (
            <span className="decision-art-fallback">
              <Shield size={32} />
              {c.name}
            </span>
          ) : (
            <img
              src={imageUrl(c)}
              alt={c.name}
              width={424}
              height={600}
              onError={() => setFailed(true)}
            />
          )}
          {selected && (
            <span className="decision-check">
              <Check size={19} weight="bold" />
            </span>
          )}
        </span>
        <strong>{label}</strong>
        {(detail || children) && (
          <span className="decision-card-details" id={descriptionId}>
            {detail && <small>{detail}</small>}
            {children}
          </span>
        )}
      </button>
      <button
        className="decision-inspect"
        aria-label="Open full card"
        aria-description={c.name}
        onClick={() => inspect(c)}
        title={`Inspect ${c.name}`}
      >
        <Eye size={19} /> Inspect
      </button>
    </div>
  );
}

export function DecisionStats({
  s,
  u,
  attackStat = "attack",
  attackContribution = false,
  enemy,
}: {
  s: GameState;
  u: Unit;
  attackStat?: "attack" | "will";
  attackContribution?: boolean;
  enemy?: Unit;
}) {
  const st = stats(s, u);
  return (
    <span className="decision-stats">
      <StatBadge
        kind={attackStat === "will" ? "willpower" : "attack"}
        value={
          st[attackStat] +
          (attackContribution && attackStat === "attack"
            ? stormcallerAttackBonus(s, u) +
              (enemy
                ? cityPlayerAttackBonus(s, u, enemy) +
                  landSorrowPlayerAttackBonus(s, u, enemy) +
                  blackRidersPlayerAttackBonus(s, u, enemy)
                : 0)
            : 0)
        }
        caption
      />
      <StatBadge
        kind="defense"
        value={
          st.defense +
          (enemy && !attackContribution ? defenseBonus(s, u, enemy) : 0)
        }
        caption
      />
      <StatBadge
        kind="health"
        value={Math.max(0, st.health - u.damage)}
        label="Remaining hit points"
        damaged={u.damage > 0}
        caption
      />
    </span>
  );
}

export function ChoiceDialog({
  s,
  choose,
  inspect,
  onMinimize,
}: {
  s: GameState;
  choose: (id: string) => void;
  inspect: (c: Card) => void;
  /** Minimize the choice to inspect the table (the game waits for it). */
  onMinimize?: () => void;
}) {
  const choice = s.choice!;
  const cards = choice.options.filter((o) => o.code);
  const other = choice.options.filter((o) => !o.code);
  // The competitive mode: the other team builds the scenario and resolves
  // the 'opposing team' effects (its choices end with the team's name).
  const team =
    s.epic?.kind === "competitive"
      ? / · (the (?:first|second) team)$/.exec(choice.title)?.[1]
      : undefined;
  return (
    <DecisionDialog
      title={choice.title}
      onMinimize={onMinimize}
      description={plain(choice.description) || "Choose an option to continue."}
      footer={
        <span className="decision-hint">
          {cards.length
            ? "Choose a card to continue. Open full card to read its text first."
            : "Choose an option to continue."}
        </span>
      }
    >
      {s.table && (
        <p className="decision-owner">
          <Crown size={16} />{" "}
          {team
            ? `${team.charAt(0).toUpperCase()}${team.slice(1)}`
            : seatName(s, activeSeat(s))}
          ’s decision
        </p>
      )}
      {!!cards.length && (
        <div className="decision-grid choice-list">
          {cards.map((o) => {
            const unit = allCharacters(s).find((u) => u.id === o.id);
            return (
              <DecisionCard
                key={o.id}
                c={card(o.code!)}
                label={o.label}
                detail={o.detail}
                onSelect={() => choose(o.id)}
                inspect={inspect}
              >
                {unit && <DecisionStats s={s} u={unit} />}
              </DecisionCard>
            );
          })}
        </div>
      )}
      {!!other.length && (
        <div className="decision-options choice-list">
          {other.map((o) => (
            <button
              key={o.id}
              className="decision-select"
              onClick={(e) => {
                if (e.detail < 2) choose(o.id);
              }}
            >
              <span>
                {o.label}
                {o.detail && <small>{o.detail}</small>}
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      )}
    </DecisionDialog>
  );
}

function defenseBonus(s: GameState, u: Unit, enemy: Unit) {
  return (
    blackRidersPlayerDefenseBonus(s, u, enemy) +
    roadDarkensPlayerDefenseBonus(s, u, enemy)
  );
}

// Compare the visible values only. Hidden shadows and later combat effects
// are resolved by the game after the player confirms.
function CombatPreview({
  attack,
  defense,
  willpower,
  selection,
  undefended,
}: {
  attack: number | null;
  defense: number | null;
  willpower: boolean;
  selection: string;
  undefended: boolean;
}) {
  const maximum = Math.max(1, attack ?? 0, defense ?? 0);
  const power = (value: number | null) =>
    ({ "--power": (value ?? 0) / maximum }) as CSSProperties;
  return (
    <div
      className="duel-preview"
      data-ready={!!selection || undefended}
      role="img"
      aria-label={`${willpower ? "Willpower" : "Attack"} ${attack ?? "pending"}, defense ${defense ?? "pending"}`}
    >
      <span className="duel-entry">
        <StatIcon kind={willpower ? "willpower" : "attack"} />
        {willpower ? "Willpower" : "Attack"}
        <b key={attack}>{attack ?? "—"}</b>
      </span>
      <span className="duel-meter" aria-hidden="true">
        <i style={power(attack)} />
        <span
          className="duel-emblem"
          key={undefended ? "undefended" : selection}
        >
          {undefended ? (
            <WarningCircle size={24} />
          ) : (
            <>
              <Sword size={24} />
              <Sword size={24} />
            </>
          )}
        </span>
        <i style={power(defense)} />
      </span>
      <span className="duel-entry">
        <StatIcon kind="defense" />
        Defense
        <b key={defense}>{defense ?? "—"}</b>
      </span>
    </div>
  );
}

export function CombatDialog({
  s,
  enemy,
  dispatch,
  inspect,
  onClose,
}: {
  s: GameState;
  enemy: Unit;
  dispatch: (action: Action) => boolean | undefined;
  inspect: (c: Card) => void;
  onClose: () => void;
}) {
  const defending = s.phase === "defense";
  const [selected, setSelected] = useState<string[]>([]);
  const [undefended, setUndefended] = useState(false);
  const candidates = defending
    ? defendersFor(s, enemy)
    : attackersFor(s, enemy);
  const picked = candidates.filter((u) => selected.includes(u.id));
  const enemyStats = stats(s, enemy);
  const attackStat =
    !defending && batch4Scenario(s).attackStat?.(s, enemy) === "will"
      ? "will"
      : druadanForestAttackStat(s);
  const total = picked.reduce(
    (sum, u) =>
      sum +
      stats(s, u)[defending ? "defense" : attackStat] +
      (!defending && attackStat === "attack"
        ? stormcallerAttackBonus(s, u) +
          cityPlayerAttackBonus(s, u, enemy) +
          landSorrowPlayerAttackBonus(s, u, enemy) +
          blackRidersPlayerAttackBonus(s, u, enemy)
        : 0) +
      (defending ? defenseBonus(s, u, enemy) : 0),
    0,
  );
  const ownAttacker = picked.some((u) => ownerOf(s, u) === activeSeat(s));
  const invalidGroup =
    defending &&
    picked.length > 1 &&
    picked.some((u) => ownerOf(s, u) !== activeSeat(s));
  const canConfirm = defending
    ? (undefended || picked.length > 0) && !invalidGroup
    : ownAttacker && !amonPlayerCannotDeclareAttack(s);
  const ownPower = picked.length || undefended ? total : null;
  const names = picked.map(name).join(" + ");
  const choose = (id: string) => {
    setUndefended(false);
    setSelected((old) =>
      defending && !s.standTogether
        ? [id]
        : old.includes(id)
          ? old.filter((x) => x !== id)
          : [...old, id],
    );
  };
  const confirm = () => {
    const ok = dispatch(
      defending
        ? {
            type: "DEFEND",
            enemyId: enemy.id,
            defenderId: selected[0] ?? null,
            defenderIds: s.standTogether ? selected : undefined,
          }
        : { type: "ATTACK", enemyId: enemy.id, attackerIds: selected },
    );
    if (ok) onClose();
  };
  return (
    <DecisionDialog
      title={defending ? "Choose your defender" : "Choose your attackers"}
      description={
        defending
          ? s.standTogether
            ? "Stand Together: select ready defenders, then confirm."
            : "Select one ready character to stand against this enemy."
          : attackStat === "will"
            ? "Combine current willpower to place progress on the enemy instead of dealing damage."
            : "Select ready characters to combine their attack, then confirm."
      }
      onClose={onClose}
      footer={
        <>
          <div
            className="decision-summary"
            aria-live="polite"
            aria-atomic="true"
            data-unsafe={undefended}
          >
            <CombatPreview
              attack={defending ? enemyStats.attack : ownPower}
              defense={defending ? ownPower : enemyStats.defense}
              willpower={!defending && attackStat === "will"}
              selection={selected.join(",")}
              undefended={undefended}
            />
            <small>
              <b title={names || undefined}>
                {undefended
                  ? "Undefended attack"
                  : !picked.length
                    ? "No character selected"
                    : picked.length > 2
                      ? `${picked.length} ${defending ? "defenders" : "attackers"}`
                      : names}
              </b>
              {" · "}
              {!defending && amonPlayerCannotDeclareAttack(s)
                ? "Hobbit-sense prevents this fellowship from declaring attacks this round."
                : invalidGroup
                  ? "Stand Together requires defenders from your own fellowship."
                  : !defending && picked.length && !ownAttacker
                    ? "Include at least one attacker from your own fellowship."
                    : defending
                      ? "Before shadow effects"
                      : "Before card effects"}
            </small>
          </div>
          <div className="decision-actions">
            <button className="secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="primary"
              disabled={!canConfirm}
              onClick={confirm}
            >
              {defending ? "Resolve enemy attack" : `Attack · ${total} power`}
              <Sword size={18} />
            </button>
          </div>
        </>
      }
    >
      <div
        className="combat-selection"
        data-side={defending ? "defense" : "attack"}
      >
        <aside className="combat-enemy">
          <h3>{defending ? "Attacking enemy" : "Your target"}</h3>
          <DecisionCard c={card(enemy.code)} inspect={inspect}>
            <DecisionStats s={s} u={enemy} />
          </DecisionCard>
          {defending && (
            <p>
              <Shield size={15} /> {enemy.shadows.length} facedown shadow{" "}
              {enemy.shadows.length === 1 ? "card" : "cards"}
            </p>
          )}
        </aside>
        <section className="combat-company">
          <h3>
            {defending ? "Ready defenders" : "Ready attackers"}
            <span>{candidates.length} available</span>
          </h3>
          <div className="decision-grid choice-list">
            {candidates.map((u) => (
              <DecisionCard
                key={u.id}
                c={card(u.code)}
                selected={selected.includes(u.id)}
                onSelect={() => choose(u.id)}
                inspect={inspect}
                detail={
                  s.table
                    ? `${seatName(s, ownerOf(s, u))}’s fellowship`
                    : undefined
                }
              >
                <DecisionStats
                  s={s}
                  u={u}
                  attackStat={!defending ? attackStat : "attack"}
                  attackContribution={!defending}
                  enemy={enemy}
                />
              </DecisionCard>
            ))}
          </div>
          {!candidates.length && (
            <p className="decision-empty">
              No ready characters are available to{" "}
              {defending ? "defend" : "attack"}.
            </p>
          )}
          {defending && !forcedDefenders(s, enemy)?.length && (
            <button
              className={`undefended ${undefended ? "selected" : ""}`}
              aria-pressed={undefended}
              onClick={() => {
                setSelected([]);
                setUndefended(true);
              }}
            >
              <WarningCircle size={22} />
              <span>
                <strong>Leave undefended</strong>
                <small>
                  {s.scenarioId === "encounter-at-amon-din" && s.stage === 2
                    ? "Discard rescued villagers equal to the enemy’s attack instead of damaging a hero."
                    : s.scenarioId === "siege-of-cair-andros" && s.stage === 1
                      ? "All attack damage goes to the lowest-threat Battleground. Excess damage does not carry over."
                      : druadanPlayerUndefendedTargets(s).length
                        ? "Assign all damage to one hero or an eligible White Tower Watchman. Defense does not count."
                        : blackRidersPlayerUndefendedTargets(s).length
                          ? "Assign all damage to one hero or Barliman Butterbur. Defense does not count."
                          : "All attack damage goes to one hero. Its defense does not count."}
                </small>
              </span>
              {undefended && <Check size={19} />}
            </button>
          )}
        </section>
      </div>
    </DecisionDialog>
  );
}
