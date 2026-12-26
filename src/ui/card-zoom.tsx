import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import {
  ArrowsLeftRight,
  ImageSquare,
  MagnifyingGlassPlus,
  Minus,
  Plus,
  TextAa,
} from "@phosphor-icons/react";
import type { Card } from "../game/types";
import {
  CardPresentation,
  PreferCardText,
  printedFields,
} from "./card-reading";
import { Modal } from "./modal";
import "./card-zoom.css";

export function PrintedValues({ card }: { card: Card }) {
  const combat = card.health != null || !!card.printed_stats?.health;
  const enemy = ["enemy", "ship-enemy"].includes(card.type_code);
  const visible = printedFields(card).flatMap(({ key, label, value }) => {
    if (["willpower", "attack", "defense", "health"].includes(key)) return [];
    if (key === "threat" && enemy && combat) return [];
    return [
      <div key={key}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>,
    ];
  });
  return visible.length ? <dl className="printed-values">{visible}</dl> : null;
}

export function InspectPicture({
  children,
  onOpen,
}: {
  children: ReactNode;
  onOpen: () => void;
}) {
  return (
    <button
      className="inspect-picture"
      aria-label="Enlarge card"
      title="Enlarge card"
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <CardPresentation.Provider value="inspect">
        {children}
      </CardPresentation.Provider>
      <MagnifyingGlassPlus aria-hidden="true" size={21} />
    </button>
  );
}

export function CardZoom({
  title,
  reverse,
  flip,
  children,
  onClose,
}: {
  title: string;
  reverse: boolean;
  flip?: () => void;
  children: ReactNode;
  onClose: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [preferText, setPreferText] = useState(false);
  const [canSwitch, setCanSwitch] = useState(false);
  const center = useRef({ x: 0.5, y: 0.5 });
  const readingTop = useRef(0);
  const moved = useRef(false);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);

  // Preserve the point being read when stepping between magnifications.
  function scale(next: number, point?: { x: number; y: number }) {
    const box = stage.current!;
    const target = Math.min(3, Math.max(1, next));
    if (box.querySelector(".card-reading")) {
      // Reflow larger text within the viewport. Preserve the current reading
      // position without forcing the user to pan sideways between lines.
      readingTop.current = target === 1 ? 0 : box.scrollTop / box.scrollHeight;
      if (target === 1) box.scrollTop = 0;
      setZoom(target);
      return;
    }
    const image = box.querySelector("img")?.getBoundingClientRect();
    if (!image) return;
    const bounds = box.getBoundingClientRect();
    const origin = point ?? {
      x: bounds.left + box.clientWidth / 2,
      y: bounds.top + box.clientHeight / 2,
    };
    center.current = {
      x: (origin.x - image.left) / image.width,
      y: (origin.y - image.top) / image.height,
    };
    setZoom(target);
  }

  useLayoutEffect(() => {
    const box = stage.current!;
    if (box.querySelector(".card-reading")) {
      box.scrollTop = box.scrollHeight * readingTop.current;
      return;
    }
    box.scrollLeft = box.scrollWidth * center.current.x - box.clientWidth / 2;
    box.scrollTop = box.scrollHeight * center.current.y - box.clientHeight / 2;
  }, [zoom, reverse, preferText]);

  function resetPosition() {
    readingTop.current = 0;
    center.current = { x: 0.5, y: 0.5 };
    setZoom(1);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const box = stage.current!;
    switch (e.key) {
      case "=":
      case "+":
        scale(zoom + 0.5);
        break;
      case "-":
        scale(zoom - 0.5);
        break;
      case "0":
        scale(1);
        break;
      case "ArrowLeft":
        box.scrollLeft -= 60;
        break;
      case "ArrowRight":
        box.scrollLeft += 60;
        break;
      case "ArrowUp":
        box.scrollTop -= 60;
        break;
      case "ArrowDown":
        box.scrollTop += 60;
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  return (
    <div onKeyDown={onKeyDown}>
      <Modal
        className="card-zoom"
        title={title + (flip ? (reverse ? " · Reverse" : " · Front") : "")}
        onClose={onClose}
      >
        <div
          className="card-zoom-stage"
          ref={stage}
          role="region"
          aria-label="Card view"
          tabIndex={0}
          data-zoomed={zoom > 1}
          onLoadCapture={(e) => {
            const image = e.target;
            if (image instanceof HTMLImageElement) {
              setCanSwitch(image.dataset.readable === "true");
              e.currentTarget.style.setProperty(
                "--ratio",
                String(image.naturalWidth / image.naturalHeight),
              );
            }
          }}
          onErrorCapture={() => setCanSwitch(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
            else if (!(e.target instanceof HTMLImageElement)) return;
            else if (zoom === 1) scale(2, { x: e.clientX, y: e.clientY });
            else if (!moved.current) scale(1);
          }}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            moved.current = false;
            if (zoom === 1 || e.pointerType !== "mouse" || e.button !== 0)
              return;
            const box = e.currentTarget;
            if (!(e.target instanceof HTMLImageElement)) return;
            e.target.setPointerCapture(e.pointerId);
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              left: box.scrollLeft,
              top: box.scrollTop,
            };
          }}
          onPointerMove={(e) => {
            const start = drag.current;
            if (!start) return;
            if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4)
              moved.current = true;
            e.currentTarget.scrollLeft = start.left + start.x - e.clientX;
            e.currentTarget.scrollTop = start.top + start.y - e.clientY;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        >
          <div style={{ "--card-scale": zoom } as CSSProperties}>
            <CardPresentation.Provider value={reverse ? "reverse" : "front"}>
              <PreferCardText.Provider value={preferText}>
                {children}
              </PreferCardText.Provider>
            </CardPresentation.Provider>
          </div>
        </div>
        <div className="card-zoom-tools">
          <button
            aria-label="Zoom out"
            title="Zoom out (−)"
            disabled={zoom === 1}
            onClick={() => scale(zoom - 0.5)}
          >
            <Minus size={19} />
          </button>
          <button
            aria-label="Fit card"
            title="Fit card (0)"
            onClick={() => scale(1)}
          >
            <span aria-live="polite">
              {zoom === 1 ? "Fit" : `${zoom * 100}%`}
            </span>
          </button>
          <button
            aria-label="Zoom in"
            title="Zoom in (+)"
            disabled={zoom === 3}
            onClick={() => scale(zoom + 0.5)}
          >
            <Plus size={19} />
          </button>
          {canSwitch && (
            <button
              type="button"
              className="card-view-switch"
              aria-label={preferText ? "Show image" : "Show text"}
              title={preferText ? "Show image" : "Show text"}
              onClick={() => {
                resetPosition();
                setPreferText(!preferText);
              }}
            >
              {preferText ? (
                <ImageSquare aria-hidden="true" size={18} />
              ) : (
                <TextAa aria-hidden="true" size={18} />
              )}
              {preferText ? "Image" : "Text"}
            </button>
          )}
          {flip && (
            <button
              onClick={() => {
                resetPosition();
                setCanSwitch(false);
                stage.current?.style.removeProperty("--ratio");
                flip();
              }}
            >
              <ArrowsLeftRight aria-hidden="true" size={18} /> Flip
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
