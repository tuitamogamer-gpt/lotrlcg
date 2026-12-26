import {
  ArrowsIn,
  ArrowsOut,
  BookOpen,
  Books,
  Campfire,
  Cards,
  Compass,
  FloppyDisk,
  GlobeHemisphereWest,
  GearSix,
  HandPalm,
  List,
  SpeakerHigh,
  SpeakerSlash,
  UsersThree,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

const destinations = [
  { id: "adventures", label: "Adventures", icon: Compass },
  { id: "fellowship", label: "My fellowship", icon: UsersThree },
  { id: "decks", label: "Deck builder", icon: Cards },
  { id: "library", label: "Card library", icon: Books },
  { id: "guide", label: "How to play", icon: BookOpen },
] as const;

export type Page = (typeof destinations)[number]["id"] | "table";

function Wordmark() {
  return (
    <>
      <img src="/art/wayfarer.svg" alt="" width="47" height="54" />
      <span className="wordmark">
        <span>
          The Lord <i>of the</i> Rings
        </span>
      </span>
    </>
  );
}

function FullscreenButton() {
  const [active, setActive] = useState(!!document.fullscreenElement);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function update() {
      setActive(!!document.fullscreenElement);
      setFailed(false);
    }
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  if (!document.fullscreenEnabled) return null;
  const action = active ? "Exit fullscreen" : "Enter fullscreen";
  return (
    <button
      className="mast-tool fullscreen"
      aria-label={action}
      title={action + " · F"}
      aria-keyshortcuts="f"
      onBlur={() => setFailed(false)}
      onClick={async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          setFailed(true);
        }
      }}
    >
      {active ? <ArrowsIn size={23} /> : <ArrowsOut size={23} />}
      {failed && <span role="status">Fullscreen unavailable</span>}
    </button>
  );
}

export function Masthead({
  page,
  navigate,
  menu,
  setMenu,
  game,
  account,
  onAccount,
  onPreferences,
  sound,
  onSound,
}: {
  page: Page;
  navigate: (page: Page) => void;
  menu: boolean;
  setMenu: (open: boolean) => void;
  game?: { title: string; round: number; active: boolean };
  account: "local" | "user" | "guest" | "online";
  onAccount: () => void;
  onPreferences: () => void;
  sound: boolean;
  onSound: () => void;
}) {
  const accountLabel =
    account === "online"
      ? "Online players and connection"
      : account === "local"
        ? "Local saves and offline play"
        : account === "user"
          ? "My account"
          : "Sign in or register";
  const soundLabel = sound ? "Mute sounds" : "Enable sounds";
  const inGame = page === "table";
  return (
    <header className="sitebar">
      <button
        className="mast-tool mobile-menu"
        onClick={() => setMenu(!menu)}
        aria-label="Open navigation"
        aria-expanded={menu}
        aria-controls="navigation-panel"
      >
        <List size={25} />
      </button>
      <a
        className="site-brand"
        href="#"
        aria-label="The Lord of the Rings · The Card Game"
        onClick={(e) => {
          e.preventDefault();
          navigate("adventures");
        }}
      >
        <Wordmark />
      </a>
      {inGame && <strong className="current-table">{game?.title}</strong>}
      {menu && (
        <button
          className="menu-shade"
          aria-label="Dismiss navigation"
          onClick={() => setMenu(false)}
          tabIndex={-1}
        />
      )}
      <aside
        className={`sidebar${menu ? " is-open" : ""}`}
        id="navigation-panel"
        role={menu ? "dialog" : undefined}
        aria-modal={menu || undefined}
        aria-label={menu ? "Main navigation" : undefined}
      >
        {menu && (
          <div className="menu-title">
            <Wordmark />
            <button
              className="mast-tool"
              onClick={() => setMenu(false)}
              aria-label="Close navigation"
            >
              <X size={21} />
            </button>
          </div>
        )}
        <nav aria-label="Game pages">
          {destinations.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              aria-label={label}
              aria-current={page === id ? "page" : undefined}
              title={label}
              className={`nav-item${page === id ? " active" : ""}`}
              onClick={() => navigate(id)}
            >
              {inGame && id === "adventures" ? (
                <img src="/art/wayfarer.svg" width={36} height={40} alt="" />
              ) : (
                <Icon size={22} weight={page === id ? "duotone" : "regular"} />
              )}
              <span>{label}</span>
              {page === id && (
                <motion.i
                  layoutId="page-marker"
                  className="page-marker"
                  transition={{ type: "spring", stiffness: 375, damping: 34 }}
                />
              )}
            </button>
          ))}
          {game && (
            <button
              className="return-to-game"
              aria-label="Return to adventure"
              aria-current={inGame ? "page" : undefined}
              title={`${game.active ? "Return to adventure" : "View last adventure"} · ${game.title} · Round ${game.round}`}
              onClick={() => navigate("table")}
            >
              <Campfire size={21} weight="duotone" />
              <span>
                {game.active ? "Return to adventure" : "View last adventure"}
                <small>
                  {game.title} · Round {game.round}
                </small>
              </span>
            </button>
          )}
        </nav>
      </aside>
      <div className="site-tools">
        {inGame && (
          <button
            className="mast-tool jump-to-hand"
            aria-label="Jump to your hand"
            title="Your hand · H"
            onClick={() =>
              document
                .querySelector("#your-hand")
                ?.scrollIntoView({ block: "center", behavior: "instant" })
            }
          >
            <HandPalm size={21} />
          </button>
        )}
        <button
          className="mast-tool"
          title={soundLabel}
          aria-label={soundLabel}
          onClick={onSound}
        >
          {sound ? <SpeakerHigh size={22} /> : <SpeakerSlash size={22} />}
        </button>
        <button
          className="mast-tool"
          onClick={onAccount}
          aria-label={accountLabel}
          title={accountLabel}
        >
          {account === "online" ? (
            <GlobeHemisphereWest size={22} />
          ) : account === "local" ? (
            <FloppyDisk size={21} />
          ) : (
            <UserCircle size={22} />
          )}
        </button>
        <FullscreenButton />
        <button
          className="mast-tool"
          onClick={onPreferences}
          aria-label="Table preferences"
          title="Table preferences & shortcuts"
        >
          <GearSix size={22} />
        </button>
      </div>
    </header>
  );
}
