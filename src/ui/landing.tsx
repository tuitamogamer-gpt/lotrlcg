import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { HERO_CARDS } from "../game/decks";
import { SCENARIOS } from "../game/scenarios";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Compass,
  Pause,
  Play,
} from "@phosphor-icons/react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/** The opening spread's sceneries: a place, its light and the cards it shows. */
const scenes = [
  {
    id: "forest",
    art: "/art/mirkwood",
    focus: "61% 48%",
    place: "The Wilderland",
    line: "Beneath the ancient boughs.",
    bearing: 0,
    // Legolas, Aragorn, Gimli
    fan: ["/cards/01005.png", "/cards/01001.png", "/cards/01004.png"],
  },
  {
    id: "dawn",
    art: "/art/anduin",
    focus: "64% 42%",
    place: "The Great River",
    line: "Where the Anduin runs to the sea.",
    bearing: 82,
    // Eleanor, Éowyn, Dúnhere
    fan: ["/cards/01008.png", "/cards/01007.png", "/cards/01009.png"],
  },
  {
    id: "ember",
    art: "/art/dol-guldur",
    focus: "72% 38%",
    place: "The Necromancer’s Hill",
    line: "A fire wakes in the south.",
    bearing: 168,
    // Dungeon Jailor, Nazgûl of Dol Guldur, Ungoliant's Spawn
    fan: ["/cards/01101.jpg", "/cards/01102.jpg", "/cards/01076.jpg"],
  },
] as const;

const SCENE_SECONDS = 9;
/** A lone old-style numeral reads poorly in the title face; small counts are spelt. */
const numberWords = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
];
const ease = [0.22, 1, 0.36, 1] as const;

const motes = Array.from(
  { length: 22 },
  (_, i) =>
    ({
      left: `${30 + ((i * 17) % 68)}%`,
      top: `${14 + ((i * 23) % 72)}%`,
      "--drift-delay": `${-i * 1.3}s`,
      "--drift-duration": `${6 + (i % 5) * 1.6}s`,
      "--drift-size": `${2 + (i % 3)}px`,
    }) as CSSProperties,
);

const fanCard = {
  hidden: (i: number) => ({
    opacity: 0,
    y: 80,
    x: `${i * 34}%`,
    rotate: i * 3,
    scale: 0.9,
  }),
  shown: (i: number) => ({
    opacity: 1,
    y: Math.abs(i) * 16,
    x: `${i * 66}%`,
    rotate: i * 8,
    scale: i === 0 ? 1 : 0.93,
    transition: { duration: 0.95, delay: 0.1 + (i + 1) * 0.11, ease },
  }),
  gone: (i: number) => ({
    opacity: 0,
    y: -36,
    x: `${i * 74}%`,
    transition: { duration: 0.32, ease: "easeIn" as const },
  }),
};

/** Whether the window is wide and tall enough for the card fan. */
function useRoomForFan() {
  const query = "(min-width: 1180px) and (min-height: 620px)";
  const [room, setRoom] = useState(
    () => typeof matchMedia === "function" && matchMedia(query).matches,
  );
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setRoom(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return room;
}

/** A figure that counts up once, the first time it is seen. */
function Count({ to, pad = 0 }: { to: number; pad?: number }) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const seen = useInView(ref, { once: true });
  const text = (value: number) => String(Math.round(value)).padStart(pad, "0");
  useEffect(() => {
    if (!seen || reducedMotion) return;
    const controls = animate(0, to, {
      duration: 1.7,
      ease,
      onUpdate: (value) => {
        if (ref.current) ref.current.textContent = text(value);
      },
    });
    return () => controls.stop();
  }, [seen, reducedMotion, to]);
  return <strong ref={ref}>{text(to)}</strong>;
}

