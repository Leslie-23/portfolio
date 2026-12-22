// The hub: a project (Renies) sends its payment requests here and they are passed on, byte for byte, to Global Icons
// Payments. The caller signs with its own key and Global Icons checks it, so no payment keys are kept on this site.
//
// DEPLOY RULE: only deploy this site between 02:00 and 03:00 Ghana time (GMT), when the business is quiet.
// Every deploy restarts the server, and a payment passing through at that moment can be left pending.
// A push to main deploys on its own, so this means: do not push or merge to main outside that hour.
//
// Switch: GIPAY_HUB_UPSTREAM in ~/portfolio.env on the server. Remove it to turn the hub off.
//
// Status codes matter to the caller: 502/504 mean "it may have reached Global Icons, check before trying again";
// 4xx from here means nothing was sent.

// only what Renies uses. Nothing that pays money out (disburse, transfers) can pass.
const ALLOWED: { method: "GET" | "POST"; path: RegExp; name: string }[] = [
  { method: "POST", path: /^\/v1\/collect$/, name: "/v1/collect" },
  { method: "GET", path: /^\/v1\/payments$/, name: "/v1/payments" },
  { method: "GET", path: /^\/v1\/payments\/[A-Za-z0-9_-]+$/, name: "/v1/payments/:id" },
  { method: "GET", path: /^\/v1\/ledger$/, name: "/v1/ledger" },
];
const FORWARDED = ["accept", "authorization", "content-type", "x-timestamp"];
const MAX_BODY = 16 * 1024; // a collection request is a few hundred bytes
const WAIT_MS = 15_000; // shorter than the caller's 20 s, so it gets an answer from us and not a hang

const answer = (status: number, message: string) => Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });

async function forward(request: Request) {
  const upstream = process.env.GIPAY_HUB_UPSTREAM?.replace(/\/+$/, "");
  if (!upstream) return answer(403, "payment hub is switched off");

  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "");
  const route = ALLOWED.find((r) => r.method === request.method && r.path.test(path));
  if (!route) return answer(404, "not available through the payment hub");
  // Global Icons does the real check; this only turns away callers that are not signing at all
  if (!request.headers.get("authorization")?.startsWith("HMAC ") || !request.headers.get("x-timestamp"))
    return answer(401, "signed requests only");

  const body = request.method === "POST" ? await request.arrayBuffer() : undefined;
  if (body && body.byteLength > MAX_BODY) return answer(413, "request too large");

  const headers = new Headers();
  for (const name of FORWARDED) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const started = Date.now();
  // only the kind of request, the status and the time: never ids, bodies, phone numbers or keys
  const note = (status: number) => console.log(`gipay hub: ${route.method} ${route.name} ${status} ${Date.now() - started}ms`);
  try {
    const res = await fetch(`${upstream}${path}${url.search}`, {
      method: request.method,
      headers,
      body,
      redirect: "error",
      signal: AbortSignal.timeout(WAIT_MS),
    });
    const reply = await res.arrayBuffer();
    note(res.status);
    return new Response(reply.byteLength ? reply : null, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" },
    });
  } catch (e) {
    const status = e instanceof Error && e.name === "TimeoutError" ? 504 : 502;
    note(status);
    return answer(status, "could not get an answer from Global Icons");
  }
}

export const GET = forward;
export const POST = forward;
