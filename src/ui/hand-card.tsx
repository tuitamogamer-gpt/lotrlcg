import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import "./hand-motion.css";

type Point = { x: number; y: number };
type Lift = Point & {
  source: Point;
  ready: boolean;
  aiming: boolean;
  recipient?: string;
  above?: number;
};
type Recipient = { id: string; name: string };

// Key only the counter so a payment adjustment never moves button focus.
export function PaymentAmount({ value }: { value: number }) {
  return (
    <span className="payment-coin" key={value} data-spending={value > 0}>
      {value}
    </span>
  );
}

function Aim({ lift }: { lift: Lift }) {
  const { x, y, source } = lift;
  const bend = Math.min(58, (source.y - y) * 0.28);
  const curve = `M ${source.x} ${source.y} Q ${(source.x + x) / 2 + (x < source.x ? -bend : bend)} ${(source.y + y) / 2} ${x} ${y}`;
  return (
    <svg
      aria-hidden="true"
      className="hand-aim"
      data-locked={!!lift.recipient}
      fill="none"
      stroke="currentColor"
    >
      <path d={curve} className="hand-aim-shadow" />
      <path d={curve} className="hand-aim-trail" />
      <circle cx={source.x} cy={source.y} r="4" fill="currentColor" />
      <g transform={`translate(${x} ${y})`}>
        <circle r="12" />
        <path d="M-18 0h8M10 0h8M0 -18v8M0 10v8" strokeWidth="2" />
        <path d="M-4 0L0 -5 4 0 0 5Z" fill="currentColor" />
      </g>
    </svg>
  );
}

// Keep the arc shallow for two cards, reaching its widest at seven.
function arc(index: number, count: number) {
  const offset = (index - (count - 1) / 2) / Math.max(3, (count - 1) / 2);
  return {
    "--fan-angle": `${offset * 9}deg`,
    "--fan-drop": `${offset * offset * 7}%`,
  } as CSSProperties;
}

/** A normal click always inspects. Dragging a legal play to the mat only
 * opens its usual review, with all target and payment checks intact. */
