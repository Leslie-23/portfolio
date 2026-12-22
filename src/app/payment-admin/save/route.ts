import { session } from "@/lib/payment/auth";
import { ownForm, page, redirectHome } from "@/lib/payment/page";
import { isProject, percent, save } from "@/lib/payment/store";

export async function POST(request: Request) {
  const signedIn = session(request);
  const form = await ownForm(request);
  if (!signedIn || form?.get("csrf") !== signedIn.csrf) return new Response(null, { status: 403 });

  const project = form.get("project") ?? "";
  const feePercent = percent(form.get("feePercent") ?? "");
  const shortfallPercent = percent(form.get("shortfallPercent") ?? "");
  const momo = form.get("momo");
  if (!isProject(project) || feePercent === null || shortfallPercent === null || (momo !== "on" && momo !== "off"))
    return page('<p>Not saved: each percentage must be from 0 to 5 with at most two decimals, and MoMo on or off.</p><p><a href="/">Back</a></p>', 400);

  save(project, { feePercent, shortfallPercent, momoEnabled: momo === "on" });
  return redirectHome();
}
