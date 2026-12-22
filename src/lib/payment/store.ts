import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

// Payment settings per project, with every change kept. One JSON file on a volume that survives deploys.
// All reads and writes are synchronous, so within this single server process two saves cannot interleave.

export const PROJECTS = ["renies"] as const;
export type Project = (typeof PROJECTS)[number];
export const isProject = (name: string): name is Project => (PROJECTS as readonly string[]).includes(name);

export type Settings = { feePercent: number; shortfallPercent: number; momoEnabled: boolean; updatedAt: string };
export type Values = Omit<Settings, "updatedAt">;
export type Change = { at: string; project: Project; field: keyof Values; from: number | boolean | null; to: number | boolean };
type Data = { projects: Partial<Record<Project, Settings>>; history: Change[] };

const dir = () => process.env.PAYMENT_DATA_DIR || "/data";
const file = () => `${dir()}/payment-settings.json`;

/** Throws if the file is there but unreadable or damaged: never carry on with made-up settings. */
export function load(): Data {
  try {
    return JSON.parse(readFileSync(file(), "utf8")) as Data;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { projects: {}, history: [] };
    throw e;
  }
}

/** A percentage from 0 to 5 with at most two decimals, or null. */
export function percent(input: string) {
  if (!/^\d(\.\d{1,2})?$/.test(input)) return null;
  const n = Number(input);
  return n <= 5 ? n : null;
}

export function save(project: Project, values: Values) {
  const data = load();
  const old = data.projects[project];
  const at = new Date().toISOString();
  const changes: Change[] = (["feePercent", "shortfallPercent", "momoEnabled"] as const)
    .filter((field) => old?.[field] !== values[field])
    .map((field) => ({ at, project, field, from: old?.[field] ?? null, to: values[field] }));
  if (!changes.length) return;
  data.projects[project] = { ...values, updatedAt: at };
  data.history.push(...changes);
  mkdirSync(dir(), { recursive: true });
  // write beside it, then swap, so a crash never leaves half a file
  writeFileSync(`${file()}.tmp`, JSON.stringify(data, null, 2), { mode: 0o600 });
  renameSync(`${file()}.tmp`, file());
}
