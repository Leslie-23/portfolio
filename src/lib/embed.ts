/* Which live sites open inside this site, under the "Built by Leslie" bar (/view/[slug]).
   A site can only be shown in a frame if it allows it, so this is a short allowlist, not "everything that has a live link".
   Header check run on 29 Nov 2026 (X-Frame-Options and CSP frame-ancestors). Re-check if a site changes hosts or adds security headers. */
import { WORK, type WorkItem } from "./work";

/** Sites that refuse to be framed. VoIP is Leslie's own and set to frame-ancestors 'none' on purpose (it needs the microphone); the others are not his. */
const REFUSES_FRAMING = new Set(["vop.mytrofficient.com", "www.nesisoft.com", "www.npmjs.com"]);

/** Sites left out on purpose (a client who has not agreed to be shown under Leslie's bar, say). Add a slug here to send that site back to a plain new-tab link.
 *  Sellis, Captivating Home Trade and Nene Collectionz were in here until Leslie decided to show them (29 Nov 2026). */
const LEFT_OUT = new Set<string>();

export function embeddable(w: WorkItem): boolean {
  if (!w.live || LEFT_OUT.has(w.slug)) return false;
  try { return new URL(w.live).protocol === "https:" && !REFUSES_FRAMING.has(new URL(w.live).host); } catch { return false; }
}

export const EMBEDDABLE = WORK.filter(embeddable);

/** Where the "visit" links go: the viewer if the site can be framed, otherwise straight to the site. */
export const visitHref = (w: WorkItem) => (embeddable(w) ? `/view/${w.slug}` : w.live);

/** "Built by" unless the entry carries a note saying it is based on someone else's open-source software, where "Customised by" is the true word. */
export const credit = (w: WorkItem) => (w.note ? "Customised by" : "Built by");
