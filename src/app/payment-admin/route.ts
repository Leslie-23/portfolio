import { configured, session } from "@/lib/payment/auth";
import { escape, loginForm, page, title } from "@/lib/payment/page";
import { load, PROJECTS, type Change, type Settings } from "@/lib/payment/store";

// The wording below describes what Renies does with these values. If its rules change, change the wording.

const FIELDS = { feePercent: "Customer MoMo fee", shortfallPercent: "Accepted shortfall", momoEnabled: "MoMo prompts" };
const show = (v: Change["from"]) => (v === null ? "not set" : v === true ? "On" : v === false ? "Off" : `${v}%`);
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Accra", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const cedis = (pesewas: number) => `GH₵${(pesewas / 100).toFixed(2)}`;

/** What the saved values mean on a GH₵100 order, worked in pesewas the way Renies works them. */
function example(s: Settings) {
  if (!s.momoEnabled) return "MoMo prompts are off. Staff record Mobile Money by hand, with the transaction ID.";
  const order = 10_000;
  const charged = order + Math.ceil((order * Math.round(s.feePercent * 100)) / 10_000);
  const short = Math.max(2, Math.floor((charged * Math.round(s.shortfallPercent * 100)) / 10_000));
  return `On a ${cedis(order)} order the customer is asked to pay <b>${cedis(charged)}</b>. It is recorded as paid if Global Icons confirms at least <b>${cedis(charged - short)}</b>.`;
}

function card(project: string, s: Settings | undefined, csrf: string) {
  const id = (name: string) => `${project}-${name}`;
  const number = (name: "feePercent" | "shortfallPercent", hint: string) =>
    `<div class="field"><label for="${id(name)}">${FIELDS[name]} (%)</label><p class="hint">${hint}</p><input id="${id(name)}" type="number" inputmode="decimal" name="${name}" min="0" max="5" step="0.01" value="${s?.[name] ?? ""}" required></div>`;
  const option = (value: string, label: string, chosen: boolean) => `<option value="${value}"${chosen ? " selected" : ""}>${label}</option>`;
  const state = s ? (s.momoEnabled ? '<span class="pill on">MoMo on</span>' : '<span class="pill off">MoMo off</span>') : '<span class="pill">Not set up</span>';

  return `<section class="card"><div class="top"><h2>${escape(project[0].toUpperCase() + project.slice(1))}</h2>${state}</div>
<p class="hint">${s ? `Last changed ${when(s.updatedAt)} (Ghana time)` : "Never saved. Fill in all three and save."}</p>
${s ? `<div class="card soft">${example(s)}</div>` : ""}
<form method="post" action="/payment-admin/save">${csrf}<input type="hidden" name="project" value="${escape(project)}">
${number("feePercent", "Added on top of the order when the customer gets a MoMo prompt, rounded up to the next pesewa. 0 means the customer pays no fee. 0 to 5.")}
${number("shortfallPercent", "How much less than the amount charged may arrive and still count as paid, to allow for deductions. Below that, the order is not marked paid and someone has to check it. 2 pesewas are always allowed. 0 to 5.")}
<div class="field"><label for="${id("momo")}">${FIELDS.momoEnabled}</label><p class="hint">Off stops new prompts. Mobile Money can still be recorded by hand.</p><select id="${id("momo")}" name="momo" required>${s ? "" : option("", "Choose…", true)}${option("on", "On", s?.momoEnabled === true)}${option("off", "Off", s?.momoEnabled === false)}</select></div>
<button>Save changes</button></form></section>`;
}

export async function GET(request: Request) {
  const signedIn = session(request);
  if (!configured()) return page(`${title}<p class="alert">Login is not set up on the server, so nobody can sign in.</p><p>On the server, run <code>bash ~/portfolio/scripts/set-payment-password.sh</code>, then reload this page.</p>`, 503, true);
  if (!signedIn) return loginForm();

  const data = load();
  const csrf = `<input type="hidden" name="csrf" value="${signedIn.csrf}">`;
  const rows = data.history
    .toReversed()
    .map((c) => `<tr><td>${when(c.at)}</td><td>${escape(c.project)}</td><td>${FIELDS[c.field]}</td><td>${show(c.from)}</td><td>${show(c.to)}</td></tr>`)
    .join("");

  return page(
    `<header><div><p class="kicker">Private · payment.leslieajayi.com</p>${title}</div><form method="post" action="/payment-admin/logout">${csrf}<button class="quiet">Sign out</button></form></header>
<div class="card soft"><h3>Before you change anything</h3><ul>
<li>A project connected to this page picks up a change <b>within about a minute</b>.</li>
<li>A prompt already sent keeps the fee and limit it was sent with.</li>
<li>If a project cannot reach this page, it keeps the last values it read. If it has never read any, MoMo stays off.</li>
<li>No payment keys are kept here, and no money moves from this page.</li></ul></div>
${PROJECTS.map((project) => card(project, data.projects[project], csrf)).join("")}
<section class="card soft"><h3>Connect a project</h3><details><summary>Renies</summary><ol>
<li>On the server, read the token: <code>grep TOKEN_RENIES ~/portfolio.env</code></li>
<li>In Renies' settings file set <code>PAYMENT_SETTINGS_URL=https://payment.leslieajayi.com/api/payment-settings/renies</code></li>
<li>Set <code>PAYMENT_SETTINGS_TOKEN=</code> to the value after the <code>=</code> from step 1, then restart Renies.</li>
<li>Save the settings above first. Until then Renies gets no values and keeps MoMo off.</li></ol></details></section>
<section class="card"><h2>History</h2>${rows ? `<div class="scroll"><table><tr><th>When (Ghana time)</th><th>Project</th><th>What</th><th>Old</th><th>New</th></tr>${rows}</table></div>` : '<p class="hint">No changes yet. Every save is listed here.</p>'}</section>`,
  );
}
