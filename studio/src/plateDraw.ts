import * as THREE from "three";
import type { PlateLayout } from "./plate";

/**
 * A plate layout, drawn on a canvas, wrapped as a texture.
 *
 * This is the only file that knows both about the layout and about three.js.
 * Everything it draws comes from `plate.ts`; the one thing it adds is the page's
 * own picture, which has to be fetched as same-origin bytes (see `api/site.ts`)
 * or the canvas is tainted and WebGL refuses the upload.
 *
 * Failure is quiet on purpose: a page whose picture will not load still gets a
 * plate with its colours and its words, and a plate that cannot be drawn at all
 * returns null so the caller keeps the star it already had.
 */

const FONTS = {
  body: '600 0px Manrope, system-ui, -apple-system, "Segoe UI", sans-serif',
  regular: '400 0px Manrope, system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '400 0px "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

function fontFor(size: number, weight?: number, mono?: boolean): string {
  const family = mono
    ? '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace'
    : 'Manrope, system-ui, -apple-system, "Segoe UI", sans-serif';
  return `${weight ?? (mono ? 400 : 400)} ${size}px ${family}`;
}

/** Load one image with a deadline. A picture that is slow is a picture that is absent. */
function loadImage(src: string, timeout = 6_000, crossOrigin = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    if (crossOrigin) image.crossOrigin = "anonymous";
    let done = false;
    const finish = (value: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), timeout);
    image.onload = () => {
      clearTimeout(timer);
      finish(image);
    };
    image.onerror = () => {
      clearTimeout(timer);
      finish(null);
    };
    image.decoding = "async";
    image.src = src;
  });
}

/** Cover, not contain: a plate is a window, and letterboxing a window looks broken. */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, box: { x: number; y: number; w: number; h: number }) {
  const ratio = Math.max(box.w / image.width, box.h / image.height);
  const w = image.width * ratio;
  const h = image.height * ratio;
  ctx.drawImage(image, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
}

/**
 * The plate as a canvas. One drawing routine feeds both worlds: the City takes
 * it as a texture, and the Atlas puts it in a panel as an image, where it stays
 * crisp however far you fly in.
 */
export async function plateCanvas(
  layout: PlateLayout,
  image: string | null,
  options: { scale?: number } = {}
): Promise<HTMLCanvasElement | null> {
  if (typeof document === "undefined") return null;
  const scale = options.scale ?? 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(layout.width * scale);
  canvas.height = Math.round(layout.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  /* Wait for the page's fonts, but never longer than a moment: a plate in the
     fallback face reads fine, a space that waits on a font reads broken. */
  await Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((resolve) => setTimeout(resolve, 1_500))]);

  ctx.scale(scale, scale);
  ctx.textBaseline = "top";
  for (const op of layout.ops) {
    if (op.kind === "fill") {
      ctx.globalAlpha = op.alpha ?? 1;
      ctx.fillStyle = op.colour;
      ctx.fillRect(op.x, op.y, op.w, op.h);
      ctx.globalAlpha = 1;
      continue;
    }
    if (op.kind === "circle") {
      ctx.fillStyle = op.colour;
      ctx.beginPath();
      ctx.arc(op.x, op.y, op.r, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.font = fontFor(op.size, op.weight, op.mono);
    ctx.fillStyle = op.colour;
    ctx.fillText(op.text, op.x, op.y);
  }

  if (image && layout.imageSlot) {
    const loaded = await loadImage(image);
    if (loaded) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(layout.imageSlot.x, layout.imageSlot.y, layout.imageSlot.w, layout.imageSlot.h);
      ctx.clip();
      drawCover(ctx, loaded, layout.imageSlot);
      ctx.restore();
    }
  }

  return canvas;
}

/**
 * A page as a browser window, from a screenshot render loaded straight by the
 * visitor's browser — no server fetch at all.
 *
 * This is the fallback for when reading the page itself fails: the Studio's own
 * server may be in a sandbox that cannot reach the site (this preview is one),
 * slow, or down. The render service keeps a headless browser of its own, so the
 * picture still arrives — drawn under the same chrome the plates carry, so a
 * fallback window and a read-from-the-page window are the same shape in the room.
 * Cross-origin but CORS-clean, or the canvas would be tainted and WebGL would
 * refuse the texture: a render that cannot be drawn that way returns null and
 * the caller keeps the bare poster, as it always did.
 */
export async function screenshotWindowTexture(url: string): Promise<THREE.CanvasTexture | null> {
  if (typeof document === "undefined") return null;
  const shot = `https://image.thum.io/get/width/1200/crop/800/noanimate/${url}`;
  const image = await loadImage(shot, 12_000, true);
  if (!image) return null;
  const chromeHeight = 84;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#0d0a14";
  ctx.fillRect(0, 0, 1200, 800);
  const box = { x: 0, y: chromeHeight, w: 1200, h: 800 - chromeHeight };
  const ratio = Math.max(box.w / image.width, box.h / image.height);
  const w = image.width * ratio;
  const h = image.height * ratio;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.drawImage(image, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
  ctx.restore();
  /* The same chrome as the plates and the sky windows: dots, address bar. */
  ctx.fillStyle = "#17102a";
  ctx.fillRect(0, 0, 1200, chromeHeight);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((colour, index) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(48 + index * 48, chromeHeight / 2, 16, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.beginPath();
  ctx.roundRect(190, 20, 970, 44, 22);
  ctx.fill();
  const stripped = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const shown = stripped.length > 58 ? `${stripped.slice(0, 57)}…` : stripped;
  ctx.fillStyle = "#e6def7";
  ctx.font = "500 28px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.textBaseline = "middle";
  ctx.fillText(`🔒 ${shown}`, 216, chromeHeight / 2 + 1);
  ctx.textBaseline = "alphabetic";
  ctx.strokeStyle = "#ffffff22";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 1194, 794);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** The same drawing, wrapped for a material: the City hangs its plinths' pages this way. */
export async function plateTexture(
  layout: PlateLayout,
  image: string | null,
  options: { scale?: number; anisotropy?: number } = {}
): Promise<THREE.CanvasTexture | null> {
  const canvas = await plateCanvas(layout, image, options);
  if (!canvas) return null;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = options.anisotropy ?? 4;
  texture.needsUpdate = true;
  return texture;
}

/** Font strings, exported so a caller that measures text uses the same faces. */
export const PLATE_FONTS = FONTS;
