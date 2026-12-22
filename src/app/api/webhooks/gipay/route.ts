import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Signed events from Global Icons Payments for the commission wallet. It only checks the signature and notes the id:
// no database, no calls out, no money moves here.

// an id is the one thing that may reach the log, so it must look like one (no spaces or line breaks to forge log lines with)
const ID = /^[A-Za-z0-9_-]{1,100}$/;

// the signature is exactly HMAC-SHA256(secret, timestamp + "." + sha256hex(rawBody)) in lowercase hex
function isSigned(secret: string, timestamp: string, signature: string, body: Uint8Array) {
  const bodyHash = createHash("sha256").update(body).digest("hex");
  const expected = Buffer.from(createHmac("sha256", secret).update(`${timestamp}.${bodyHash}`).digest("hex"));
  const given = Buffer.from(signature);
  // timingSafeEqual throws on different lengths; the length of a correct signature is no secret
  return given.length === expected.length && timingSafeEqual(given, expected);
}

function logId(body: string) {
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return; // signed but not JSON: accept it, there is just no id to note
  }
  for (const source of [event, event?.data]) {
    for (const key of ["paymentId", "disbursementId"]) {
      const id = source?.[key];
      if (typeof id === "string" && ID.test(id)) return console.log(`gipay webhook: ${key}=${id}`);
    }
  }
}

export async function POST(request: Request) {
  const secret = process.env.GIPAY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });

  const timestamp = request.headers.get("x-timestamp");
  const signature = request.headers.get("x-signature");
  if (!timestamp || !signature) return new Response(null, { status: 401 });

  // the signature covers the exact bytes sent, so read them before any parsing
  const body = new Uint8Array(await request.arrayBuffer());
  if (!isSigned(secret, timestamp, signature, body)) return new Response(null, { status: 401 });

  logId(new TextDecoder().decode(body));
  return new Response(null, { status: 200 });
}
