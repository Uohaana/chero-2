import { useCallback, useEffect, useRef } from "react";

type Ref = React.RefObject<HTMLVideoElement | null>;

type LoopOptions = { fadeMs?: number; leadSeconds?: number };

function playAndConfirm(video: HTMLVideoElement) {
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      video.removeEventListener("timeupdate", onTick);
      resolve(ok);
    };
    const onTick = () => finish(true);
    video.addEventListener("timeupdate", onTick, { once: true });
    const frame = () => finish(true);
    if ("requestVideoFrameCallback" in video) {
      (
        video as HTMLVideoElement & { requestVideoFrameCallback: (cb: () => void) => number }
      ).requestVideoFrameCallback(frame);
    }
    video
      .play()
      .then(() => {
        window.setTimeout(() => finish(true), 120);
      })
      .catch(() => finish(false));
  });
}

export function useSeamlessLoop(a: Ref, b: Ref, opts?: LoopOptions) {
  const fadeMs = opts?.fadeMs ?? 800;
  const leadSeconds = opts?.leadSeconds ?? 0.6;
  const currentRef = useRef<"a" | "b">("a");
  const handingOff = useRef(false);

  const start = useCallback(async () => {
    const va = a.current;
    const vb = b.current;
    if (!va || !vb) return;
    currentRef.current = "a";
    handingOff.current = false;
    vb.pause();
    try {
      vb.currentTime = 0;
      va.currentTime = 0;
    } catch {
      /* metadata may not be ready */
    }
    vb.style.opacity = "0";
    va.style.opacity = "1";
    await playAndConfirm(va);
  }, [a, b]);

  useEffect(() => {
    const va = a.current;
    const vb = b.current;
    if (!va || !vb) return;

    const handoff = async (from: HTMLVideoElement, to: HTMLVideoElement, next: "a" | "b") => {
      handingOff.current = true;
      try {
        to.currentTime = 0;
      } catch {
        /* ignore */
      }
      const confirmed = await playAndConfirm(to);
      if (!confirmed) {
        handingOff.current = false;
        return;
      }
      to.style.transition = `opacity ${fadeMs}ms ease-in-out`;
      from.style.transition = `opacity ${fadeMs}ms ease-in-out`;
      to.style.opacity = "1";
      from.style.opacity = "0";
      currentRef.current = next;
      const onEnd = () => {
        from.removeEventListener("transitionend", onEnd);
        from.pause();
        try {
          from.currentTime = 0;
        } catch {
          /* ignore */
        }
        handingOff.current = false;
      };
      from.addEventListener("transitionend", onEnd, { once: true });
    };

    const onA = () => {
      if (
        currentRef.current !== "a" ||
        handingOff.current ||
        !va.duration ||
        Number.isNaN(va.duration)
      )
        return;
      if (va.duration - va.currentTime <= leadSeconds) void handoff(va, vb, "b");
    };
    const onB = () => {
      if (
        currentRef.current !== "b" ||
        handingOff.current ||
        !vb.duration ||
        Number.isNaN(vb.duration)
      )
        return;
      if (vb.duration - vb.currentTime <= leadSeconds) void handoff(vb, va, "a");
    };
    va.addEventListener("timeupdate", onA);
    vb.addEventListener("timeupdate", onB);
    return () => {
      va.removeEventListener("timeupdate", onA);
      vb.removeEventListener("timeupdate", onB);
    };
  }, [a, b, fadeMs, leadSeconds]);

  return { start };
}
