import type { Metadata } from "next";

// The home page under its own address, so a shared /christmas link previews as the Christmas card.
export { default } from "../page";

const title = "Merry Christmas — from Leslie";
const description = "Wishing you joy, rest and a new year full of things worth building.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: true }, // a copy of the home page: keep it out of search
  openGraph: { type: "website", siteName: "Leslie Paul Ajayi", title, description, locale: "en_GH", url: "./" },
  twitter: { card: "summary_large_image", title, description, creator: "@LesliePaulAjayi" },
};