export function LandingHero({
  savedJourney,
  questName,
  campaigns,
  onResume,
  onLearn,
}: {
  savedJourney?: string;
  questName: string;
  campaigns: number;
  onResume: () => void;
  onLearn: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref);
  const roomForFan = useRoomForFan();
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const rotating = visible && inView && !reducedMotion && !paused;
  const [others, setOthers] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const landscapeY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const mistY = useTransform(scrollYProgress, [0, 1], [0, -65]);
  const foregroundY = useTransform(scrollYProgress, [0, 1], [0, -95]);
  const fanY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 48, damping: 24 });
  const y = useSpring(pointerY, { stiffness: 48, damping: 24 });
  const foregroundX = useTransform(x, (value) => value * -1.6);
  const tiltY = useTransform(x, (value) => value * -0.75);
  const tiltX = useTransform(y, (value) => value * 0.9);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!rotating || others) return;
    const timer = window.setTimeout(() => setOthers(true), 1800);
    return () => window.clearTimeout(timer);
  }, [rotating, others]);
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => {
      setScene((current) => (current + 1) % scenes.length);
    }, SCENE_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [scene, rotating]);

  function move(event: PointerEvent<HTMLElement>) {
    if (!rotating || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * -16);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -10);
  }

  function explore() {
    goTo("quest-selection");
  }

  function goTo(id: string) {
    const setup = document.getElementById(id);
    setup?.focus({ preventScroll: true });
    setup?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }

  const current = scenes[scene];
  const rise = (delay: number) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section
      ref={ref}
      className={`landing-hero${rotating ? " is-in-view" : ""}`}
      data-tone={current.id}
      aria-labelledby="landing-title"
      onPointerMove={move}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
    >
      <div className="landing-scene" aria-hidden="true">
        <motion.div
          className="landing-landscape"
          style={{ y: reducedMotion ? 0 : landscapeY }}
        >
          <motion.div
            className="landing-landscape-drift"
            style={{ x: reducedMotion ? 0 : x, y: reducedMotion ? 0 : y }}
          >
            {scenes.map(
              (s, i) =>
                (i === 0 || i === scene || others) && (
                  <img
                    key={s.id}
                    className={`landing-landscape-image${i === scene ? " is-active" : ""}`}
                    src={`${s.art}.webp`}
                    srcSet={`${s.art}-960.webp 960w, ${s.art}.webp 1672w`}
                    sizes="(max-width: 700px) 320px, 100vw"
                    alt=""
                    width="1672"
                    height="941"
                    fetchPriority={i === 0 ? "high" : "low"}
                    decoding={i === 0 ? "sync" : "async"}
                    style={{ objectPosition: s.focus }}
                  />
                ),
            )}
          </motion.div>
        </motion.div>
        <div className="landing-shade" />
        <motion.div
          className="landing-atmosphere"
          style={{ y: reducedMotion ? 0 : mistY }}
        >
          <div className="landing-light" />
          <div className="landing-glow" />
          <div className="landing-mist" />
          {motes.map((style, i) => (
            <i key={i} className="landing-mote" style={style} />
          ))}
        </motion.div>
        <motion.svg
          className="landing-foreground"
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          style={{
            x: reducedMotion ? 0 : foregroundX,
            y: reducedMotion ? 0 : foregroundY,
          }}
        >
          <defs>
            <g id="landing-fern" fill="currentColor">
              <path d="M0 0Q30-95 14-220Q36-120 4 0Z" />
              <path d="M11-34Q-63-51-73-97Q-19-87 11-34ZM18-66Q-42-91-49-130Q-3-112 18-66ZM22-99Q-24-126-28-160Q10-143 22-99ZM23-130Q-9-156-9-182Q17-166 23-130ZM22-158Q4-185 10-208Q27-184 22-158Z" />
              <path d="M10-36Q79-39 88-81Q40-77 10-36ZM18-68Q82-77 84-117Q42-99 18-68ZM22-99Q73-112 71-145Q38-132 22-99ZM24-131Q58-146 53-174Q31-158 24-131ZM22-160Q44-183 34-200Q24-186 22-160Z" />
            </g>
          </defs>
          <use
            href="#landing-fern"
            transform="translate(1430 565) rotate(-28) scale(2.1)"
          />
          <use
            href="#landing-fern"
            transform="translate(1360 550) rotate(-63) scale(1.3)"
          />
          <use
            href="#landing-fern"
            transform="translate(18 565) rotate(40) scale(1.45)"
          />
          <use
            href="#landing-fern"
            transform="translate(105 565) rotate(-10) scale(.85)"
          />
        </motion.svg>
      </div>
      <div className="landing-frame" aria-hidden="true" />
      <div className="landing-waymark" aria-hidden="true">
        <span>N</span>
        <motion.span
          className="landing-compass"
          animate={{ rotate: current.bearing }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 38, damping: 9 }
          }
        >
          <Compass size={66} weight="thin" />
        </motion.span>
        <span>{current.place.toUpperCase()}</span>
      </div>
      {roomForFan && (
        <motion.div
          className="landing-fan"
          aria-hidden="true"
          style={{
            transformPerspective: 1100,
            y: reducedMotion ? 0 : fanY,
            rotateX: reducedMotion ? 0 : tiltX,
            rotateY: reducedMotion ? 0 : tiltY,
          }}
        >
          <div className="landing-fan-glow" />
          <AnimatePresence mode="wait" initial={!reducedMotion}>
            <motion.div
              key={current.id}
              className="landing-fan-cards"
              initial="hidden"
              animate="shown"
              exit="gone"
            >
              {current.fan.map((src, i) => (
                <motion.img
                  key={src}
                  src={src}
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                  alt=""
                  width="300"
                  height="420"
                  decoding="async"
                  className={i === 1 ? "is-front" : undefined}
                  custom={i - 1}
                  variants={fanCard}
                  whileHover={{
                    y: Math.abs(i - 1) * 16 - 16,
                    scale: i === 1 ? 1.05 : 0.99,
                    transition: { duration: 0.28, ease },
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
      <div className="landing-copy">
        <motion.p className="landing-eyebrow" {...rise(0.05)}>
          <span /> FROM THE RED BOOK OF WESTMARCH
        </motion.p>
        <h1 id="landing-title">
          <span className="landing-title-line">
            <motion.span
              initial={reducedMotion ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.12, ease }}
            >
              The road
            </motion.span>
          </span>{" "}
          <span className="landing-title-line">
            <motion.em
              initial={reducedMotion ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.26, ease }}
            >
              is calling.
            </motion.em>
          </span>
        </h1>
        <motion.img
          className="landing-vine"
          src="/art/core-vine.svg"
          alt=""
          width="300"
          height="24"
          {...rise(0.45)}
        />
        <motion.p className="landing-description" {...rise(0.55)}>
          Gather your fellowship. Brave the shadows.
          <br className="landing-line-break" /> Let your story unfold in
          Middle-earth.
        </motion.p>
        <motion.div className="landing-actions" {...rise(0.68)}>
          <button
            className="landing-primary"
            onClick={savedJourney ? onResume : explore}
          >
            {savedJourney ? "Resume your journey" : "Choose your adventure"}
            <span>
              <ArrowRight size={20} />
            </span>
          </button>
          <button className="landing-learn" onClick={onLearn}>
            <BookOpen size={21} weight="light" /> Learn to play
          </button>
        </motion.div>
        <motion.p className="landing-save-note" {...rise(0.8)}>
          {savedJourney ? (
            <>
              <span className="landing-save-dot" />
              {savedJourney}
            </>
          ) : (
            <button
              type="button"
              className="landing-ready"
              onClick={() => goTo("adventure-preview")}
            >
              <span>Review setup · {questName}</span>
              <ArrowRight size={16} />
            </button>
          )}
        </motion.p>
      </div>
      <div className="landing-scenes" role="group" aria-label="Scenery">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            className="landing-scene-caption"
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease }}
          >
            <span>
              0{scene + 1} / {current.place.toUpperCase()}
            </span>
            <em>{current.line}</em>
          </motion.div>
        </AnimatePresence>
        <div className="landing-pips">
          {!reducedMotion && (
            <button
              type="button"
              className="landing-playback"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Resume scenery" : "Pause scenery"}
              title={paused ? "Resume scenery" : "Pause scenery"}
            >
              {paused ? (
                <Play size={16} weight="fill" />
              ) : (
                <Pause size={16} weight="fill" />
              )}
            </button>
          )}
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={i === scene ? "is-active" : undefined}
              aria-label={`Show ${s.place}`}
              aria-pressed={i === scene}
              onClick={() => setScene(i)}
            >
              <i
                key={i === scene ? `on-${scene}-${rotating}` : "off"}
                style={
                  { "--scene-seconds": `${SCENE_SECONDS}s` } as CSSProperties
                }
              />
            </button>
          ))}
        </div>
      </div>
      <div className="landing-bottom">
        <div
          className="landing-facts"
          aria-label={`${SCENARIOS.length} automated adventures, ${HERO_CARDS.length} playable heroes and ${campaigns} campaigns for one to four players`}
        >
          <span>
            <Count to={SCENARIOS.length} pad={2} /> automated adventures
          </span>
          <span>
            <Count to={HERO_CARDS.length} /> playable heroes
          </span>
          <span className="landing-fact-extra">
            <strong>{numberWords[campaigns] ?? campaigns}</strong> campaigns
          </span>
          <span>
            <strong>1–4</strong> players in solo hot-seat
          </span>
        </div>
        <button className="landing-explore" onClick={explore}>
          Explore the adventures <ArrowDown size={19} weight="light" />
        </button>
      </div>
    </section>
  );
}
