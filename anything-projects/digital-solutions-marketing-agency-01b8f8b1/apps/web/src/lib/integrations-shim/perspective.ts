export type Point = { x: number; y: number };

export type Quad = {
  topLeft: Point;
  topRight: Point;
  bottomRight: Point;
  bottomLeft: Point;
};

export type RawImage = {
  data: Uint8Array;
  width: number;
  height: number;
  channels: number;
};

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const cross = (origin: Point, a: Point, b: Point) =>
  (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);

/** Shoelace area of the quad, in squared pixels. */
const quadArea = ({ topLeft, topRight, bottomRight, bottomLeft }: Quad) =>
  Math.abs(
    cross(topLeft, topRight, bottomRight) +
      cross(topLeft, bottomRight, bottomLeft)
  ) / 2;

/**
 * A usable document outline: convex, with corners in clockwise order, and
 * covering a meaningful part of the image.
 */
export const isUsableQuad = ({
  quad,
  width,
  height,
}: {
  quad: Quad;
  width: number;
  height: number;
}) => {
  const corners = [
    quad.topLeft,
    quad.topRight,
    quad.bottomRight,
    quad.bottomLeft,
  ];
  const turns = corners.map((corner, index) =>
    cross(
      corner,
      corners[(index + 1) % 4] ?? corner,
      corners[(index + 2) % 4] ?? corner
    )
  );
  return (
    turns.every((turn) => turn > 0) && quadArea(quad) >= width * height * 0.05
  );
};

/**
 * Projective map from the unit square onto the quad (Heckbert, "Fundamentals
 * of Texture Mapping and Image Warping", 1989): (0,0)→topLeft, (1,0)→topRight,
 * (1,1)→bottomRight, (0,1)→bottomLeft.
 */
const squareToQuad = ({ topLeft, topRight, bottomRight, bottomLeft }: Quad) => {
  const dx1 = topRight.x - bottomRight.x;
  const dx2 = bottomLeft.x - bottomRight.x;
  const dx3 = topLeft.x - topRight.x + bottomRight.x - bottomLeft.x;
  const dy1 = topRight.y - bottomRight.y;
  const dy2 = bottomLeft.y - bottomRight.y;
  const dy3 = topLeft.y - topRight.y + bottomRight.y - bottomLeft.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = determinant === 0 ? 0 : (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = determinant === 0 ? 0 : (dx1 * dy3 - dx3 * dy1) / determinant;
  const a = topRight.x - topLeft.x + g * topRight.x;
  const b = bottomLeft.x - topLeft.x + h * bottomLeft.x;
  const d = topRight.y - topLeft.y + g * topRight.y;
  const e = bottomLeft.y - topLeft.y + h * bottomLeft.y;
  return (u: number, v: number) => {
    const w = g * u + h * v + 1;
    return {
      x: (a * u + b * v + topLeft.x) / w,
      y: (d * u + e * v + topLeft.y) / w,
    };
  };
};

/**
 * Crops the quad out of the image and straightens it into a rectangle sized
 * after its longest edges (scaled down to `maxSide`), sampling bilinearly.
 */
export const warpQuad = ({
  image,
  quad,
  maxSide,
}: {
  image: RawImage;
  quad: Quad;
  maxSide: number;
}): RawImage => {
  const naturalWidth = Math.max(
    distance(quad.topLeft, quad.topRight),
    distance(quad.bottomLeft, quad.bottomRight)
  );
  const naturalHeight = Math.max(
    distance(quad.topLeft, quad.bottomLeft),
    distance(quad.topRight, quad.bottomRight)
  );
  const scale = Math.min(1, maxSide / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));
  const { data, channels } = image;
  const output = new Uint8Array(width * height * channels);
  const map = squareToQuad(quad);
  const maxX = image.width - 1;
  const maxY = image.height - 1;
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const source = map((column + 0.5) / width, (row + 0.5) / height);
      const x = Math.min(Math.max(source.x - 0.5, 0), maxX);
      const y = Math.min(Math.max(source.y - 0.5, 0), maxY);
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const x1 = Math.min(x0 + 1, maxX);
      const y1 = Math.min(y0 + 1, maxY);
      const fx = x - x0;
      const fy = y - y0;
      const outputOffset = (row * width + column) * channels;
      for (let channel = 0; channel < channels; channel += 1) {
        const topLeft = data[(y0 * image.width + x0) * channels + channel] ?? 0;
        const topRight =
          data[(y0 * image.width + x1) * channels + channel] ?? 0;
        const bottomLeft =
          data[(y1 * image.width + x0) * channels + channel] ?? 0;
        const bottomRight =
          data[(y1 * image.width + x1) * channels + channel] ?? 0;
        const top = topLeft + (topRight - topLeft) * fx;
        const bottom = bottomLeft + (bottomRight - bottomLeft) * fx;
        output[outputOffset + channel] = Math.round(top + (bottom - top) * fy);
      }
    }
  }
  return { data: output, width, height, channels };
};
