"use client";
import { useEffect, useRef } from "react";

/** An endless strip. On desktop the CSS animation scrolls it (and pauses on hover). On touch screens a CSS animation cannot be swiped,
 *  so there the strip is a normal horizontally scrollable row that this component nudges along by itself: it drifts on its own,
 *  stops the moment a finger lands, lets you swipe anywhere (past either end, it loops), and drifts on again a couple of seconds after you let go.
 *  The list is doubled in the markup, so wrapping by one list-width is invisible. Reduced motion: no drifting, the CSS shows a static wrapped list. */
export default function MarqueeStrip({ children, reverse = false, className = "", label }: { children: React.ReactNode; reverse?: boolean; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!matchMedia("(hover: none), (pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const set = el.querySelector<HTMLElement>(".marquee-set");
    if (!set) return;
    el.classList.add("marquee-touch");
    const SECONDS = reverse ? 50 : 60;            // one full loop, as the CSS version
    let pos = reverse ? set.offsetWidth : 0, last = performance.now(), holdUntil = 0, visible = true, raf = 0;
    el.scrollLeft = pos;
    const hold = (ms: number) => { holdUntil = performance.now() + ms; };
    const touching = () => hold(60_000);           // while a finger is down
    const released = () => hold(2200);             // let the swipe's momentum finish, then drift on
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = set.offsetWidth;
      if (!w || !visible || document.hidden) return;
      if (now < holdUntil) pos = el.scrollLeft;                    // the user is steering: follow them
      else pos += (reverse ? -1 : 1) * (w / SECONDS) * dt;
      // loop: the second list is a copy of the first, so jumping by one list-width cannot be seen
      if (pos >= w) pos -= w; else if (pos <= 0) pos += w;
      if (Math.abs(el.scrollLeft - pos) > 0.01) el.scrollLeft = pos;
    };
    raf = requestAnimationFrame(frame);
    el.addEventListener("touchstart", touching, { passive: true });
    el.addEventListener("touchend", released, { passive: true });
    el.addEventListener("touchcancel", released, { passive: true });
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener("touchstart", touching); el.removeEventListener("touchend", released); el.removeEventListener("touchcancel", released);
      el.classList.remove("marquee-touch");
    };
  }, [reverse]);
  return <div ref={ref} className={`marquee bleed border-y border-line py-4 ${reverse ? "marquee-rev" : ""} ${className}`} role="group" aria-label={label}>{children}</div>;
}
