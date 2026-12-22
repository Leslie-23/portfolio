import { sameText } from "@/lib/payment/auth";
import { isProject, load } from "@/lib/payment/store";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Read only. Each project has its own token in PAYMENT_TOKEN_<PROJECT>; a missing or short one turns its API off.
export async function GET(request: Request, { params }: { params: Promise<{ project: string }> }) {
  const given = request.headers.get("authorization") ?? "";
  const { project } = await params;
  if (!isProject(project)) return answer(401, { message: "unauthorized" });
  const token = process.env[`PAYMENT_TOKEN_${project.toUpperCase()}`] ?? "";
  if (token.length < 32 || !sameText(given, `Bearer ${token}`)) return answer(401, { message: "unauthorized" });
  const settings = load().projects[project];
  return settings ? answer(200, settings) : answer(404, { message: "not set yet" });
}
