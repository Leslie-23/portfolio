import { endedSessionCookie, session } from "@/lib/payment/auth";
import { ownForm, redirectHome } from "@/lib/payment/page";

export async function POST(request: Request) {
  const signedIn = session(request);
  const form = await ownForm(request);
  if (!signedIn || form?.get("csrf") !== signedIn.csrf) return new Response(null, { status: 403 });
  return redirectHome(endedSessionCookie);
}
