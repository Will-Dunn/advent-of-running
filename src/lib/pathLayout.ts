import { CHALLENGE_DAYS } from './dates';

export type Point = { x: number; y: number };
export type Segment = { left: number; top: number; length: number; angle: number };

export const DESIGN_WIDTH = 390;
export const ROW_GAP = 150;
export const PATH_TOP = 70;
export const PATH_HEIGHT = PATH_TOP + 5 * ROW_GAP + 120;
const COLUMNS = [62, 147, 232, 317];
const PER_ROW = 4;

export function stonePoint(day: number, width: number): Point {
  const row = Math.floor((day - 1) / PER_ROW);
  const idx = (day - 1) % PER_ROW;
  const col = row % 2 ? PER_ROW - 1 - idx : idx;
  return {
    x: (COLUMNS[col] * width) / DESIGN_WIDTH,
    y: PATH_TOP + (CHALLENGE_DAYS / PER_ROW - 1 - row) * ROW_GAP + (col % 2 ? 14 : -14),
  };
}

export function trailPoints(width: number): Point[] {
  const points = Array.from({ length: CHALLENGE_DAYS }, (_, i) => stonePoint(i + 1, width));
  return [...points, { x: width / 2, y: 0 }];
}

export function segmentsOf(points: Point[], thickness: number): Segment[] {
  return points.slice(1).map((b, i) => {
    const a = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    return {
      left: (a.x + b.x) / 2 - length / 2,
      top: (a.y + b.y) / 2 - thickness / 2,
      length,
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    };
  });
}

export function dotsAlong(points: Point[], spacing: number): Point[] {
  const dots: Point[] = [];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    let last = carry - spacing;
    for (let d = carry; d <= length + 1e-9; d += spacing) {
      dots.push({ x: a.x + ((b.x - a.x) * d) / length, y: a.y + ((b.y - a.y) * d) / length });
      last = d;
    }
    carry = spacing - (length - last);
  }
  return dots;
}

export function baublePoints(centerX: number): Point[] {
  const perRow = [1, 2, 2, 3, 3, 4, 4, 5];
  const points: Point[] = [];
  perRow.forEach((count, r) => {
    const y = 178 + r * 28;
    const half = ((y - 140) / 250) * 95;
    const gap = count > 1 ? (half * 1.6) / (count - 1) : 0;
    for (let k = 0; k < count; k++) {
      points.push({ x: centerX + (k - (count - 1) / 2) * gap, y });
    }
  });
  return points;
}

export function scatter(count: number, width: number, height: number, seed: number) {
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: count }, () => ({
    x: Math.round(rand() * (width - 4)),
    y: Math.round(rand() * (height - 4)),
    size: rand() > 0.8 ? 3 : 2,
    opacity: 0.35 + rand() * 0.6,
  }));
}

export function scrollTarget(
  today: number,
  width: number,
  pathOffset: number,
  viewportHeight: number,
): number | 'end' {
  if (today < 1) return 'end';
  if (today > CHALLENGE_DAYS) return 0;
  return Math.max(0, Math.round(pathOffset + stonePoint(today, width).y - viewportHeight * 0.45));
}
