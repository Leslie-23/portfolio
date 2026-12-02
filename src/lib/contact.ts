/* Reaching Leslie: WhatsApp opens with a message already written. Every message ends with VIA, the exact line that the auto-reply
   on Leslie's OpenWA number looks for (a "contains" keyword rule on "leslieajayi.com"). Keep the wording in step with that rule.
   This file imports nothing on purpose, so the always-loaded command palette can use it without pulling in the site's data. */
export const WHATSAPP_NUMBER = "233271237965";   // international format, no plus or spaces
export const VIA = "via https://leslieajayi.com";

/** https://wa.me link that opens WhatsApp (the app on a phone, WhatsApp Web on a computer) with `message` typed in, plus the VIA line. */
export function whatsappHref(message: string): string {
  const text = `${message.trim()}\n\n${VIA}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
