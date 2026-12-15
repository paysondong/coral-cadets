import type { Point } from "./Board";

// The finger can drift during a tap. On dense touch boards require a
// deliberate axis before swapping, and never guess on a diagonal.
export function gesture(
  dx: number,
  dy: number,
  cell: number,
  denseTouch: boolean,
): Point | "tap" | "cancel" {
  const x = Math.abs(dx),
    y = Math.abs(dy);
  const distance = Math.max(x, y);
  const threshold = denseTouch ? Math.max(10, cell * 0.36) : cell * 0.25;
  if (distance < threshold) return "tap";
  if (denseTouch && Math.min(x, y) >= distance * 0.8) return "cancel";
  return x > y ? { i: 0, j: Math.sign(dx) } : { i: Math.sign(dy), j: 0 };
}
