import type {
  LotLookupPackagingSegment,
  LotLookupPresentationSegment,
} from './lot-code-segments';

export interface LookupCatalogEntry {
  poolNumber: number;
  harvestMonth: number;
  harvestYear: number;
  harvestMmyy: string;
  presentationSegment: LotLookupPresentationSegment;
  packagingSegment: LotLookupPackagingSegment;
}

export type LookupPartialSelection = {
  poolNumber: number | null;
  harvestMonth: number | null;
  harvestYear: number | null;
  presentationSegment: LotLookupPresentationSegment | '';
  packagingSegment: LotLookupPackagingSegment | '';
};

function matchesPartial(entry: LookupCatalogEntry, sel: LookupPartialSelection): boolean {
  if (sel.poolNumber != null && entry.poolNumber !== sel.poolNumber) return false;
  if (sel.harvestMonth != null && entry.harvestMonth !== sel.harvestMonth) return false;
  if (sel.harvestYear != null && entry.harvestYear !== sel.harvestYear) return false;
  if (sel.presentationSegment !== '' && entry.presentationSegment !== sel.presentationSegment) {
    return false;
  }
  if (sel.packagingSegment !== '' && entry.packagingSegment !== sel.packagingSegment) {
    return false;
  }
  return true;
}

function uniqueSorted<T>(values: T[], compare: (a: T, b: T) => number): T[] {
  return [...new Set(values)].sort(compare);
}

/** Rows matching all selected fields except `omitField` (for facet options). */
export function filterCatalogForFacet(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
  omitField: keyof LookupPartialSelection,
): LookupCatalogEntry[] {
  const partial: LookupPartialSelection = {
    poolNumber: omitField === 'poolNumber' ? null : sel.poolNumber,
    harvestMonth: omitField === 'harvestMonth' ? null : sel.harvestMonth,
    harvestYear: omitField === 'harvestYear' ? null : sel.harvestYear,
    presentationSegment: omitField === 'presentationSegment' ? '' : sel.presentationSegment,
    packagingSegment: omitField === 'packagingSegment' ? '' : sel.packagingSegment,
  };
  return entries.filter((e) => matchesPartial(e, partial));
}

export function lookupFacetPools(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): number[] {
  const rows = filterCatalogForFacet(entries, sel, 'poolNumber');
  return uniqueSorted(
    rows.map((r) => r.poolNumber),
    (a, b) => a - b,
  );
}

export function lookupFacetHarvestMonths(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): number[] {
  const rows = filterCatalogForFacet(entries, sel, 'harvestMonth');
  return uniqueSorted(
    rows.map((r) => r.harvestMonth),
    (a, b) => a - b,
  );
}

export function lookupFacetHarvestYears(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): number[] {
  const rows = filterCatalogForFacet(entries, sel, 'harvestYear');
  return uniqueSorted(
    rows.map((r) => r.harvestYear),
    (a, b) => a - b,
  );
}

export function lookupFacetPresentations(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): LotLookupPresentationSegment[] {
  const rows = filterCatalogForFacet(entries, sel, 'presentationSegment');
  return uniqueSorted(rows.map((r) => r.presentationSegment), (a, b) => a.localeCompare(b));
}

export function lookupFacetPackaging(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): LotLookupPackagingSegment[] {
  const rows = filterCatalogForFacet(entries, sel, 'packagingSegment');
  return uniqueSorted(rows.map((r) => r.packagingSegment), (a, b) => a.localeCompare(b));
}

export function selectionStillValid(
  entries: LookupCatalogEntry[],
  sel: LookupPartialSelection,
): boolean {
  if (!entries.length) return true;
  return entries.some((e) => matchesPartial(e, sel));
}