export function HandCardButton({
  order,
  count,
  label,
  description,
  inspect,
  prepare,
  recipients,
  children,
}: {
  order: number;
  count: number;
  label: string;
  description: string;
  inspect: () => void;
  prepare?: (id?: string) => void;
  recipients?: () => Recipient[];
  children: ReactNode;
}) {
  const start = useRef<(Point & { id: number; source: Point }) | null>(null);
  const moved = useRef(false);
  const targets = useRef(new Map<HTMLElement, Recipient>());
  const [lift, setLift] = useState<Lift | null>(null);
  const dragging = !!lift;
  function reset() {
    start.current = null;
    for (const node of targets.current.keys()) delete node.dataset.receiving;
    targets.current.clear();
    setLift(null);
  }
  function atPointer(e: PointerEvent<HTMLButtonElement>) {
    const node = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-table-unit]");
    return node && targets.current.has(node) ? node : undefined;
  }
  useEffect(() => {
    if (!dragging) return;
    const marks = targets.current;
    function cancel(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        reset();
      }
    }
    window.addEventListener("keydown", cancel, true);
    window.addEventListener("blur", reset);
    window.addEventListener("resize", reset);
    return () => {
      for (const node of marks.keys()) delete node.dataset.receiving;
      marks.clear();
      window.removeEventListener("keydown", cancel, true);
      window.removeEventListener("blur", reset);
      window.removeEventListener("resize", reset);
    };
  }, [dragging]);

  function overTable(e: PointerEvent<HTMLButtonElement>) {
    const tray = e.currentTarget.closest("#your-hand");
    const board = tray?.closest(".gameboard");
    if (!tray || !board || !start.current || !prepare) return false;
    const bounds = board.getBoundingClientRect();
    return (
      start.current.y - e.clientY >= 54 &&
      e.clientX > bounds.left &&
      e.clientX < bounds.right &&
      e.clientY > bounds.top &&
      e.clientY < tray.getBoundingClientRect().top - 6 &&
      !e.currentTarget.closest("[inert]") &&
      !document.querySelector("dialog[open]")
    );
  }

  return (
    <button
      className="hand-art"
      style={arc(order, count)}
      aria-label={label}
      aria-description={
        prepare
          ? `${description}. Drag onto the table or use the play button to review this card.`
          : description
      }
      title={prepare ? undefined : description}
      data-lift={dragging || undefined}
      data-can-lift={!!prepare || undefined}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        moved.current = false;
        if (
          !prepare ||
          e.button !== 0 ||
          e.pointerType !== "mouse" ||
          !matchMedia("(min-width: 1100px)").matches
        )
          return;
        const bounds = e.currentTarget.getBoundingClientRect();
        start.current = {
          x: e.clientX,
          y: e.clientY,
          id: e.pointerId,
          source: {
            x: bounds.left + bounds.width / 2,
            y: bounds.top + bounds.height / 2,
          },
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const from = start.current;
        if (!from) {
          if (e.pointerType === "mouse" && prepare) {
            const face = e.currentTarget;
            const ratio = Math.min(
              1,
              Math.max(0, e.nativeEvent.offsetX / face.clientWidth),
            );
            face.style.setProperty("--hand-tip", `${(ratio - 0.5) * 8}deg`);
            face.style.setProperty("--hand-glint", `${ratio * 100}%`);
          }
          return;
        }
        if (from.id !== e.pointerId) return;
        if (
          !moved.current &&
          Math.hypot(from.x - e.clientX, from.y - e.clientY) < 8
        )
          return;
        if (!moved.current && recipients) {
          const legal = recipients();
          const board = e.currentTarget.closest(".gameboard");
          board
            ?.querySelectorAll<HTMLElement>("[data-table-unit]")
            .forEach((node) => {
              const target = legal.find((u) => u.id === node.dataset.tableUnit);
              if (target) targets.current.set(node, target);
            });
        }
        moved.current = true;
        const ready = overTable(e);
        const host = ready ? atPointer(e) : undefined;
        const top = host?.getBoundingClientRect().top ?? 0;
        for (const node of targets.current.keys()) {
          const mark = host === node ? "selected" : "possible";
          if (node.dataset.receiving !== mark) node.dataset.receiving = mark;
        }
        setLift({
          x: e.clientX,
          y: e.clientY,
          source: from.source,
          ready,
          aiming: ready && targets.current.size > 0,
          recipient: host ? targets.current.get(host)?.name : undefined,
          // Float the preview clear of the whole row whenever there is room.
          above:
            top > Math.max(168, window.innerHeight * 0.22) ? top : undefined,
        });
      }}
      onPointerUp={(e) => {
        if (start.current?.id !== e.pointerId) return;
        const confirm = moved.current && overTable(e);
        const host = confirm ? atPointer(e) : undefined;
        const recipient = host ? targets.current.get(host) : undefined;
        reset();
        if (confirm) prepare?.(recipient?.id);
      }}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      onClick={(e) => {
        if (!moved.current || e.detail === 0) inspect();
        moved.current = false;
      }}
    >
      {children}
      {lift &&
        createPortal(
          <>
            {lift.aiming && <Aim lift={lift} />}
            <div
              className="lifted-hand-card"
              aria-hidden="true"
              data-ready={lift.ready}
              data-aim={
                lift.aiming
                  ? lift.x > window.innerWidth - 300
                    ? "left"
                    : "right"
                  : undefined
              }
              data-docked={!!lift.above || undefined}
              style={
                {
                  "--lift-x": `${lift.x}px`,
                  "--lift-y": `${lift.above ?? lift.y}px`,
                  "--lift-lean": `${Math.max(-6, Math.min(6, (lift.x - lift.source.x) / 40))}deg`,
                } as CSSProperties
              }
            >
              {children}
              <strong>
                {lift.recipient
                  ? `Target · ${lift.recipient}`
                  : lift.ready
                    ? "Release to review"
                    : "Drag to the table"}
              </strong>
            </div>
          </>,
          document.body,
        )}
    </button>
  );
}
