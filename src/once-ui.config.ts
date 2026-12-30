import { defineConfig } from "@once-ui-system/core/config";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

const heading = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const body = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const label = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const code = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const { baseURL, fonts, style, dataStyle } = defineConfig({
  baseURL: "https://murshi.dev",
  fonts: { heading, body, label, code },
  style: {
    theme: "system",
    defaultTheme: "dark",
    neutral: "slate",
    brand: "custom",
    brandSeed: "#2563EB",
    accent: "custom",
    accentSeed: "#22D3EE",
    solid: "contrast",
    solidStyle: "flat",
    border: "conservative",
    surface: "filled",
    transition: "all",
    scaling: "100",
    density: "normal",
    pageBackground: "#10151F",
    surfaceBackground: "#151E2B",
  },
  dataStyle: {
    variant: "flat",
    mode: "categorical",
    height: 24,
    axis: { stroke: "var(--neutral-alpha-weak)" },
    tick: {
      fill: "var(--neutral-on-background-weak)",
      fontSize: 11,
      line: false,
    },
  },
});
