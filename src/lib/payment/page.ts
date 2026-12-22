// The panel is plain HTML from the server: no scripts, and none of the portfolio's layout.

export const escape = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function page(body: string, status = 200, headers: Record<string, string> = {}) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Payment settings</title><style>
body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem}
label{display:block;margin:.75rem 0}input,select,button{font:inherit;padding:.4rem .6rem}
section{border:1px solid #ccc;border-radius:8px;padding:0 1rem 1rem;margin:1rem 0}
table{border-collapse:collapse;width:100%;font-size:.85rem}td,th{border-bottom:1px solid #ddd;padding:.3rem;text-align:left}
</style></head><body>${body}</body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
        ...headers,
      },
    },
  );
}

export const loginForm = (note = "", status = 200) =>
  page(
    `<h1>Payment settings</h1>${note ? `<p role="alert">${escape(note)}</p>` : ""}<form method="post" action="/payment-admin/login"><label>Password <input type="password" name="password" autocomplete="current-password" required></label><button>Sign in</button></form>`,
    status,
  );

export const redirectHome = (cookie?: string) =>
  new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store", ...(cookie ? { "Set-Cookie": cookie } : {}) } });

/** A posted form from our own page only. Other subdomains count as the same site to a browser, so check the origin. */
export async function ownForm(request: Request) {
  if (request.headers.get("origin") !== "https://payment.leslieajayi.com") return null;
  if (Number(request.headers.get("content-length") ?? 0) > 4096) return null;
  const text = await request.text();
  return text.length > 4096 ? null : new URLSearchParams(text);
}
