import { useCallback, useEffect, useRef, useState } from "react";
import poster from "@/assets/hero-poster.jpg";
import { useSeamlessLoop } from "@/hooks/useSeamlessLoop";

// Videos are served as static files from public/videos so they work on any
// host (Vercel or another deployment platform) and never enter the JS bundle.
// The idle clip is cut to begin on the intro's final frame and always plays
// forward, so it never reverses when it loops.
const SOURCES = {
  desktop: {
    intro: "/videos/intro-720.mp4",
    idle: "/videos/idle720-fwd.mp4",
  },
  mobile: {
    intro: "/videos/intro-480.mp4",
    idle: "/videos/idle480-fwd.mp4",
  },
} as const;

const FADE_MS = 800;
const HANDOFF_LEAD = 0.8; // seconds before the intro ends that the idle starts

export function HeroVideo() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLVideoElement>(null);
  const idleARef = useRef<HTMLVideoElement>(null);
  const idleBRef = useRef<HTMLVideoElement>(null);

  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [phase, setPhase] = useState<"poster" | "intro" | "idle">("poster");
  const [introMounted, setIntroMounted] = useState(true);
  const startedIdle = useRef(false);

  const { start: startIdle } = useSeamlessLoop(idleARef, idleBRef, { fadeMs: FADE_MS });

  // Environment probes (client-only, after hydration).
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mb = window.matchMedia("(max-width: 768px)");
    const sync = () => {
      setReduced(rm.matches);
      setMobile(mb.matches);
    };
    sync();
    rm.addEventListener("change", sync);
    mb.addEventListener("change", sync);
    return () => {
      rm.removeEventListener("change", sync);
      mb.removeEventListener("change", sync);
    };
  }, []);

  // Only mount/play once the hero is actually in view, and never before
  // the browser has had a chance to paint the poster.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          io.disconnect();
        }
      },
      { rootMargin: "100px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const src = mobile ? SOURCES.mobile : SOURCES.desktop;
  const skipIntro = reduced;

  // Begin the crossfade into the idle loop: idle starts playing underneath
  // while the intro fades out, then the intro leaves the DOM.
  const beginIdle = useCallback(async () => {
    if (startedIdle.current) return;
    startedIdle.current = true;
    await startIdle();
    const intro = introRef.current;
    if (intro) {
      intro.style.transition = `opacity ${FADE_MS}ms ease-in-out`;
      intro.style.opacity = "0";
      intro.addEventListener("transitionend", () => setIntroMounted(false), { once: true });
    } else {
      setIntroMounted(false);
    }
    setPhase("idle");
  }, [startIdle]);

  // Kick off playback for the current phase.
  useEffect(() => {
    if (!active) return;
    if (skipIntro) {
      setIntroMounted(false);
      beginIdle();
      return;
    }
    const v = introRef.current;
    if (!v) return;
    v.play().then(
      () => setPhase("intro"),
      () => beginIdle(), // autoplay blocked -> go straight to the loop
    );
  }, [active, skipIntro, src.intro, beginIdle]);

  // Warm the idle files while the intro plays, and hand off just before it ends.
  const handleTimeUpdate = () => {
    const v = introRef.current;
    if (!v || !v.duration || Number.isNaN(v.duration)) return;
    if (v.duration - v.currentTime <= HANDOFF_LEAD) beginIdle();
  };

  const idleClass = "absolute inset-0 h-full w-full object-cover";

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-[color:var(--navy-deep)]">
      {/* Instant skeleton: the poster frame is painted before any video byte lands. */}
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {active && (
        <>
          {/* Idle pair sits under the intro so the crossfade never reveals
              the poster or a black frame. */}
          <video
            ref={idleARef}
            src={src.idle}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            style={{ opacity: 0 }}
            className={idleClass}
          />
          <video
            ref={idleBRef}
            src={src.idle}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            style={{ opacity: 0 }}
            className={idleClass}
          />

          {!skipIntro && introMounted && (
            <video
              ref={introRef}
              src={src.intro}
              autoPlay
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onTimeUpdate={handleTimeUpdate}
              onEnded={beginIdle}
              style={{ opacity: 1 }}
              className={idleClass}
            />
          )}
        </>
      )}

      <div className="hero-vignette absolute inset-0" />
    </div>
  );
}
