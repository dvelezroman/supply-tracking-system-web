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
  role: 'farm';
};

export type OriginMapView = {
  label: string;
  centerLat: number;
  centerLon: number;
  zoom: number;
  markers: OriginMapMarker[];
  openMapUrl: string;
  /** Granja de cosecha del lote tiene lat/lng en el actor. */
  usesPreciseCoords: boolean;
  farmCoordSource: FarmCoordSource;
  genericFarmReference: typeof GENERIC_FARM_ORIGIN | null;
};

function centerOf(markers: OriginMapMarker[]): { lat: number; lon: number } {
  if (markers.length === 1) {
    return { lat: markers[0].lat, lon: markers[0].lon };
  }
  const lat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
  const lon = markers.reduce((s, m) => s + m.lon, 0) / markers.length;
  return { lat, lon };
}

function zoomForSpread(markers: OriginMapMarker[]): number {
  if (markers.length <= 1) return 15;
  const lats = markers.map((m) => m.lat);
  const lons = markers.map((m) => m.lon);
  const span = Math.max(
    Math.abs(Math.max(...lats) - Math.min(...lats)),
    Math.abs(Math.max(...lons) - Math.min(...lons)),
  );
  if (span > 0.8) return 9;
  if (span > 0.25) return 11;
  if (span > 0.08) return 13;
  return 15;
}

function zoomForMarkers(markers: OriginMapMarker[], farmCoordSource: FarmCoordSource): number {
  if (markers.length === 0) return 11;
  if (markers.length === 1) {
    return farmCoordSource === 'generic' ? 11 : 15;
  }
  return zoomForSpread(markers);
}

function farmHasCoords(
  lat: number | null | undefined,
  lon: number | null | undefined,
): boolean {
  return lat != null && lon != null;
}

function osmPinUrl(lat: number, lon: number): string {
  const z = 15;
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${z}/${lat}/${lon}`;
}

function hasFarmContext(
  farmName: string | null | undefined,
  farmLocation: string | null | undefined,
): boolean {
  return !!(farmName?.trim() || farmLocation?.trim());
}

/** Mapa público: granja vinculada al lote (cosecha), no co-empaque. */
export function buildOriginMapView(params: {
  farmName: string | null | undefined;
  farmLocation: string | null | undefined;
  farmLat: number | null | undefined;
  farmLon: number | null | undefined;
}): OriginMapView {
  const label =
    [params.farmName?.trim(), params.farmLocation?.trim()].filter(Boolean).join(' · ') ||
    'El Oro, Ecuador';

  const farmPrecise = farmHasCoords(params.farmLat, params.farmLon);
  const farmContext = hasFarmContext(params.farmName, params.farmLocation);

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

  const usesPreciseCoords = farmPrecise;
  const genericFarmReference = farmCoordSource === 'generic' ? GENERIC_FARM_ORIGIN : null;

  const center = markers.length > 0 ? centerOf(markers) : GENERIC_FARM_ORIGIN;
  const zoom = zoomForMarkers(markers, farmCoordSource);

  const openMapUrl = markers.length
    ? osmPinUrl(center.lat, center.lon)
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(
        params.farmLocation?.trim() ||
          params.farmName?.trim() ||
          `${center.lat},${center.lon}`,
      )}`;

  return {
    label,
    centerLat: center.lat,
    centerLon: center.lon,
    zoom,
    markers,
    openMapUrl,
    usesPreciseCoords,
    farmCoordSource,
    genericFarmReference,
  };
}