import { Josefin_Sans, Mulish, Mrs_Saint_Delafield, Caveat } from "next/font/google";

// The Manifestation Protocol tool keeps its own original type pairing from
// the artifact (Josefin Sans labels, Mulish body, Caveat handwriting)
// rather than the rest of the site's Tenor Sans — a deliberate, scoped
// exception. Mrs Saint Delafield is loaded here too so this page still
// works standalone, though the site now loads it globally as well.
export const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-josefin",
});

export const mulish = Mulish({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-mulish",
});

export const mrsSaintDelafield = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mrs-saint-delafield",
});

export const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat",
});
