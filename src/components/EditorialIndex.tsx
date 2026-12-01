"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { PERSON } from "@/lib/data";

export type Tile = { slug: string; name: string; year: string; category: string; image?: string };

/* A magazine strip of every project, the same size as the Trofficient banner above it, scrolling sideways.
   The strip is split on the y axis into a north and a south half. Every tile is exactly one half tall; only the widths vary.
   Nothing spans both halves, so there are no tall blocks. Widths come from a seeded generator (not Math.random), so the server and
   the browser agree and the layout never jumps. Each row's tiles share the row's width in proportion to their weight, so both rows end flush.
   Tiles with a screenshot lean wider; type-only tiles lean narrower. Every tile is a link. */

type Cell = { key: string; w: number; tile?: Tile; kind: "count" | "label" | "tile" | "all" };

const TINT = ["bg-soft text-ink", "bg-ink text-white ring-1 ring-inset ring-white/15", "bg-accent text-[#0b0b0c]"];
const two = (n: number) => String(n).padStart(2, "0");

function rows(items: Tile[]): [Cell[], Cell[]] {
  let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const north: Cell[] = [{ key: "m-count", w: 0.85, kind: "count" }], south: Cell[] = [{ key: "m-label", w: 0.85, kind: "label" }];
  items.forEach((t, i) => {
    const w = t.image ? 1.0 + rnd() * 1.0 : 0.6 + rnd() * 0.8;
    (i % 2 === 0 ? north : south).push({ key: t.slug, w, tile: t, kind: "tile" });
  });
  south.push({ key: "all", w: 1.3, kind: "all" });
  return [north, south];
}

export default function EditorialIndex({ items }: { items: Tile[] }) {
  const sc = useRef<HTMLDivElement>(null);
  const [north, south] = rows(items);
  const years = items.map((i) => parseInt(i.year)).filter(Boolean);
  const span = years.length ? `${Math.min(...years)}—${Math.max(...years)}` : "";
  const nMax = Math.max(north.length, south.length);
  const go = (dir: 1 | -1) => {
    const el = sc.current; if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  let tint = 0, n = 0;

  const cell = (c: Cell) => {
    const style = { flexGrow: c.w } as React.CSSProperties;
    if (c.kind === "count") return (
      <li key={c.key} className="mag-t flex flex-col justify-between bg-ink p-3 text-white md:p-6" style={style}>
        <p className="label !text-[9px] text-accent md:!text-[11px]">The index</p>
        <div>
          <p className="text-[clamp(34px,5vw,84px)] font-medium leading-[0.85] tracking-[-0.06em]">{items.length}<span className="text-accent">.</span></p>
          <p className="mt-1 text-[clamp(13px,1.5vw,24px)] font-medium leading-[1.05] tracking-[-0.03em]">projects, {span}</p>
        </div>
      </li>
    );
    if (c.kind === "label") return (
      <li key={c.key} className="mag-t flex flex-col justify-between bg-ink p-3 text-white md:p-6" style={style}>
        <p className="label !text-[9px] text-white/60 md:!text-[11px]"><span className="max-md:hidden">Issue {PERSON.year} · </span>Leslie Paul Ajayi</p>
        <p className="label !text-[9px] text-accent md:!text-[11px]">Scroll sideways <span aria-hidden>→</span></p>
      </li>
    );
    if (c.kind === "all") return (
      <li key={c.key} className="mag-t" style={style}>
        <Link href="/work" className="group flex h-full w-full flex-col justify-between bg-accent p-3 text-[#0b0b0c] md:p-5">
          <span className="label !text-[9px] md:!text-[10px]">The full directory</span>
          <span className="text-[clamp(16px,2vw,32px)] font-medium leading-[1] tracking-[-0.04em]">All {items.length} projects <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
        </Link>
      </li>
    );
    const t = c.tile!, no = two(++n), wide = c.w > 1.55, label = `${t.name}, ${t.category}, ${t.year}`;
    if (t.image) return (
      <li key={c.key} className="mag-t" style={style}>
        <Link href={`/work/${t.slug}`} aria-label={label} className="group relative block h-full w-full overflow-hidden bg-soft">
          <Image src={t.image} alt="" fill sizes="(min-width: 768px) 30vw, 55vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-transparent md:from-black/75 md:via-black/5" />
          <span aria-hidden className="label absolute left-3 top-3 !text-[10px] text-white/85 max-md:hidden">No. {no}</span>
          <span aria-hidden className="absolute inset-x-3 bottom-2.5 text-white md:bottom-3">
            <span className={`block font-medium leading-tight tracking-[-0.03em] ${wide ? "text-[15px] md:text-[24px]" : "text-[13px] md:text-[18px]"}`}>{t.name}</span>
            <span className="label mt-0.5 block !text-[9px] text-white/70 md:mt-1 md:!text-[10px]"><span className="max-md:hidden">{t.category} · </span>{t.year}</span>
          </span>
        </Link>
      </li>
    );
    const tone = TINT[tint++ % TINT.length];
    return (
      <li key={c.key} className="mag-t" style={style}>
        <Link href={`/work/${t.slug}`} aria-label={label} className={`group flex h-full w-full flex-col justify-between p-3 md:p-5 ${tone}`}>
          <span aria-hidden className="label !text-[9px] opacity-70 md:!text-[10px]">No. {no}</span>
          <span aria-hidden>
            <span className={`block font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere] ${wide ? "text-[clamp(17px,2.4vw,38px)]" : "text-[clamp(15px,2vw,30px)]"}`}>{t.name}</span>
            <span className="label mt-1.5 block !text-[9px] opacity-70 md:!text-[10px]"><span className="max-md:hidden">{t.category} · </span>{t.year}</span>
          </span>
        </Link>
      </li>
    );
  };

  return (
    <div className="bleed mt-8 md:mt-12">
      <div className="relative">
        <div ref={sc} role="region" aria-label="All projects, scroll sideways" tabIndex={0} className="mag-scroll overflow-x-auto overflow-y-hidden bg-ink">
          <div className="mag" style={{ "--n": nMax } as React.CSSProperties}>
            <ul className="mag-row">{north.map(cell)}</ul>
            <ul className="mag-row">{south.map(cell)}</ul>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-5 z-10 hidden gap-2 md:flex lg:right-8">
          {([-1, 1] as const).map((d) => (
            <button key={d} type="button" onClick={() => go(d)} aria-label={d === 1 ? "Scroll the index forward" : "Scroll the index back"}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur transition-colors hover:bg-white hover:text-black">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d === 1 ? <path d="M6 3l5 5-5 5" /> : <path d="M10 3L5 8l5 5" />}</svg>
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-x-10 gap-y-3 px-5 pt-5 sm:px-8 lg:px-14">
        <div>
          <p className="label text-mute">The index · {span}</p>
          <h3 className="t-big mt-2">The whole lot.</h3>
        </div>
        <p className="max-w-[52ch] text-[16px] leading-relaxed text-body">Every app, site and tool I&apos;ve made, on one strip. Swipe along and tap any of them.</p>
      </div>
    </div>
  );
}
