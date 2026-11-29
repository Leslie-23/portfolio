"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

/** A live site, shown under a slim bar that says who built it. Opens only the address it is given by the server page (never one typed into the URL),
 *  and the frame is sandboxed: it can run, submit forms and open pop-ups, but it can never navigate this page away. */
export default function SiteViewer({ name, url, credit }: { name: string; url: string; credit: string }) {
  const [loaded, setLoaded] = useState(false), [slow, setSlow] = useState(false);
  useEffect(() => {
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";   // the page behind must not scroll
    const t = window.setTimeout(() => setSlow(true), 7000);
    return () => { document.body.style.overflow = prev; clearTimeout(t); };
  }, []);
  return (
    <div className="fixed inset-0 z-[55] flex flex-col bg-bg">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-bg px-3 md:gap-4 md:px-5">
        <Link href="/work" aria-label="Back to work" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-mute hover:border-ink hover:text-ink">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3L5 8l5 5" /></svg>
        </Link>
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Leslie Paul Ajayi, home">
          <Image src="/brand/leslie-avatar-1024.png" alt="" width={28} height={28} className="rounded-[8px]" />
          <span className="truncate text-[14px] font-medium tracking-[-0.02em] md:text-[15px]"><span className="text-mute">{credit}</span> <span className="max-sm:hidden">Leslie Paul Ajayi</span><span className="sm:hidden">Leslie</span></span>
        </Link>
        <p className="min-w-0 flex-1 truncate text-center text-[14px] text-mute max-md:hidden">{name}</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn !h-9 shrink-0 !px-4 !text-[14px] max-md:ml-auto">Open in new tab</a>
      </header>
      <div className="relative min-h-0 flex-1 bg-soft">
        <iframe
          src={url} title={`${name}, live`} onLoad={() => setLoaded(true)}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
          allow="clipboard-write; fullscreen" referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0 bg-white"
        />
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-soft px-6 text-center" aria-live="polite">
            <div>
              <p className="label text-mute">Opening {name}</p>
              {slow && <p className="mt-3 text-[15px] text-mute">Taking a while. Use &ldquo;Open in new tab&rdquo; above if it does not appear.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
