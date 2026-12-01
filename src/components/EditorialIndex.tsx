"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { PERSON } from "@/lib/data";

export type Tile = { slug: string; name: string; year: string; category: string; image?: string };

/* A magazine spread of every project: one wide strip, the same size as the Trofficient banner above it, that scrolls sideways.
   Desktop lays the tiles out in five-tile "pages" (one big feature, two stacked, two along the bottom), every other page mirrored;
   phones get two rows of small tiles. Every tile is a link to its project. Projects with a screenshot show it; the rest are set in type. */

type Placed = { t: Tile | null; slot: "A" | "B" | "C" | "D" | "E"; c: number; cs: number; r: number; rs: number };
const MAST = 4;     // the masthead is four columns wide
const PAGE = 5;     // columns per page of five tiles

function layout(items: Tile[]): Placed[] {
  const big = items.filter((i) => i.image), small = items.filter((i) => !i.image);
  const pages = Math.ceil((items.length + 1) / 5);   // +1: the closing "all projects" tile
  const out: Placed[] = [];
  const take = (preferBig: boolean) => (preferBig ? big.shift() ?? small.shift() : small.shift() ?? big.shift()) ?? null;
  let endPlaced = false;
  for (let m = 0; m < pages; m++) {
    const base = MAST + m * PAGE, flip = m % 2 === 1;
    const slots: [Placed["slot"], number, number, number, number, boolean][] = flip
      ? [["A", base + 3, 3, 1, 2, true], ["B", base + 1, 2, 1, 1, true], ["C", base + 1, 2, 2, 1, true], ["D", base + 4, 2, 3, 1, false], ["E", base + 1, 3, 3, 1, false]]
      : [["A", base + 1, 3, 1, 2, true], ["B", base + 4, 2, 1, 1, true], ["C", base + 4, 2, 2, 1, true], ["D", base + 1, 2, 3, 1, false], ["E", base + 3, 3, 3, 1, false]];
    for (const [slot, c, cs, r, rs, preferBig] of slots) {
      const t = take(preferBig);
      if (t) out.push({ t, slot, c, cs, r, rs });
      else if (!endPlaced) { out.push({ t: null, slot, c, cs, r, rs }); endPlaced = true; }
    }
  }
  return out;
}

/** Phone sizes: a mix of 1x1, tall, wide and big tiles. Seeded (not Math.random) so the server and the browser agree and it never jumps.
 *  Tiles with a screenshot lean bigger so the pictures get room; type tiles lean small. */
function phoneSizes(items: (Tile | null)[]): [number, number][] {
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const withPic: [number, number][] = [[1, 2], [2, 1], [2, 2], [1, 1], [2, 1]], plain: [number, number][] = [[1, 1], [1, 1], [2, 1], [1, 2], [1, 1]];
  return items.map((t) => { const pool = t === null ? [[2, 1] as [number, number]] : t.image ? withPic : plain; return pool[Math.floor(rnd() * pool.length)]; });
}

const TINT = ["bg-soft text-ink", "bg-ink text-white ring-1 ring-inset ring-white/15", "bg-accent text-[#0b0b0c]"];
const two = (n: number) => String(n).padStart(2, "0");

export default function EditorialIndex({ items }: { items: Tile[] }) {
  const sc = useRef<HTMLDivElement>(null);
  const placed = layout(items);
  const sizes = phoneSizes(placed.map((p) => p.t));
  const years = items.map((i) => parseInt(i.year)).filter(Boolean);
  const span = years.length ? `${Math.min(...years)}—${Math.max(...years)}` : "";
  const go = (dir: 1 | -1) => {
    const el = sc.current; if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  let tint = 0;
  return (
    <div className="bleed mt-8 md:mt-12">
      <div className="relative">
        <div ref={sc} role="region" aria-label="All projects, scroll sideways" tabIndex={0} className="mag-scroll h-[52vw] max-h-[620px] min-h-[240px] overflow-x-auto overflow-y-hidden bg-ink">
          <ul className="mag h-full w-max">
            <li className="mag-t flex flex-col justify-between bg-ink p-5 text-white md:p-8" style={{ "--c": 1, "--cs": MAST, "--r": 1, "--rs": 3 } as React.CSSProperties}>
              <p className="label !text-[10px] text-accent md:!text-[11px]"><span className="max-md:hidden">Issue {PERSON.year} · </span>The index</p>
              <div>
                <p className="text-[clamp(44px,6.4vw,104px)] font-medium leading-[0.88] tracking-[-0.06em]">{items.length}<span className="text-accent">.</span></p>
                <p className="mt-2 text-[clamp(18px,2vw,30px)] font-medium leading-[1.02] tracking-[-0.03em]">projects,<br />{span}</p>
              </div>
              <p className="label !text-[10px] text-white/60 md:!text-[11px]">Scroll sideways <span aria-hidden>→</span></p>
            </li>
            {placed.map((p, i) => {
              const [mcs, mrs] = sizes[i], big = mcs * mrs >= 2;
              const style = { "--c": p.c, "--cs": p.cs, "--r": p.r, "--rs": p.rs, "--mcs": mcs, "--mrs": mrs } as React.CSSProperties;
              if (!p.t) return (
                <li key="all" className="mag-t" style={style}>
                  <Link href="/work" className="group flex h-full w-full flex-col justify-between bg-accent p-4 text-[#0b0b0c] md:p-6">
                    <span className="label !text-[9px] md:!text-[10px]">The full directory</span>
                    <span className="text-[clamp(20px,2.6vw,40px)] font-medium leading-[1] tracking-[-0.04em]">All {items.length} projects <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </Link>
                </li>
              );
              const t = p.t, feature = p.slot === "A", label = `${t.name}, ${t.category}, ${t.year}`;
              if (t.image) return (
                <li key={t.slug} className="mag-t" style={style}>
                  <Link href={`/work/${t.slug}`} aria-label={label} className="group relative block h-full w-full overflow-hidden bg-soft">
                    <Image src={t.image} alt="" fill sizes={feature ? "(min-width: 768px) 40vw, 45vw" : "(min-width: 768px) 28vw, 45vw"} className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-transparent md:from-black/75 md:via-black/5" />
                    <span aria-hidden className="label absolute left-3 top-3 !text-[9px] text-white/85 max-md:hidden md:!text-[10px]">No. {two(i + 1)}</span>
                    <span aria-hidden className="absolute inset-x-3 bottom-3 text-white">
                      <span className={`block font-medium leading-tight tracking-[-0.03em] ${feature ? "text-[15px] md:text-[30px]" : big ? "text-[17px] md:text-[18px]" : "text-[13px] md:text-[18px]"}`}>{t.name}</span>
                      <span className="label mt-1 block !text-[9px] text-white/70 md:!text-[10px]"><span className="max-md:hidden">{t.category} · </span>{t.year}</span>
                    </span>
                  </Link>
                </li>
              );
              const tone = TINT[tint++ % TINT.length];
              return (
                <li key={t.slug} className="mag-t" style={style}>
                  <Link href={`/work/${t.slug}`} aria-label={label} className={`group flex h-full w-full flex-col justify-between p-3 md:p-5 ${tone}`}>
                    <span aria-hidden className="label !text-[9px] opacity-70 md:!text-[10px]">No. {two(i + 1)}</span>
                    <span aria-hidden>
                      <span className={`block ${big ? "max-md:text-[22px]" : ""} text-[clamp(15px,2.2vw,34px)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]`}>{t.name}</span>
                      <span className="label mt-2 block !text-[9px] opacity-70 md:!text-[10px]"><span className="max-md:hidden">{t.category} · </span>{t.year}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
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
