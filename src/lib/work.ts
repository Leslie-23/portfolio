/* One directory for everything Leslie has built. Content lives in data.ts and the designer brief;
   this file only normalises it so the Work page and the detail pages can render any entry the same way. */
import { PROJECTS, SHIPPED, liveFor, type Project } from "./data";

export type Filter = "Products" | "Mobile" | "Web" | "Systems" | "Tools";
export const FILTERS: Filter[] = ["Products", "Mobile", "Web", "Systems", "Tools"];

export type WorkItem = {
  slug: string;
  name: string;
  year: string;
  category: string;   // human label shown on the card
  role: string;       // stated ownership, never inflated
  blurb: string;
  stack: string[];
  filters: Filter[];
  status?: string;
  live?: string;
  repo?: string;
  image?: string;     // desktop capture
  phones?: string[];  // portrait screens, shown in phone frames
  gallery?: { src: string; caption: string; app?: string }[]; // full set of screens for the detail page
  tier: "case" | "site" | "tool";
  project?: Project;
  note?: string;      // honest caveat, e.g. a deployment of someone else's software
  access?: { subject: string; body: string }; // a private deployment: no public link, a "Request access" email to Leslie instead
  shots?: { src: string; caption: string; phone?: true }[]; // desktop and phone screenshots for the detail page
};

const CATEGORY: Record<string, string> = {
  trofficient: "Transit technology",
  vop: "Voice infrastructure",
  beagine: "Home-services marketplace",
  steppool: "Fitness challenges",
  "four-man-chess": "Multiplayer game",
  "scrapy-mcp": "Developer tool",
  "ai-sme": "Business intelligence",
  elena: "Developer assistant",
  "uat-tracker": "QA tooling",
  stewardly: "Team scheduling",
  attendance: "Workforce tool",
  "de-sams-studio": "Studio website",
  "campus-connect": "Campus social app",
};

const toFilters = (cats: string[]): Filter[] => {
  const f = new Set<Filter>();
  if (cats.includes("PRODUCT")) f.add("Products");
  if (cats.includes("MOBILE")) f.add("Mobile");
  if (cats.includes("WEB")) f.add("Web");
  if (cats.includes("SYSTEMS")) f.add("Systems");
  return [...f];
};

// Which screens lead a card or a detail hero. Trofficient is two apps, so it shows one of each.
const PHONE_PICK: Record<string, string[]> = {
  trofficient: ["home", "live", "driver-home", "driver-map"].map((n) => `/work/trofficient/phone/${n}.jpg`),
};
const PHONE_OK = (p: Project) => !!p.portrait && !!p.gallery;

const fromProject = (p: Project): WorkItem => ({
  slug: p.slug, name: p.name, year: p.year, category: CATEGORY[p.slug] ?? p.categories[0], role: p.role, blurb: p.blurb,
  stack: p.stack, filters: toFilters(p.categories), status: p.status, live: liveFor(p.slug, p.live), repo: p.repo,
  image: p.media ? `/work/${p.media}/desktop.jpg` : undefined,
  phones: PHONE_OK(p) ? (PHONE_PICK[p.slug] ?? p.gallery!.slice(0, 3).map((g) => g.src)) : undefined,
  gallery: p.gallery,
  tier: "case", project: p,
});

const SITE_ROLE: Record<string, string> = {};
const fromShipped = (s: (typeof SHIPPED)[number]): WorkItem => ({
  slug: s.slug, name: s.name, year: s.year,
  category: s.kind.charAt(0) + s.kind.slice(1).toLowerCase(),
  role: SITE_ROLE[s.slug] ?? "Engineer", blurb: s.blurb, stack: s.stack ?? [], filters: toFilters(s.categories),
  status: "LIVE", live: s.live, repo: s.repo, image: `/work/${s.slug}/desktop.jpg`, tier: "site",
  note: s.note, shots: s.shots?.map((x) => ({ src: `/work/${s.slug}/shots/${x.file}`, caption: x.caption, phone: x.phone })),
});

