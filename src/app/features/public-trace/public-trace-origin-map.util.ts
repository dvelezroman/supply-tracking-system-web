/** Referencia regional cuando la granja no tiene GPS en el actor. */
export const GENERIC_FARM_ORIGIN = {
  lat: -3.45078,
  lon: -80.2269,
  dms: '3° 27\' 03" S, 80° 13\' 37" O',
  plusCode: '668XGQXF+M6',
} as const;

export type FarmCoordSource = 'precise' | 'generic' | 'none';

export type OriginMapMarker = {
  lat: number;
  lon: number;
  role: 'farm' | 'coPacker';
};

export type OriginMapView = {
  label: string;
  centerLat: number;
  centerLon: number;
  zoom: number;
  markers: OriginMapMarker[];
  staticMapUrl: string;
  openMapUrl: string;
  /** Al menos un actor (granja o planta) tiene lat/lng en base de datos. */
  usesPreciseCoords: boolean;
  farmCoordSource: FarmCoordSource;
  genericFarmReference: typeof GENERIC_FARM_ORIGIN | null;
};

function markerSegment(m: OriginMapMarker): string {
  const color = m.role === 'farm' ? 'red-pushpin' : 'lightblue1-pushpin';
  return `${m.lat},${m.lon},${color}`;
}

function centerOf(markers: OriginMapMarker[]): { lat: number; lon: number } {
  if (markers.length === 1) {
    return { lat: markers[0].lat, lon: markers[0].lon };
  }
  const lat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
  const lon = markers.reduce((s, m) => s + m.lon, 0) / markers.length;
  return { lat, lon };
}

function zoomForSpread(markers: OriginMapMarker[]): number {
  if (markers.length <= 1) return 11;
  const lats = markers.map((m) => m.lat);
  const lons = markers.map((m) => m.lon);
  const span = Math.max(
    Math.abs(Math.max(...lats) - Math.min(...lats)),
    Math.abs(Math.max(...lons) - Math.min(...lons)),
  );
  if (span > 0.8) return 8;
  if (span > 0.25) return 9;
  if (span > 0.08) return 10;
  return 11;
}

function farmHasCoords(
  lat: number | null | undefined,
  lon: number | null | undefined,
): boolean {
  return lat != null && lon != null;
}

function hasFarmContext(
  farmName: string | null | undefined,
  farmLocation: string | null | undefined,
): boolean {
  return !!(farmName?.trim() || farmLocation?.trim());
}

export function buildOriginMapView(params: {
  farmName: string | null | undefined;
  farmLocation: string | null | undefined;
  farmLat: number | null | undefined;
  farmLon: number | null | undefined;
  coPackerName?: string | null;
  coPackerLocation?: string | null;
  coPackerLat?: number | null;
  coPackerLon?: number | null;
}): OriginMapView {
  const label =
    [params.farmName?.trim(), params.farmLocation?.trim()].filter(Boolean).join(' · ') ||
    'El Oro, Ecuador';

  const farmPrecise = farmHasCoords(params.farmLat, params.farmLon);
  const farmContext = hasFarmContext(params.farmName, params.farmLocation);
  const coPrecise = farmHasCoords(params.coPackerLat, params.coPackerLon);

  let farmCoordSource: FarmCoordSource = 'none';
  if (farmPrecise) farmCoordSource = 'precise';
  else if (farmContext) farmCoordSource = 'generic';

  const markers: OriginMapMarker[] = [];

  if (farmPrecise) {
    markers.push({ lat: params.farmLat!, lon: params.farmLon!, role: 'farm' });
  } else if (farmContext) {
    markers.push({
      lat: GENERIC_FARM_ORIGIN.lat,
      lon: GENERIC_FARM_ORIGIN.lon,
      role: 'farm',
    });
  }

  if (coPrecise) {
    markers.push({ lat: params.coPackerLat!, lon: params.coPackerLon!, role: 'coPacker' });
  }

  const usesPreciseCoords = farmPrecise || coPrecise;
  const genericFarmReference = farmCoordSource === 'generic' ? GENERIC_FARM_ORIGIN : null;

  const center = markers.length > 0 ? centerOf(markers) : GENERIC_FARM_ORIGIN;
  const zoom = markers.length > 0 ? zoomForSpread(markers) : 11;

  const markerQuery =
    markers.length > 0
      ? markers.map(markerSegment).join('|')
      : `${GENERIC_FARM_ORIGIN.lat},${GENERIC_FARM_ORIGIN.lon},red-pushpin`;

  const staticMapUrl =
    `https://staticmap.openstreetmap.de/staticmap.php?center=${center.lat},${center.lon}` +
    `&zoom=${zoom}&size=640x280&maptype=mapnik&markers=${markerQuery}`;

  const query = farmPrecise
    ? `${params.farmLat},${params.farmLon}`
    : farmContext
      ? `${GENERIC_FARM_ORIGIN.lat},${GENERIC_FARM_ORIGIN.lon}`
      : params.farmLocation?.trim() ||
        params.farmName?.trim() ||
        `${center.lat},${center.lon}`;
  const openMapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;

  return {
    label,
    centerLat: center.lat,
    centerLon: center.lon,
    zoom,
    markers,
    staticMapUrl,
    openMapUrl,
    usesPreciseCoords,
    farmCoordSource,
    genericFarmReference,
  };
}