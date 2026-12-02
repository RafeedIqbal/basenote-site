import { Lexend_Deca, Source_Serif_4, Space_Mono } from "next/font/google";

// Shared by the site layout and the standalone 404 and error documents.
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif"
});

const lexendDeca = Lexend_Deca({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body"
});

const spaceMono = Space_Mono({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-mono"
});

export const fontVariables = `${sourceSerif.variable} ${lexendDeca.variable} ${spaceMono.variable}`;
