import meshNarrowAvif from "@/assets/hero-mesh-800.avif";
import meshNarrowWebp from "@/assets/hero-mesh-800.webp";
import meshWideAvif from "@/assets/hero-mesh-1920.avif";
import meshWideWebp from "@/assets/hero-mesh-1920.webp";
import mesh960 from "@/assets/hero-mesh-960.webp";
import mesh1440 from "@/assets/hero-mesh-1440.webp";

// The hero's mesh background (handoff 25-hero-v4), flattened onto cream:
// 800px wide below 760px (5 KB AVIF / 5 KB WebP) and 1920px above (43 KB AVIF,
// 95 KB WebP for browsers without AVIF). Shared by Hero.tsx, which paints it
// through the .hero-mesh class in index.css, and Index.tsx, which preloads the
// AVIF the CSS picks at each width.
export const HERO_MESH = {
  narrow: { avif: meshNarrowAvif, webp: meshNarrowWebp },
  wide: { avif: meshWideAvif, webp: meshWideWebp },
  switchPx: 760,
} as const;

// The transparent mesh (handoff 02-hero) that the footer and the blog's
// template banner still paint, the banner inverted on forest. The hero's new
// files are flattened onto cream, so they cannot stand in for it. The OG card
// template uses the 1440 file too.
export const MESH_WAVES = { narrow: mesh960, wide: mesh1440, switchPx: 820 } as const;
