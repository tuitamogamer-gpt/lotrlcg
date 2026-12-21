import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

type Lift = { x: number; y: number; ready: boolean; recipient?: string };
type Recipient = { id: string; name: string };

// Keep the arc shallow for two cards, reaching its widest at seven.
function arc(index: number, count: number) {
  const offset = (index - (count - 1) / 2) / Math.max(3, (count - 1) / 2);
  return {
    "--fan-angle": `${offset * 9}deg`,
    "--fan-drop": `${offset * offset * 9}%`,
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
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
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
    return node ? targets.current.get(node) : undefined;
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
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const from = start.current;
        if (!from || from.id !== e.pointerId) return;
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
        const recipient = ready ? atPointer(e) : undefined;
        targets.current.forEach((u, node) => {
          node.dataset.receiving = recipient === u ? "selected" : "possible";
        });
        setLift({
          x: e.clientX,
          y: e.clientY,
          ready,
          recipient: recipient?.name,
        });
      }}
      onPointerUp={(e) => {
        if (start.current?.id !== e.pointerId) return;
        const confirm = moved.current && overTable(e);
        const recipient = confirm ? atPointer(e) : undefined;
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
          <div
            className="lifted-hand-card"
            aria-hidden="true"
            data-ready={lift.ready}
            style={{ left: lift.x, top: lift.y }}
          >
            {children}
            <strong>
              {lift.recipient
                ? `Target · ${lift.recipient}`
                : lift.ready
                  ? "Release to review"
                  : "Drag to the table"}
            </strong>
          </div>,
          document.body,
        )}
    </button>
  );
}
