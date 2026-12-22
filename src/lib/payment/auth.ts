import { createHash, createHmac, scrypt, timingSafeEqual } from "node:crypto";

// Login for one person. No password hash or no session secret means nobody gets in.

export const ORIGIN = "https://payment.leslieajayi.com";
const COOKIE = "__Host-payment";
const HOURS = 8;

function config() {
  const hash = process.env.PAYMENT_ADMIN_PASSWORD_HASH ?? "";
  const secret = process.env.PAYMENT_SESSION_SECRET ?? "";
  const match = /^scrypt:([0-9a-f]{32}):([0-9a-f]{64})$/.exec(hash);
  return match && secret.length >= 32 ? { hash, secret, salt: Buffer.from(match[1], "hex"), key: Buffer.from(match[2], "hex") } : null;
}
export const configured = () => config() !== null;

export function sameText(a: string, b: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export async function passwordMatches(password: string) {
  const c = config();
  if (!c) return false;
  const given = await new Promise<Buffer>((done, fail) => scrypt(password, c.salt, 32, (e, k) => (e ? fail(e) : done(k))));
  return timingSafeEqual(given, c.key);
}

// the password hash is part of the signature, so changing the password signs every session out
const sign = (c: { hash: string; secret: string }, text: string) => createHmac("sha256", c.secret).update(`${text}.${c.hash}`).digest("hex");

export function newSessionCookie(now = Date.now()) {
  const c = config()!;
  const expires = String(now + HOURS * 3_600_000);
  return `${COOKIE}=${expires}.${sign(c, expires)}; Path=/; Max-Age=${HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`;
}
export const endedSessionCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

/** The signed-in session and the token its forms must carry, or null. */
export function session(request: Request) {
  const c = config();
  const value = new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(request.headers.get("cookie") ?? "")?.[1];
  if (!c || !value) return null;
  const [expires, signature] = value.split(".");
  if (!signature || !sameText(signature, sign(c, expires)) || !(Number(expires) > Date.now())) return null;
  return { csrf: sign(c, `csrf.${value}`) };
}

// failed logins in the last 15 minutes. Held in memory: a restart clears it.
const WINDOW_MS = 15 * 60_000;
let attempts: { ip: string; at: number }[] = [];

/** Counts this try before the password is checked, so many at once cannot slip through. */
export function mayTry(ip: string, now = Date.now()) {
  attempts = attempts.filter((a) => now - a.at < WINDOW_MS);
  if (attempts.length >= 20 || attempts.filter((a) => a.ip === ip).length >= 5) return false;
  attempts.push({ ip, at: now });
  return true;
}
export function forgetTries(ip: string) {
  attempts = attempts.filter((a) => a.ip !== ip);
}
