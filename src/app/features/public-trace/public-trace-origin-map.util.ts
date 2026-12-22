/** Fallback center — coastal shrimp zone, El Oro, Ecuador. */
const EL_ORO_CENTER = { lat: -3.2593, lon: -79.9554, zoom: 9 };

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
  usesPreciseCoords: boolean;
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

  const markers: OriginMapMarker[] = [];

  if (params.farmLat != null && params.farmLon != null) {
    markers.push({ lat: params.farmLat, lon: params.farmLon, role: 'farm' });
  }
  if (params.coPackerLat != null && params.coPackerLon != null) {
    markers.push({ lat: params.coPackerLat, lon: params.coPackerLon, role: 'coPacker' });
  }

  const usesPreciseCoords = markers.length > 0;
  const center = usesPreciseCoords ? centerOf(markers) : EL_ORO_CENTER;
  const zoom = usesPreciseCoords ? zoomForSpread(markers) : EL_ORO_CENTER.zoom;

  const markerQuery = usesPreciseCoords
    ? markers.map(markerSegment).join('|')
    : `${EL_ORO_CENTER.lat},${EL_ORO_CENTER.lon},red-pushpin`;

  const staticMapUrl =
    `https://staticmap.openstreetmap.de/staticmap.php?center=${center.lat},${center.lon}` +
    `&zoom=${zoom}&size=640x280&maptype=mapnik&markers=${markerQuery}`;

  const query =
    params.farmLocation?.trim() ||
    params.farmName?.trim() ||
    (usesPreciseCoords ? `${center.lat},${center.lon}` : 'El Oro Ecuador');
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
  };
}