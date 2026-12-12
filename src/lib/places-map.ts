import { MAP_BOUNDS, MAP_STANDARD_PARALLEL, MAP_WIDTH } from "../data/europe-land.ts";

export interface Point {
  x: number;
  y: number;
}

const round = (n: number): number => Math.round(n * 10) / 10;
const PARALLEL_SCALE = Math.cos((MAP_STANDARD_PARALLEL * Math.PI) / 180);

/** Project a lat/lng onto the base map's viewBox (same projection the land path was drawn with). */
export function projectPlace(lat: number, lng: number): Point {
  const { west, east, north } = MAP_BOUNDS;
  const unit = MAP_WIDTH / (east - west);
  return { x: round((lng - west) * unit), y: round(((north - lat) * unit) / PARALLEL_SCALE) };
}

/** A gently curved SVG path from a to b, bending to the left of the direction of travel. */
export function legPath(a: Point, b: Point, bend = 0.18): string {
  const cx = (a.x + b.x) / 2 + (b.y - a.y) * bend;
  const cy = (a.y + b.y) / 2 - (b.x - a.x) * bend;
  return `M${[a.x, a.y].join(" ")}Q${[round(cx), round(cy), b.x, b.y].join(" ")}`;
}
