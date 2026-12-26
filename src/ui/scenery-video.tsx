import { useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Landscape } from "./landscapes";
import { useReducedMotion } from "./use-reduced-motion";

const clips = {
  sunwood: "sunwood",
  seafarer: "seafarer",
  frostpass: "frostpass",
  underhalls: "underhalls",
  "amber-wastes": "amber-wastes",
  "river-dawn": "river",
  daybreak: "daybreak",
  "last-stand": "last-stand",
};
type Scene = Landscape | keyof typeof clips;

function subscribe(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}
const isVisible = () => !document.hidden;
export function usePageVisible() {
  return useSyncExternalStore(subscribe, isVisible, () => false);
}

export function hasClip(art: Scene): art is keyof typeof clips {
  return art in clips;
}

export function SceneryVideo({
  art,
  playing,
}: {
  art: Scene;
  playing: boolean;
}) {
  const reduced = useReducedMotion();
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (reduced || connection?.saveData || !hasClip(art)) return null;
  return <Loop key={art} name={clips[art]} playing={playing} />;
}

// Fetch a complete, silent clip so the offline worker can serve it without
// range support. The painting stays in place until playback actually starts.
function Loop({ name, playing }: { name: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = usePageVisible();
  const onScreen = useInView(ref);
  const running = visible && onScreen && playing;
  const [url, setUrl] = useState("");
  const [show, setShow] = useState(false);
  const load = running && !url;
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    // Skip art that the player scrolls past or browses through quickly.
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/motion/${name}.mp4`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const blob = await res.blob();
        if (!controller.signal.aborted) setUrl(URL.createObjectURL(blob));
      } catch {
        // Offline, cancellation and codec failures all leave the still usable.
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load, name]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  useEffect(() => {
    const video = ref.current;
    if (!url || !video) return;
    if (!running) video.pause();
    else void video.play().catch(() => {});
  }, [running, url]);
  return (
    <video
      ref={ref}
      aria-hidden="true"
      className={`scenery-video${show ? " is-playing" : ""}`}
      src={url || undefined}
      muted
      playsInline
      loop
      disablePictureInPicture
      tabIndex={-1}
      onPlaying={() => setShow(true)}
      onError={() => setShow(false)}
    />
  );
}
