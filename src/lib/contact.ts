import { PERSON } from "./data";

/* Reaching Leslie: WhatsApp opens with a message already written. Every message ends with this exact line, which is what the auto-reply
   on Leslie's OpenWA number looks for (a "contains" keyword rule on "leslieajayi.com"). Keep the wording in step with that rule. */
export const VIA = "via https://leslieajayi.com";

/** https://wa.me link that opens WhatsApp (app on a phone, WhatsApp Web on a computer) with `message` typed in, plus the VIA line. */
export function whatsappHref(message: string): string {
  const text = `${message.trim()}\n\n${VIA}`;
  return `https://wa.me/${PERSON.whatsapp}?text=${encodeURIComponent(text)}`;
}
