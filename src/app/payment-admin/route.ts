import { configured, session } from "@/lib/payment/auth";
import { escape, loginForm, page } from "@/lib/payment/page";
import { load, PROJECTS } from "@/lib/payment/store";

const show = (v: number | boolean | null) => (v === null ? "not set" : v === true ? "on" : v === false ? "off" : `${v}%`);

export async function GET(request: Request) {
  const signedIn = session(request);
  if (!configured()) return page("<h1>Payment settings</h1><p>Login is not set up on the server, so nobody can sign in.</p>", 503);
  if (!signedIn) return loginForm();

  const data = load();
  const csrf = `<input type="hidden" name="csrf" value="${signedIn.csrf}">`;
  const forms = PROJECTS.map((project) => {
    const s = data.projects[project];
    const number = (name: "feePercent" | "shortfallPercent", label: string) =>
      `<label>${label} <input type="number" name="${name}" min="0" max="5" step="0.01" value="${s?.[name] ?? ""}" required></label>`;
    const option = (value: string, label: string, chosen: boolean) => `<option value="${value}"${chosen ? " selected" : ""}>${label}</option>`;
    return `<section><h2>${escape(project)}</h2><p>${s ? `Last changed ${escape(s.updatedAt)}` : "Never saved"}</p>
<form method="post" action="/payment-admin/save">${csrf}<input type="hidden" name="project" value="${escape(project)}">
${number("feePercent", "Customer MoMo fee %")}${number("shortfallPercent", "Accepted shortfall %")}
<label>MoMo <select name="momo" required>${s ? "" : option("", "Choose…", true)}${option("on", "On", s?.momoEnabled === true)}${option("off", "Off", s?.momoEnabled === false)}</select></label>
<button>Save</button></form></section>`;
  }).join("");

  const rows = data.history
    .toReversed()
    .map((c) => `<tr><td>${escape(c.at)}</td><td>${escape(c.project)}</td><td>${escape(c.field)}</td><td>${show(c.from)}</td><td>${show(c.to)}</td></tr>`)
    .join("");

  return page(
    `<h1>Payment settings</h1>${forms}<h2>History</h2>${rows ? `<table><tr><th>When (GMT)</th><th>Project</th><th>What</th><th>Old</th><th>New</th></tr>${rows}</table>` : "<p>No changes yet.</p>"}
<form method="post" action="/payment-admin/logout">${csrf}<p><button>Sign out</button></p></form>`,
  );
}
