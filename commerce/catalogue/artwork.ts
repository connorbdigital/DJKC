import { escapeHtml } from "./render";

/**
 * The placeholder art, described once.
 *
 * There is no photography: the catalogue is a demonstration, and a stock photo
 * of a real product would be a lie about what is being sold. So the art is
 * honest and abstract — a wash of colour per product, its initials, and the words
 * "placeholder image" so nobody mistakes it for the thing itself.
 *
 * It is written as SVG and rendered to PNG by `npm run art`, because SVG is not
 * a photograph as far as any of the places this art has to go are concerned:
 * Merchant Center rejects `image_link` in SVG, and neither Facebook nor X will
 * unfurl an SVG `og:image`. The PNGs are committed, so the build is the same on
 * every machine whether or not a font is installed.
 */

export const PALETTE = ["#f5c9d4", "#c9d8c4", "#ded0bd", "#c2d1df", "#e3cdb4", "#d2c4df", "#cfd8cf", "#e6d6c2"];

export const colourFor = (slug: string): string => {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return PALETTE[hash % PALETTE.length]!;
};

export const initialsFor = (title: string): string =>
  title
    .split(/\s+/)
    .filter((word) => /^[a-z]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");

export const placeholderSvg = (title: string, slug: string): string => {
  const wash = colourFor(slug);
  const initials = initialsFor(title);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="${escapeHtml(title)} placeholder illustration">
  <rect width="600" height="600" fill="${wash}"/>
  <circle cx="300" cy="268" r="146" fill="#15100d" opacity="0.07"/>
  <text x="300" y="300" text-anchor="middle" font-family="Georgia, serif" font-size="118" fill="#15100d" opacity="0.52">${initials}</text>
  <text x="300" y="520" text-anchor="middle" font-family="system-ui, sans-serif" font-size="19" fill="#15100d" opacity="0.42">placeholder image</text>
</svg>
`;
};

export const ogSvg = (name: string, tagline: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-label="${escapeHtml(name)}">
  <rect width="1200" height="630" fill="#fdfaf7"/>
  <rect x="0" y="0" width="1200" height="14" fill="#e8607f"/>
  <text x="70" y="210" font-family="Georgia, serif" font-size="86" fill="#15100d">${escapeHtml(name)}</text>
  <text x="70" y="290" font-family="system-ui, sans-serif" font-size="34" fill="#4a3f38">${escapeHtml(tagline)}</text>
  <text x="70" y="380" font-family="system-ui, sans-serif" font-size="26" fill="#6f6259">Free delivery over £40 · 30-day returns · prices include VAT</text>
  <rect x="70" y="430" width="380" height="60" rx="30" fill="#15100d"/>
  <text x="260" y="469" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" fill="#ffffff">Shop the catalogue</text>
</svg>
`;

export const iconSvg = (name: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" role="img" aria-label="${escapeHtml(name)}">
  <rect width="192" height="192" rx="28" fill="#e8607f"/>
  <text x="96" y="122" font-family="Georgia, serif" font-size="62" font-weight="700" fill="#fffdf9" text-anchor="middle">H&amp;G</text>
</svg>`;
