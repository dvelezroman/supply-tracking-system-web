/** Default center — coastal shrimp zone, El Oro, Ecuador (Machala / Santa Rosa). */
const EL_ORO_CENTER = { lat: -3.2593, lon: -79.9554, zoom: 9 };

export type OriginMapView = {
  label: string;
  lat: number;
  lon: number;
  staticMapUrl: string;
  openMapUrl: string;
};

export function buildOriginMapView(
  farmName: string | null | undefined,
  location: string | null | undefined,
): OriginMapView {
  const label = [farmName?.trim(), location?.trim()].filter(Boolean).join(' · ') || 'El Oro, Ecuador';
  const query = location?.trim() || farmName?.trim() || 'El Oro Ecuador';
  const { lat, lon, zoom } = EL_ORO_CENTER;

  const staticMapUrl =
    `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lon}` +
    `&zoom=${zoom}&size=640x280&maptype=mapnik&markers=${lat},${lon},red-pushpin`;

  const openMapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;

  return { label, lat, lon, staticMapUrl, openMapUrl };
}