import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { ArrowRight, BookOpen, Pause, Play } from "@phosphor-icons/react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useReducedMotion } from "./use-reduced-motion";

const scenes = [
  { art: "high-pass", place: "The High Pass", focus: "69% 42%" },
  { art: "river-dawn", place: "The Great River", focus: "65% 46%" },
  { art: "dol-guldur", place: "The Necromancer’s Hill", focus: "70% 39%" },
] as const;

// Load on demand, using one entire file so the existing offline cache can
// answer without range requests. The still below it also works without video.
function RiverScene({
  active,
  running,
}: {
  active: boolean;
  running: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (active && running) setLoaded(true);
  }, [active, running]);
  useEffect(() => {
    if (!loaded) return;
    const controller = new AbortController();
    let url: string | undefined;
    fetch("/motion/river.mp4", { signal: controller.signal })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob || !video.current || controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        video.current.src = url;
      })
      .catch(() => {
        /* A missing video leaves the static river in place. */
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [loaded]);
  useEffect(() => {
    const el = video.current;
    if (!el || !el.src) return;
    if (!running || !active) el.pause();
    else void el.play().catch(() => {});
  }, [active, running, shown]);
  if (!loaded) return null;
  return (
    <video
      ref={video}
      muted
      playsInline
      loop
      disablePictureInPicture
      onLoadedData={() => setShown(true)}
      onError={() => setShown(false)}
      className={active && shown ? "river-playing" : ""}
      style={{ objectPosition: scenes[1].focus }}
    />
  );
}

// Fixed placement keeps the field still when deck or scenario selections change.
const motes = Array.from(
  { length: 34 },
  (_, i) =>
    ({
      left: `${(37 * i + 3) % 99}%`,
      top: `${27 + ((i * 31) % 70)}%`,
      animationDelay: `${-i * 1.91}s`,
      animationDuration: `${6 + (i % 7) * 1.3}s`,
      "--radius": `${1.5 + (i % 3)}px`,
    }) as CSSProperties,
);

function Flourish() {
  return (
    <svg
      className="flourish"
      aria-hidden="true"
      viewBox="0 0 328 26"
      width="328"
      height="26"
    >
      <defs>
        <g id="frond">
          <path
            d="M0 13H150L157 13M90 13Q117 13 131 6Q147-2 153 13Q147 28 131 20Q117 13 90 13Z"
            fill="none"
            stroke="currentColor"
            strokeWidth=".85"
          />
          <path d="M82 13Q70 4 61 8Q68 14 82 13M123 9Q115 2 104 5Q113 11 123 9M123 17Q115 24 104 21Q113 15 123 17M130 13L139 10L147 13L139 16Z" />
          <path d="M35 13L39 10L43 13L39 16Z" />
        </g>
      </defs>
      <use href="#frond" />
      <use href="#frond" transform="translate(328 0) scale(-1 1)" />
      <path d="M164 0L166.3 10.3L174 13L166.3 15.7L164 26L161.7 15.7L154 13L161.7 10.3Z" />
    </svg>
  );
}

