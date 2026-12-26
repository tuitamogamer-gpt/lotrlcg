import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { card, imageUrl } from "../game/cards";
import type { Action, GameState, Unit } from "../game/types";
import { clashForStep, type Clash } from "./battle-impact";
import { useReducedMotion } from "./use-reduced-motion";
import "./action-motion.css";

type Spot = { x: number; y: number; w: number; h: number };
type Actor = { code: string; id?: string; from?: Spot };
type Play = Actor & { target?: string; payers: Spot[] };
type Battle = { clash: Clash; strikers: Actor[]; receiver: Actor };
type Cue = { state: GameState; play?: Play; battle?: Battle };

function unitFace(id?: string) {
  if (!id) return null;
  const value = CSS.escape(id);
  return document.querySelector<HTMLElement>(
    `.table-page [data-table-unit="${value}"],.table-page [data-attachment-id="${value}"]`,
  );
}

// Ignore a clipped card rather than drawing on top of another row or seat.
function spot(element: Element | null): Spot | undefined {
  if (!element) return;
  const r = element.getBoundingClientRect();
  const x = r.x + r.width / 2,
    y = r.y + r.height / 2;
  if (
    !r.width ||
    !r.height ||
    x < 0 ||
    x > innerWidth ||
    y < 0 ||
    y > innerHeight
  )
    return;
  const row = element
    .closest(".hand-cards,.engaged-zone,.fellowship-zone,.encounter-zone")
    ?.getBoundingClientRect();
  if (row && (x < row.left || x > row.right || y < row.top || y > row.bottom))
    return;
  return { x, y, w: r.width, h: r.height };
}

function revealArrival(el: HTMLElement | null) {
  const row = el?.closest<HTMLElement>(".fellowship-zone");
  if (!row || !el || row.scrollWidth <= row.clientWidth) return;
  const r = el.getBoundingClientRect(),
    box = row.getBoundingClientRect();
  const offset =
    r.right > box.right - 8
      ? r.right - box.right + 12
      : r.left < box.left + 8
        ? r.left - box.left - 12
        : 0;
  if (offset) row.scrollBy({ left: offset, behavior: "instant" });
}

function capture(
  before: GameState,
  state: GameState,
  action: Action,
  source: Unit | null,
): Cue | undefined {
  const entries =
    state.flow?.history.filter(
      (step) => step.id >= (before.flow?.nextId ?? Infinity),
    ) ?? [];
  const clash = entries.reverse().map(clashForStep).find(Boolean);
  if (clash) {
    const actor = (c: Clash["attackers"][number]): Actor => ({
      code: c.code,
      id: c.instanceId,
      from: spot(unitFace(c.instanceId)),
    });
    return {
      state,
      battle: {
        clash,
        strikers: clash.attackers.map(actor),
        receiver: actor(clash.targets[0]),
      },
    };
  }
  if (
    action.type !== "PLAY" &&
    action.type !== "PLAY_DECK" &&
    action.type !== "PLAY_DISCARD"
  )
    return;
  const u =
    action.type === "PLAY"
      ? before.hand.find((c) => c.id === action.id)
      : source;
  if (!u || (action.type === "PLAY" && state.hand.some((c) => c.id === u.id)))
    return;
  const face =
    action.type === "PLAY"
      ? document.querySelector(
          `.hand-card[data-motion-card="${CSS.escape(u.id)}"] .hand-art`,
        )
      : null;
  const from = spot(face) ?? spot(document.querySelector(".play-source img"));
  const payers = Object.entries(action.payment ?? {}).flatMap(([id, paid]) => {
    if (!paid) return [];
    const el = unitFace(id);
    const at = spot(el?.querySelector(".token-resource") ?? el);
    return at ? [at] : [];
  });
  return {
    state,
    play: { code: u.code, id: u.id, target: action.target, from, payers },
  };
}

