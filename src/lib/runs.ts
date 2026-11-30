export type Unit = 'km' | 'mi';
export type Run = { start: Date; distance: number };
export type ActivityOptions = { includeWalks: boolean };
export const RUNS_ONLY: ActivityOptions = { includeWalks: false };

const METERS_PER: Record<string, number> = {
  m: 1,
  km: 1000,
  mi: 1609.344,
  yd: 0.9144,
  ft: 0.3048,
};

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toUnit(q: { quantity: number; unit: string } | undefined, unit: Unit): number {
  if (!q) return 0;
  const meters = q.quantity * (METERS_PER[q.unit] ?? 1);
  return meters / METERS_PER[unit];
}

export const metersTo = (meters: number, unit: Unit) => meters / METERS_PER[unit];

export function totalsByDay(runs: Run[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const r of runs) {
    const key = dateKey(r.start);
    totals[key] = (totals[key] ?? 0) + r.distance;
  }
  return totals;
}