/* Tools and experiments, from BRIEF §8. Each links to its public repo. Private or unconfirmed ones are left out. */
const gh = (r: string) => `https://github.com/Leslie-23/${r}`;
const TOOLS: WorkItem[] = [
  { slug: "git-helper", name: "git-helper", year: "2026", category: "CLI · published on npm", role: "Author", tier: "tool", filters: ["Tools"],
    blurb: "The Git CLI that writes your commit messages. Stage, commit and push in one command; with a key set, Claude or GPT drafts the message from the staged diff.",
    stack: ["Node.js"], status: "v3.0.0 ON NPM", repo: gh("git-helper"), live: "https://www.npmjs.com/package/npm-git-helper" },
  { slug: "keybinding-doctor", name: "Keybinding Doctor", year: "2026", category: "VS Code extension", role: "Author", tier: "tool", filters: ["Tools"],
    blurb: "Finds likely keyboard-shortcut conflicts and generates small keybindings.json fixes. It says plainly that VS Code doesn't expose the full resolver, so it reports likely conflicts.",
    stack: ["TypeScript"], status: "PROTOTYPE", repo: gh("vsce") },
  { slug: "holo", name: "Holo", year: "2026", category: "macOS research prototype", role: "Author", tier: "tool", filters: ["Tools", "Systems"],
    blurb: "A native Mac app that turns the desk around a MacBook into four tap zones, using only the built-in microphone. You calibrate it with ten taps in each zone, then each zone can play a sound, copy text, open a website, run a Shortcut or take a screenshot. A guided 60-tap test measures its accuracy on your own desk.",
    stack: ["Swift", "SwiftUI", "AVFoundation", "Core Audio"], status: "RESEARCH PROTOTYPE", repo: gh("Holo"), image: "/work/holo/shots/desk.webp",
    shots: [
      { src: "/work/holo/shots/desk.webp", caption: "Desk: four zones around the MacBook" },
      { src: "/work/holo/shots/actions.webp", caption: "Actions: one per zone" },
      { src: "/work/holo/shots/calibration.webp", caption: "Calibration: ten taps in each zone" },
      { src: "/work/holo/shots/accuracy-test.webp", caption: "Accuracy test: 60 taps, per-zone results" },
    ] },
  { slug: "openstock", name: "OpenStock", year: "2026", category: "Deployment", role: "Deployment", tier: "tool", filters: ["Tools", "Web"],
    blurb: "A deployed instance of the open-source OpenStock inventory system (by florianjs), set up on Cloudflare.",
    stack: ["Nuxt 4", "Cloudflare D1"], status: "DEPLOYED", repo: gh("openstock"), image: "/work/openstock/shots/dashboard.webp",
    shots: [
      { src: "/work/openstock/shots/dashboard.webp", caption: "Dashboard" },
      { src: "/work/openstock/shots/products.webp", caption: "Products" },
      { src: "/work/openstock/shots/profit-and-loss.webp", caption: "Profit and loss" },
      { src: "/work/openstock/shots/balance-sheet.webp", caption: "Balance sheet" },
      { src: "/work/openstock/shots/journal.webp", caption: "Journal" },
      { src: "/work/openstock/shots/payroll.webp", caption: "Payroll" },
      { src: "/work/openstock/shots/employees.webp", caption: "Employees" },
      { src: "/work/openstock/shots/plans.webp", caption: "Plans" },
      { src: "/work/openstock/shots/phone-dashboard.webp", caption: "Dashboard", phone: true },
      { src: "/work/openstock/shots/phone-plans.webp", caption: "Plans", phone: true },
    ] },
  { slug: "openwa", name: "OpenWA", year: "2026", category: "WhatsApp API gateway", role: "Contributor", tier: "tool", filters: ["Tools", "Systems"],
    blurb: "An open-source WhatsApp API gateway by rmyndharis: a REST API, multiple sessions, webhooks and a web dashboard. My fork adds message templates, an appearance redesign and a built-in auto-reply with an AI assistant fallback.",
    note: "Based on the open-source OpenWA project by rmyndharis. The additions are mine: a message-templates page and an appearance and palette redesign for the dashboard, a built-in auto-reply (keyword rules, a welcome message and after-hours replies), an AI fallback that answers from a live product catalogue, and a deployment overlay for running it behind my own Caddy proxy. It runs on my own server.",
    stack: ["NestJS", "TypeScript", "React", "whatsapp-web.js", "Groq", "Docker"], status: "DEPLOYED", repo: gh("OpenWA"), image: "/work/openwa/shots/auto-reply.webp",
    access: { subject: "Access to OpenWA", body: "Hi Leslie,\n\nI would like access to your OpenWA deployment.\n\nWhat I want to use it for:\n\n" },
    shots: [
      { src: "/work/openwa/shots/auto-reply.webp", caption: "Auto-reply: welcome message, after-hours message and keyword rules" },
      { src: "/work/openwa/shots/templates.webp", caption: "Message templates" },
      { src: "/work/openwa/shots/sessions.webp", caption: "Sessions" },
      { src: "/work/openwa/shots/dashboard.webp", caption: "Dashboard" },
    ] },
  { slug: "wakey", name: "Shake Alarm", year: "2026", category: "Mobile app", role: "Author", tier: "tool", filters: ["Tools", "Mobile"],
    blurb: "An alarm you have to shake to dismiss: local notifications, accelerometer detection and sync across devices.",
    stack: ["Expo", "Express", "MongoDB"], repo: gh("wakey") },
  { slug: "rounds", name: "Round", year: "2026", category: "Membership MVP", role: "Author", tier: "tool", filters: ["Tools", "Mobile"],
    blurb: "A restaurant membership club MVP: one Expo app for members, staff, owners and admins through role-based routes.",
    stack: ["Expo", "Express", "MongoDB", "Stripe"], repo: gh("rounds") },
  { slug: "smartscan", name: "SmartScan", year: "2025", category: "AI receipt scanner", role: "Author", tier: "tool", filters: ["Tools"],
    blurb: "OCR, then LLM extraction of vendor, items, totals and tax, exported as JSON or CSV.",
    stack: ["Node.js", "Express", "Hugging Face"], repo: gh("smartScan") },
  { slug: "mcp-weather", name: "mcp-weather", year: "2026", category: "MCP server", role: "Author", tier: "tool", filters: ["Tools", "Systems"],
    blurb: "An example MCP server.", stack: ["TypeScript"], repo: gh("mcp-weather") },
  { slug: "osafrica", name: "osAfrica", year: "2026", category: "AI-native OS", role: "Author", tier: "tool", filters: ["Tools", "Systems"],
    blurb: "An AI-native operating system, in active development. Nothing to show yet.", stack: ["Python"], status: "IN DEVELOPMENT", repo: gh("osAfrica") },
  { slug: "the-word", name: "Family Bible", year: "2026", category: "Bible app · Flutter", role: "Author", tier: "tool", filters: ["Tools", "Mobile"],
    blurb: "A Flutter Bible app for families: several translations, search across the whole Bible, a chapter and verse picker, light and dark reading, and daily notifications.",
    stack: ["Flutter", "Firebase"], repo: gh("Family-Bible"), live: "https://site-pi-eosin-28.vercel.app",
    note: "These screens are from an early Android build.",
    phones: ["reader-light", "reader-dark", "search"].map((n) => `/work/family-bible/${n}.jpg`),
    gallery: [
      { src: "/work/family-bible/reader-light.jpg", caption: "READING, LIGHT" },
      { src: "/work/family-bible/reader-dark.jpg", caption: "READING, DARK" },
      { src: "/work/family-bible/translations.jpg", caption: "TRANSLATIONS" },
      { src: "/work/family-bible/chapters.jpg", caption: "CHAPTERS + VERSES" },
      { src: "/work/family-bible/books.jpg", caption: "BOOKS" },
      { src: "/work/family-bible/search.jpg", caption: "SEARCH" },
    ] },
  { slug: "vien", name: "VIEN", year: "2025", category: "Storefront build", role: "Author", tier: "tool", filters: ["Web"],
    blurb: "A rustic shoe store: home, shop, product, about and contact pages with a Cloudinary media pipeline.",
    stack: ["React", "Vite", "Express", "MongoDB", "Cloudinary"], repo: gh("vien") },
];

