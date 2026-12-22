export function harvestDaysSince(harvestDateIso: string | null | undefined): number | null {
  if (!harvestDateIso) return null;
  const d = new Date(harvestDateIso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  if (diffMs < 0) return 0;
  return Math.floor(diffMs / (24 * 60 * 60 * 1000));
}

export type HarvestInsightKind = 'today' | 'days' | 'weeks' | 'months';

export function harvestInsightKind(days: number): HarvestInsightKind {
  if (days <= 0) return 'today';
  if (days < 14) return 'days';
  if (days < 60) return 'weeks';
  return 'months';
}