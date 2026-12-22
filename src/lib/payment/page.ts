// The panel is plain HTML from the server: no scripts, and none of the portfolio's layout.

export const escape = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// the portfolio's colours; system fonts, because the page's content policy loads nothing from outside
const CSS = `
:root{--bg:#fbfbf9;--soft:#f1f1ee;--card:#fff;--ink:#111112;--body:#3d3e43;--mute:#6b6c72;--line:#e4e4e1;--accent:#34bb78;--accent-ink:#1b7a4b}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--body);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:44rem;margin:0 auto;padding:40px 20px 72px}
main.narrow{max-width:26rem;padding-top:14vh}
h1,h2,h3{color:var(--ink);font-weight:500;letter-spacing:-.03em;line-height:1.1;margin:0}
h1{font-size:clamp(32px,6vw,46px)}h2{font-size:24px}h3{font-size:16px;letter-spacing:-.01em}
.dot{color:var(--accent)}
p{margin:.6rem 0 0}
.kicker{font:11px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin:0 0 12px}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:28px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px;margin-top:16px}
.soft{background:var(--soft);border:0}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.pill{display:inline-block;border-radius:99px;padding:3px 12px;font-size:13px;background:var(--soft);color:var(--mute)}
.pill.on{background:#dff3e8;color:var(--accent-ink)}.pill.off{background:#fbe7e4;color:#a3301f}
.field{margin-top:20px}
label{display:block;color:var(--ink);font-weight:500}
.hint{color:var(--mute);font-size:14px;margin:.2rem 0 .55rem}
input,select{font:inherit;color:var(--ink);width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
input:focus-visible,select:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--accent-ink);outline-offset:2px}
button{font:inherit;font-weight:500;border:0;border-radius:99px;padding:11px 24px;background:var(--ink);color:#fff;cursor:pointer;margin-top:22px}
button.quiet{background:var(--soft);color:var(--ink);margin:0;padding:8px 18px;font-size:14px}
ul,ol{margin:.6rem 0 0;padding-left:1.2rem}li{margin:.3rem 0}
code{font:13px ui-monospace,Menlo,monospace;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:1px 6px;overflow-wrap:anywhere}
details{margin-top:12px}summary{cursor:pointer;color:var(--ink);font-weight:500}
.alert{background:#fbe7e4;color:#a3301f;border-radius:10px;padding:10px 14px;margin-top:16px}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:14px;margin-top:12px}
th{font-weight:500;color:var(--mute)}td,th{text-align:left;padding:9px 12px 9px 0;border-bottom:1px solid var(--line);white-space:nowrap}
`;

export function page(body: string, status = 200, narrow = false) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Payment settings</title><style>${CSS}</style></head><body><main${narrow ? ' class="narrow"' : ""}>${body}</main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );
}

export const title = '<h1>Payment settings<span class="dot">.</span></h1>';

export const loginForm = (note = "", status = 200) =>
  page(
    `<p class="kicker">Private · leslieajayi.com</p>${title}<p>Sign in to set the MoMo fee, the accepted shortfall and whether MoMo prompts are on, for each project.</p>${note ? `<p class="alert" role="alert">${escape(note)}</p>` : ""}
<form class="card" method="post" action="/payment-admin/login"><label for="password">Password</label><p class="hint">Forgotten it? Run <code>set-payment-password.sh</code> on the server to set a new one.</p><input id="password" type="password" name="password" autocomplete="current-password" required autofocus><button>Sign in</button></form>`,
    status,
    true,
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