// featured order: what he founded or leads first, then systems work, then the rest
const ORDER = ["trofficient", "beagine", "vop", "steppool", "four-man-chess", "scrapy-mcp", "ai-sme", "elena", "stewardly", "attendance", "uat-tracker", "campus-connect", "de-sams-studio"];

const rank = (slug: string) => (ORDER.includes(slug) ? ORDER.indexOf(slug) : ORDER.length);

export const WORK: WorkItem[] = [
  ...[...PROJECTS].sort((a, b) => rank(a.slug) - rank(b.slug)).map(fromProject),
  ...SHIPPED.map(fromShipped),
  ...TOOLS,
];

export const getWork = (slug: string) => WORK.find((w) => w.slug === slug);
export const CASE_COUNT = PROJECTS.length;

/* Data labels are stored in capitals. Sentence-case them for headings, restoring the words that must keep their case. */
const KEEP = ["Ghana", "QR", "API", "AI", "SMS", "MCP", "PWA", "CLI", "ChatGPT", "Claude Code", "Codex", "Express", "Next.js", "PostgreSQL", "MongoDB",
  "React", "Vite", "Expo", "Beagine", "Pro", "Store", "I", "I'm", "Redis", "Socket.IO", "WebRTC", "SIP"];
export function sentence(s: string) {
  let out = s.charAt(0) + s.slice(1).toLowerCase();
  for (const k of KEEP) out = out.replace(new RegExp(`(^|[^A-Za-z])${k.replace(/[.+]/g, "\\$&")}(?=$|[^A-Za-z])`, "gi"), (_, pre) => pre + k);
  return out;
}