export function LandingHero({
  savedJourney,
  questName,
  players,
  heroes,
  campaign,
  onResume,
  onLearn,
}: {
  savedJourney?: string;
  questName: string;
  players: number;
  heroes: number;
  campaign: boolean;
  onResume: () => void;
  onLearn: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref);
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [others, setOthers] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const running = visible && inView && !reduced && !paused;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const landscapeY = useTransform(scrollYProgress, [0, 1], [0, 88]);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 50, damping: 23 });
  const y = useSpring(py, { stiffness: 50, damping: 23 });
  const particlesX = useTransform(x, (v) => -2.6 * v);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!running || others) return;
    const timer = window.setTimeout(() => setOthers(true), 2000);
    return () => window.clearTimeout(timer);
  }, [running, others]);

  function move(e: PointerEvent<HTMLElement>) {
    if (!running || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    px.set((0.5 - (e.clientX - b.left) / b.width) * 15);
    py.set((0.5 - (e.clientY - b.top) / b.height) * 12);
  }
  function goTo(id: string) {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "start",
    });
  }
  const steps = [
    {
      id: "fellowship-setup",
      image: "company",
      label: "Your fellowship",
      value: `${heroes} ${heroes === 1 ? "hero" : "heroes"} · ${players} ${players === 1 ? "player" : "players"}`,
    },
    {
      id: "quest-selection",
      image: "watchtower",
      label: "Choose a quest",
      value: questName,
    },
    {
      id: "adventure-preview",
      image: "fireside",
      label: "Review & begin",
      value: campaign ? "Campaign mode" : "Normal game",
    },
  ];
  return (
    <>
      <section
        ref={ref}
        className="landing-hero"
        data-scene={scenes[scene].art}
        aria-labelledby="landing-title"
        data-moving={running}
        onPointerMove={move}
        onPointerLeave={() => {
          if (paused) return;
          px.set(0);
          py.set(0);
        }}
      >
        <motion.div
          aria-hidden="true"
          className="landing-scene"
          style={{ y: reduced ? 0 : landscapeY }}
        >
          <motion.div
            className="landing-drift"
            style={{ x: reduced ? 0 : x, y: reduced ? 0 : y }}
          >
            {scenes.map(
              ({ art, focus }, i) =>
                (i === 0 || i === scene || others) && (
                  <img
                    key={art}
                    alt=""
                    className={i === scene ? "is-active" : ""}
                    src={`/art/${art}.webp`}
                    srcSet={
                      i === 0
                        ? "/art/high-pass-1100.webp 1100w, /art/high-pass.webp 1984w"
                        : art === "river-dawn"
                          ? undefined
                          : `/art/${art}-960.webp 960w, /art/${art}.webp 1672w`
                    }
                    sizes="(max-width: 700px) 730px, 100vw"
                    style={{ objectPosition: focus }}
                    fetchPriority={i === 0 ? "high" : "low"}
                  />
                ),
            )}
            {!reduced && <RiverScene active={scene === 1} running={running} />}
          </motion.div>
        </motion.div>
        <div className="landing-shade" aria-hidden="true" />
        {!reduced && (
          <motion.div
            className="landing-atmosphere"
            aria-hidden="true"
            style={{ x: reduced ? 0 : particlesX }}
          >
            <div className="sunbeam" />
            {motes.map((style, i) => (
              <i key={i} style={style} />
            ))}
          </motion.div>
        )}
        <div className="landing-copy">
          <h1 id="landing-title">
            <span>
              There <em>&amp;</em>
            </span>{" "}
            <span>Back Again</span>
          </h1>
          <Flourish />
          <div className="landing-actions">
            <button
              className="landing-primary"
              onClick={savedJourney ? onResume : () => goTo("quest-selection")}
            >
              {savedJourney
                ? "Resume your journey"
                : "Choose your adventure"}{" "}
            </button>
            <button className="landing-learn" onClick={onLearn}>
              <BookOpen size={21} /> Learn to play
            </button>
          </div>
          {savedJourney && (
            <p className="landing-save-note">
              <span className="landing-save-dot" />
              {savedJourney}
            </p>
          )}
        </div>
        <div className="landing-scenes" role="group" aria-label="Scenery">
          <span key={scene} className="landing-place" aria-hidden="true">
            {scenes[scene].place}
          </span>
          <div className="scene-picker">
            {scenes.map(({ art, place }, i) => (
              <button
                key={art}
                type="button"
                title={place}
                aria-label={`Show ${place}`}
                aria-pressed={i === scene}
                onClick={() => setScene(i)}
              >
                <span />
              </button>
            ))}
            {!reduced && (
              <button
                type="button"
                className="landing-playback"
                aria-label={paused ? "Resume scenery" : "Pause scenery"}
                title={paused ? "Resume scenery" : "Pause scenery"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? (
                  <Play size={13} weight="fill" />
                ) : (
                  <Pause size={13} weight="fill" />
                )}
                <svg
                  viewBox="0 0 26 26"
                  width="26"
                  height="26"
                  aria-hidden="true"
                >
                  <circle
                    key={scene}
                    pathLength="1"
                    cx="13"
                    cy="13"
                    r="11.8"
                    onAnimationEnd={() => setScene((scene + 1) % scenes.length)}
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </section>
      <nav className="journey-steps" aria-label="Prepare your adventure">
        {steps.map(({ id, image, label, value }, i) => (
          <a
            key={id}
            href={`#${id}`}
            className={i === 2 ? "landing-ready" : undefined}
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              goTo(id);
            }}
          >
            <img src={`/art/${image}.webp`} alt="" width="960" height="412" />
            <strong>{label}</strong>
            <span className="step-value" title={value}>
              {value}
            </span>
            <ArrowRight size={21} />
          </a>
        ))}
      </nav>
    </>
  );
}
