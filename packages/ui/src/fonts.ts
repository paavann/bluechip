import displayFont from "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url";
import slabFont from "@fontsource-variable/roboto-slab/files/roboto-slab-latin-wght-normal.woff2?url";
import bodyFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";

/** Heritage Emerald theme-color meta value shared across BlueChip properties. */
export const BRAND_THEME_COLOR = "#034235";

/** Asset URLs for preloading the self-hosted BlueChip typography triad. */
export const brandFontAssets = {
  display: displayFont,
  slab: slabFont,
  body: bodyFont,
} as const;

/** Head link descriptors for preloading above-the-fold variable WOFF2 fonts. */
export const brandFontPreloadLinks = [
  { rel: "preload", as: "font", type: "font/woff2", href: displayFont, crossOrigin: "anonymous" },
  { rel: "preload", as: "font", type: "font/woff2", href: slabFont, crossOrigin: "anonymous" },
  { rel: "preload", as: "font", type: "font/woff2", href: bodyFont, crossOrigin: "anonymous" },
] as const;
