import { configured, forgetTries, mayTry, newSessionCookie, passwordMatches } from "@/lib/payment/auth";
import { loginForm, ownForm, redirectHome } from "@/lib/payment/page";

export async function POST(request: Request) {
  const form = await ownForm(request);
  if (!form) return new Response(null, { status: 403 });
  if (!configured()) return new Response(null, { status: 503 });
  // Caddy puts the visitor's address last
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  if (!mayTry(ip)) return loginForm("Too many tries. Wait 15 minutes.", 429);
  if (!(await passwordMatches(form.get("password") ?? ""))) {
    console.log("payment panel: failed login");
    return loginForm("Wrong password.", 401);
  }
  forgetTries(ip);
  return redirectHome(newSessionCookie());
}