export function useActionMotion(
  game: GameState | null,
  active: boolean,
  reviewing: boolean,
) {
  const reduced = useReducedMotion();
  const pending = useRef<Cue | null>(null);
  const [live, setLive] = useState<number | null>(null);
  useEffect(() => {
    if (
      !active ||
      reduced ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    for (const name of ["steel-strike", "gilded-wind"]) {
      const img = new Image();
      img.src = `/motion/${name}.webp`;
      void img.decode().catch(() => {});
    }
  }, [active, reduced]);
  function accepted(
    before: GameState,
    next: GameState,
    action: Action,
    source: Unit | null,
  ) {
    // Snapshot coordinates while even a just-defeated unit is still mounted.
    pending.current = capture(before, next, action, source) ?? null;
    setLive(
      pending.current && !reduced ? (next.flow?.pending?.id ?? null) : null,
    );
  }
  useLayoutEffect(() => {
    const cue = pending.current;
    pending.current = null;
    if (!active || !reviewing || !cue || cue.state !== game) setLive(null);
    if (!active || !cue || cue.state !== game || document.hidden) return;
    if (cue.play)
      revealArrival(unitFace(cue.play.id) ?? unitFace(cue.play.target));
    if (
      reduced ||
      game.flow?.pending ||
      game.choice ||
      game.status !== "playing" ||
      !Element.prototype.animate
    )
      return;
    return perform(cue);
  }, [game, active, reduced, reviewing]);
  return {
    accepted,
    live: !reduced && live !== null && live === game?.flow?.pending?.id,
  };
}

// One short presentation per accepted action. Never await a tween in the
// rules path. Coordinates are disposable on resize, interruption or undo.
function perform(cue: Cue) {
  const layer = document.createElement("div");
  layer.className = "action-stage";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  const animations: Animation[] = [];
  const node = (kind: string, at: Spot, width = at.w, height = at.h) => {
    const el = document.createElement("div");
    el.className = kind;
    Object.assign(el.style, {
      left: `${at.x - width / 2}px`,
      top: `${at.y - height / 2}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    layer.append(el);
    return el;
  };
  const animate = (
    el: Element,
    keys: Keyframe[],
    duration: number,
    delay = 0,
  ) => {
    animations.push(
      el.animate(keys, { duration, delay, fill: "both", easing: "linear" }),
    );
  };
  const face = (actor: Actor, at: Spot, width: number) => {
    const el = node("action-flight", at, width, (width * 600) / 424);
    el.style.backgroundImage = `url("${imageUrl(card(actor.code))}")`;
    return el;
  };
  const center = {
    x: innerWidth * 0.5,
    y: innerHeight * 0.48,
    w: Math.min(148, innerWidth * 0.31),
    h: 165,
  };
  const burst = (at: Spot, size: number, kind: string, delay: number) => {
    const el = node(`action-burst burst-${kind}`, at, size, size);
    el.style.setProperty("--contact", `${delay}ms`);
  };
  const move = (x: number, y: number, angle: number, scale = 1) =>
    `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${scale})`;
  const { play, battle } = cue;
  if (play) {
    layer.dataset.motion = "play";
    const landing = unitFace(play.id);
    const host = unitFace(play.target);
    const event = card(play.code).type_code === "event";
    const onBoard = spot(landing);
    const discard = spot(document.querySelector(".player-decks .discard-card"));
    const to = onBoard ?? spot(host) ?? center;
    const from = play.from ?? { ...center, y: innerHeight * 0.84 };
    const w = Math.max(80, Math.min(center.w * 1.12, Math.max(to.w, from.w)));
    const dx = from.x - to.x,
      dy = from.y - to.y;
    const atRest = Math.min(1.35, to.w / w);
    const cardFace = face(play, to, w);
    const end =
      event && discard
        ? move(discard.x - to.x, discard.y - to.y, 12, discard.w / w)
        : move(0, 0, 0, atRest);
    const stop = onBoard?.w ? 0.62 : 0.48;
    // A lifted arc with a soft landing. Events hang for a beat then travel to discard.
    animate(
      cardFace,
      [
        {
          transform: move(dx, dy, -7, Math.min(1.15, from.w / w)),
          opacity: 0.85,
          easing: "cubic-bezier(.23,.7,.34,1)",
        },
        {
          transform: move(dx * 0.48, dy * 0.45 - 48, -3, 1.1),
          opacity: 1,
          offset: stop * 0.53,
          easing: "cubic-bezier(.52,.06,.65,1)",
        },
        {
          transform: move(0, 0, 1, onBoard ? atRest : 1),
          opacity: 1,
          offset: stop,
        },
        {
          transform: move(0, 0, 0, onBoard ? atRest : 1),
          opacity: onBoard ? 0 : 1,
          offset: onBoard ? 0.69 : 0.74,
          easing: "ease-in",
        },
        { transform: end, opacity: 0 },
      ],
      onBoard ? 780 : 1000,
    );
    if (landing && onBoard)
      animate(
        landing,
        [{ opacity: 0 }, { opacity: 0, offset: 0.82 }, { opacity: 1 }],
        530,
      );
    play.payers.forEach((p, i) => {
      const coin = node("action-coin", p, 17, 17);
      animate(
        coin,
        [
          { transform: "none", opacity: 0 },
          { offset: 0.18, transform: move(0, -12, 0, 1.25), opacity: 1 },
          {
            offset: 0.62,
            transform: move((to.x - p.x) * 0.43, (to.y - p.y) * 0.5 - 46, 80),
            opacity: 1,
          },
          { transform: move(to.x - p.x, to.y - p.y, 190, 0.4), opacity: 0 },
        ],
        390,
        Math.min(90, i * 36),
      );
    });
    burst(to, Math.max(180, Math.min(370, w * 2.35)), "play", 385);
    if (host && spot(host))
      animate(
        host,
        [
          { filter: "brightness(1)" },
          { filter: "brightness(1.6) saturate(1.3)", offset: 0.22 },
          { filter: "brightness(1)" },
        ],
        510,
        420,
      );
  }
  if (battle) {
    const { receiver, strikers, clash } = battle;
    layer.dataset.motion = "combat";
    layer.dataset.impact = clash.kind;
    const target = unitFace(receiver.id);
    const shown = spot(target);
    const to = shown ?? receiver.from ?? { ...center, x: innerWidth * 0.69 };
    const width = Math.min(center.w, innerWidth * 0.24);
    const blocked = clash.kind === "blocked";
    const removed = clash.kind === "defeated";
    const recipient =
      target && shown ? target : face(receiver, to, Math.min(to.w, width));
    const incoming = strikers.filter((a) => a.from);
    (incoming.length ? incoming : [strikers[0]])
      .slice(0, 5)
      .forEach((a, i, group) => {
        const from = a.from ?? { ...center, x: innerWidth * 0.25 };
        const x = to.x - from.x,
          y = to.y - from.y;
        const length = Math.hypot(x, y) || 1;
        const dir = x < 0 ? -1 : 1;
        const origin = unitFace(a.id);
        const scale = Math.min(1.36, from.w / width);
        const el = face(a, from, width);
        const contact = Math.max(
          0.36,
          1 - (to.w * 0.3 + width * 0.19) / length,
        );
        const stagger = (group.length - 1 - i) * 20;
        if (origin && a.from)
          animate(
            origin,
            [
              { opacity: 1 },
              { opacity: 0, offset: 0.1 },
              { opacity: 0, offset: 0.75 },
              { opacity: 1 },
            ],
            760,
            stagger,
          );
        animate(
          el,
          [
            { transform: move(0, 0, 0, scale), opacity: a.from?.w ? 0 : 0.3 },
            { transform: move(0, 0, 0, scale), opacity: 1, offset: 0.1 },
            {
              transform: move(
                (-x / length) * 15,
                (-y / length) * 15,
                -9 * dir,
                1.09,
              ),
              opacity: 1,
              offset: 0.29,
              easing: "cubic-bezier(.7,0,.84,.24)",
            },
            {
              transform: move(x * contact, y * contact, 8 * dir, 0.86),
              opacity: 1,
              offset: 0.51,
              easing: "cubic-bezier(.13,.67,.17,1)",
            },
            {
              transform: move(x * 0.23, y * 0.23, -3 * dir, 1),
              opacity: 0.9,
              offset: 0.76,
            },
            { transform: move(0, 0, 0, scale), opacity: 0 },
          ],
          780,
          stagger,
        );
        const line = node("action-streak", from, length, 2);
        line.style.left = `${from.x}px`;
        line.style.rotate = `${Math.atan2(y, x)}rad`;
        animate(
          line,
          [
            { transform: "scaleX(0)", opacity: 0 },
            { transform: "scaleX(1)", opacity: 0.9, offset: 0.55 },
            { transform: "scaleX(1)", opacity: 0 },
          ],
          350,
          200 + stagger,
        );
      });
    const dx = blocked ? 3 : 11;
    animate(
      recipient,
      [
        { translate: "0 0", filter: "brightness(1)" },
        { translate: `${dx}px -4px`, filter: "brightness(1.65)", offset: 0.08 },
        {
          translate: `${-dx * 0.6}px 2px`,
          filter: blocked ? "brightness(1.16)" : "brightness(1.1) sepia(.5)",
          offset: 0.18,
        },
        { translate: "0 0", filter: "brightness(1)", offset: 0.48 },
        {
          translate: removed ? "0 18px" : "0 0",
          opacity: shown && !removed ? 1 : 0,
        },
      ],
      680,
      382,
    );
    burst(
      to,
      Math.max(198, Math.min(390, to.w * 2.38)),
      blocked ? "block" : "strike",
      355,
    );
    const tag = node(
      "action-result",
      {
        ...to,
        x: Math.max(66, Math.min(innerWidth - 66, to.x)),
        y: Math.max(72, Math.min(innerHeight - 58, to.y - 20)),
      },
      122,
      42,
    );
    tag.textContent =
      clash.kind === "hit" ? `${clash.damage} damage` : clash.label;
    animate(
      tag,
      [
        { opacity: 0, transform: move(0, 0, 0, 0.6) },
        { opacity: 1, transform: move(0, -9, 0, 1.12), offset: 0.15 },
        { opacity: 1, transform: move(0, -19, 0), offset: 0.74 },
        { opacity: 0, transform: move(0, -35, 0) },
      ],
      880,
      420,
    );
  }
  const stop = () => {
    clearTimeout(timer);
    animations.forEach((a) => a.cancel());
    layer.remove();
    window.removeEventListener("resize", stop);
    window.removeEventListener("scroll", stop);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchmove", stop);
    document.removeEventListener("visibilitychange", stop);
  };
  const timer = window.setTimeout(stop, 1370);
  window.addEventListener("resize", stop);
  window.addEventListener("scroll", stop);
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchmove", stop, { passive: true });
  document.addEventListener("visibilitychange", stop);
  return stop;
}
